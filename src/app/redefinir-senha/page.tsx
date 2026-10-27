import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { RedefinirSenhaForm } from "./redefinir-senha-form";

export const metadata: Metadata = { title: "Escolher senha nova" };

export default async function RedefinirSenhaPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="hidden flex-col justify-between bg-solid p-12 text-white lg:flex">
        <Logo light />
        <div className="max-w-md">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Pronto, falta pouco.
          </h1>
          <p className="mt-4 text-white/70">
            Escolha uma senha nova para a sua conta. Por segurança, este link funciona uma única
            vez e expira em 30 minutos.
          </p>
        </div>
        <p className="text-sm text-white/50">Acesso restrito a usuários autorizados.</p>
      </section>

      <section className="relative flex items-center justify-center p-6">
        <div className="absolute right-5 top-5">
          <ThemeToggle compact />
        </div>
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">Escolha sua nova senha</h2>
          <p className="mb-6 mt-1.5 text-ink-mute">
            A senha antiga deixa de valer assim que você salvar.
          </p>

          <RedefinirSenhaForm token={token ?? ""} />

          <p className="mt-6 text-center text-sm text-ink-mute">
            Lembrou a senha?{" "}
            <Link href="/login" className="font-semibold text-cobalt hover:underline">
              Entrar
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
