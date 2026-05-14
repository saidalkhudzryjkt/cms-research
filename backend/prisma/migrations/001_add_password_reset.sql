-- CreateTable
CREATE TABLE `PasswordReset` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `token` VARCHAR(191) NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `used` BOOLEAN NOT NULL DEFAULT FALSE,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
);

-- CreateIndex
CREATE UNIQUE INDEX `PasswordReset_token_key` ON `PasswordReset`(`token`);

-- CreateIndex
CREATE INDEX `PasswordReset_email_token_idx` ON `PasswordReset`(`email`, `token`);

-- CreateIndex
CREATE INDEX `PasswordReset_expiresAt_idx` ON `PasswordReset`(`expiresAt`);

-- CreateIndex
CREATE INDEX `PasswordReset_used_idx` ON `PasswordReset`(`used`);
