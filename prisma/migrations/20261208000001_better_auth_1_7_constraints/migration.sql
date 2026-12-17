-- Better Auth 1.7: constraints the schema generator does not apply to existing columns.
-- This fails if a row has an empty value in these columns or two refresh tokens are equal.
-- Check a database before deploying; every number must be 0:
--   SELECT
--     (SELECT count(*) FROM "oauthRefreshToken" WHERE "expiresAt" IS NULL OR "createdAt" IS NULL),
--     (SELECT count(*) FROM (SELECT "token" FROM "oauthRefreshToken" GROUP BY "token" HAVING count(*) > 1) d),
--     (SELECT count(*) FROM "oauthAccessToken" WHERE "token" IS NULL OR "expiresAt" IS NULL OR "createdAt" IS NULL),
--     (SELECT count(*) FROM "oauthConsent" WHERE "createdAt" IS NULL OR "updatedAt" IS NULL);

-- AlterTable
ALTER TABLE "oauthAccessToken" ALTER COLUMN "token" SET NOT NULL,
ALTER COLUMN "expiresAt" SET NOT NULL,
ALTER COLUMN "createdAt" SET NOT NULL;

-- AlterTable
ALTER TABLE "oauthConsent" ALTER COLUMN "createdAt" SET NOT NULL,
ALTER COLUMN "updatedAt" SET NOT NULL;

-- AlterTable
ALTER TABLE "oauthRefreshToken" ALTER COLUMN "expiresAt" SET NOT NULL,
ALTER COLUMN "createdAt" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "oauthRefreshToken_token_key" ON "oauthRefreshToken"("token");

