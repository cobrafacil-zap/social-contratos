-- Recuperação de senha por e-mail.
-- Guarda apenas o HASH do token (o link vai por e-mail) e o prazo de validade.
ALTER TABLE "User"
  ADD COLUMN "passwordResetTokenHash" TEXT,
  ADD COLUMN "passwordResetExpiresAt" TIMESTAMP(3),
  ADD COLUMN "passwordResetRequestedAt" TIMESTAMP(3);

CREATE INDEX "User_passwordResetTokenHash_idx" ON "User"("passwordResetTokenHash");
