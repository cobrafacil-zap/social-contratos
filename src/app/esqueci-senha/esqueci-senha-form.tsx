"use client";
import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2, Mail } from "lucide-react";
import { forgotPasswordAction, type ForgotState } from "./actions";

export function EsqueciSenhaForm() {
  const [state, action, pending] = useActionState<ForgotState, FormData>(forgotPasswordAction, {});

  if (state.sent) {
    return (
      <div className="ss-pop rounded-xl border border-ok/30 bg-ok-tint p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-ok" aria-hidden />
        <p className="mt-3 text-base font-bold text-ink">Confira seu e-mail</p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{state.sent}</p>
        <p className="mt-4 text-xs text-ink-mute">
          O link expira em 30 minutos. Não achou? Veja a caixa de spam ou peça outro link.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">
          E-mail da sua conta
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          autoFocus
          className="field"
          placeholder="voce@empresa.com"
        />
        <p className="mt-1.5 text-xs text-ink-mute">
          Enviamos um link para você escolher uma senha nova.
        </p>
      </div>

      {state.error && (
        <p role="alert" className="ss-pop rounded-lg bg-bad-tint px-3.5 py-2.5 text-sm text-bad">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn ss-sheen w-full">
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            Enviando link…
          </>
        ) : (
          <>
            <Mail className="h-4 w-4" aria-hidden />
            Enviar link de redefinição
          </>
        )}
      </button>

      <Link
        href="/login"
        className="link-underline inline-flex items-center gap-1.5 text-sm font-semibold text-ink-mute hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Voltar para o login
      </Link>
    </form>
  );
}
