"use server";
import { z } from "zod";
import { db } from "@/server/db";
import { hashToken, randomToken } from "@/lib/contract";
import { rateLimit } from "@/server/security/rate-limit";
import { isEmailConfigured, passwordResetEmail, sendEmail } from "@/lib/email";

export type ForgotState = {
  error?: string;
  /** Mensagem de sucesso. Mesmo com e-mail inexistente, mostramos o mesmo texto. */
  sent?: string;
};

/** Validade do link de redefinição. */
const RESET_MINUTES = 30;

const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido.").max(254),
});

/**
 * Envia o link de redefinição para o e-mail informado.
 *
 * Por segurança, a resposta é sempre a mesma — assim um estranho não descobre
 * quais e-mails têm conta no sistema.
 */
export async function forgotPasswordAction(_: ForgotState, formData: FormData): Promise<ForgotState> {
  const parsed = forgotSchema.safeParse({ email: String(formData.get("email") ?? "") });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Dados inválidos." };
  }

  const email = parsed.data.email;

  if (!rateLimit(`pw-forgot:${email}`, 5, 15 * 60_000)) {
    return {
      error: "Muitas tentativas neste e-mail. Aguarde alguns minutos antes de pedir de novo.",
    };
  }

  const user = await db.user.findFirst({
    where: { email, deletedAt: null, isActive: true },
    select: { id: true, name: true, email: true, company: { select: { name: true } } },
  });

  // Sem conta, sem e-mail configurado ou e-mail que não saiu: seguimos em silêncio.
  if (user && isEmailConfigured()) {
    const token = randomToken(32);
    await db.user.update({
      where: { id: user.id },
      data: {
        passwordResetTokenHash: hashToken(token),
        passwordResetExpiresAt: new Date(Date.now() + RESET_MINUTES * 60_000),
        passwordResetRequestedAt: new Date(),
      },
    });

    const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
    const resetUrl = `${appUrl}/redefinir-senha?token=${encodeURIComponent(token)}`;

    const mail = passwordResetEmail({
      companyName: user.company.name,
      userName: user.name,
      resetUrl,
      expiresInMinutes: RESET_MINUTES,
    });

    await sendEmail({
      to: user.email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
  }

  return {
    sent: `Se existir uma conta com ${email}, enviamos o link para redefinir a senha. Confira também a caixa de spam.`,
  };
}
