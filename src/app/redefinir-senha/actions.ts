"use server";
import { z } from "zod";
import { db } from "@/server/db";
import { hashToken } from "@/lib/contract";
import { hashPassword } from "@/server/password";
import { rateLimit } from "@/server/security/rate-limit";

export type ResetState = {
  error?: string;
  success?: string;
};

const resetSchema = z
  .object({
    token: z.string().min(10, "Link inválido."),
    password: z
      .string()
      .min(12, "A senha precisa ter pelo menos 12 caracteres.")
      .max(200, "Senha muito longa."),
    confirmPassword: z.string().max(200),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "As duas senhas não são iguais.",
    path: ["confirmPassword"],
  });

/** Aplica a senha nova usando o token recebido por e-mail. */
export async function resetPasswordAction(_: ResetState, formData: FormData): Promise<ResetState> {
  const parsed = resetSchema.safeParse({
    token: String(formData.get("token") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Dados inválidos." };
  }

  const { token, password } = parsed.data;

  if (!rateLimit(`pw-reset:${token.slice(0, 12)}`, 10, 15 * 60_000)) {
    return { error: "Muitas tentativas. Peça um link novo." };
  }

  const user = await db.user.findFirst({
    where: {
      passwordResetTokenHash: hashToken(token),
      deletedAt: null,
      isActive: true,
    },
    select: { id: true, companyId: true, passwordResetExpiresAt: true },
  });

  if (!user) {
    return {
      error: "Este link não é mais válido. Peça um novo link de redefinição.",
    };
  }

  if (!user.passwordResetExpiresAt || user.passwordResetExpiresAt.getTime() < Date.now()) {
    return {
      error: "Este link expirou. Peça um novo link de redefinição de senha.",
    };
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(password),
      // O token é apagado: só pode ser usado uma vez.
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
    },
  });

  await db.activityLog.create({
    data: {
      companyId: user.companyId,
      userId: user.id,
      action: "PASSWORD_RESET",
      entity: "User",
      entityId: user.id,
    },
  });

  return { success: "Senha redefinida com sucesso! Agora é só entrar na sua conta." };
}
