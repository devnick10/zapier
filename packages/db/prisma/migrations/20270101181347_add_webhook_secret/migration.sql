-- AlterTable
ALTER TABLE "Zap" ADD COLUMN     "webhookSecret" TEXT NOT NULL DEFAULT gen_random_uuid();
