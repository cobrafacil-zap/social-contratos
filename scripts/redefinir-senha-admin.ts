/**
 * Restaura a senha do administrador (uso pontual de suporte).
 * Uso: npx tsx scripts/redefinir-senha-admin.ts <email> <senha>
 */
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/server/password";

const [, , email, novaSenha] = process.argv;

if (!email || !novaSenha) {
  console.error("Uso: npx tsx scripts/redefinir-senha-admin.ts <email> <senha>");
  process.exit(1);
}
if (novaSenha.length < 12) {
  console.error("A senha precisa ter pelo menos 12 caracteres.");
  process.exit(1);
}

const db = new PrismaClient();

(async () => {
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`Usuário não encontrado: ${email}`);
    process.exitCode = 1;
    return;
  }

  await db.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await hashPassword(novaSenha),
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
    },
  });

  console.log(`Senha de ${user.name} <${email}> redefinida com sucesso.`);
})()
  .catch((e) => {
    console.error("Falha:", e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
