"use client";
import { useActionState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { loginAction, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field" placeholder="voce@empresa.com" />
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label htmlFor="password" className="block text-sm font-semibold">Senha</label>
          <Link
            href="/esqueci-senha"
            className="link-underline text-xs font-semibold text-cobalt hover:text-cobalt-dark"
          >
            Esqueci minha senha
          </Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-soft">
        <input
          type="checkbox"
          name="remember"
          value="on"
          defaultChecked
          className="h-4 w-4 rounded border-paper-line text-cobalt focus:ring-cobalt/30"
        />
        Manter conectado por 30 dias
      </label>
      {state.error && (
        <p role="alert" className="rounded-lg bg-bad-tint px-3.5 py-2.5 text-sm text-bad">{state.error}</p>
      )}
      <button type="submit" disabled={pending} className="btn w-full">
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {pending ? "Entrando…" : "Entrar"}
      </button>
      <p className="text-center text-xs text-ink-mute">
        Sem "manter conectado", a sessão expira em 8 horas.
      </p>
    </form>
  );
}
