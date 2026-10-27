"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { resetPasswordAction, type ResetState } from "./actions";

export function RedefinirSenhaForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState<ResetState, FormData>(resetPasswordAction, {});
  const [show, setShow] = useState(false);

  if (!token) {
    return (
      <div className="ss-pop rounded-xl border border-bad/30 bg-bad-tint p-6 text-center">
        <p className="text-base font-bold text-bad">Link incompleto</p>
        <p className="mt-1.5 text-sm text-ink-soft">
          O endereço não tem o código de redefinição. Peça um novo link na tela de login.
        </p>
        <Link href="/esqueci-senha" className="btn mt-5 inline-flex">
          Pedir novo link
        </Link>
      </div>
    );
  }

  if (state.success) {
    return (
      <div className="ss-pop rounded-xl border border-ok/30 bg-ok-tint p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-ok" aria-hidden />
        <p className="mt-3 text-base font-bold text-ink">{state.success}</p>
        <Link href="/login" className="btn mt-5 inline-flex">
          Ir para o login
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="token" value={token} />

      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">
          Nova senha
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={12}
            autoFocus
            className="field pr-11"
            placeholder="Mínimo de 12 caracteres"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Ocultar senha" : "Mostrar senha"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-ink-mute transition-colors hover:text-ink"
          >
            {show ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          </button>
        </div>
        <p className="mt-1.5 text-xs text-ink-mute">
          Use pelo menos 12 caracteres. Quanto mais longa, mais segura.
        </p>
      </div>

      <div>
        <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-semibold">
          Confirmar nova senha
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={12}
          className="field"
          placeholder="Digite a mesma senha"
        />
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
            Salvando…
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" aria-hidden />
            Salvar nova senha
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
