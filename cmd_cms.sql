-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 16, 2026 at 09:27 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `cmd_cms`
--

-- --------------------------------------------------------

--
-- Table structure for table `article`
--

CREATE TABLE `article` (
  `id` varchar(191) NOT NULL,
  `title` varchar(191) NOT NULL,
  `slug` varchar(191) NOT NULL,
  `excerpt` varchar(191) NOT NULL,
  `contentJson` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`contentJson`)),
  `coverImage` varchar(191) DEFAULT NULL,
  `status` enum('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `visibility` enum('PUBLIC','PRIVATE') NOT NULL DEFAULT 'PUBLIC',
  `readingTime` int(11) NOT NULL DEFAULT 1,
  `views` int(11) NOT NULL DEFAULT 0,
  `authorId` varchar(191) NOT NULL,
  `categoryId` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `publishedAt` datetime(3) DEFAULT NULL,
  `deletedAt` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `articletag`
--

CREATE TABLE `articletag` (
  `articleId` varchar(191) NOT NULL,
  `tagId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `auditlog`
--

CREATE TABLE `auditlog` (
  `id` varchar(191) NOT NULL,
  `userId` varchar(191) DEFAULT NULL,
  `entity` varchar(191) NOT NULL,
  `entityId` varchar(191) DEFAULT NULL,
  `action` enum('CREATE','UPDATE','DELETE','LOGIN','LOGOUT','PUBLISH','UNPUBLISH','ACCESS') NOT NULL,
  `metadata` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`metadata`)),
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `auditlog`
--

INSERT INTO `auditlog` (`id`, `userId`, `entity`, `entityId`, `action`, `metadata`, `createdAt`) VALUES
('cmp4a9wqk0003vg7wusk4aj26', 'cmp47t9ay0003vgg8omjt2v1p', 'auth', 'cmp4a9wiu0001vg7w6jipvi8v', 'LOGIN', '{\"ipAddress\":\"127.0.0.1\",\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.120.0 Chrome/142.0.7444.265 Electron/39.8.8 Safari/537.36\"}', '2026-05-13 16:38:11.708'),
('cmp4aepr00007vg7w070gg8at', 'cmp47t9ay0003vgg8omjt2v1p', 'auth', 'cmp4aepmb0005vg7wy9rgaoa0', 'LOGIN', '{\"ipAddress\":\"127.0.0.1\",\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.120.0 Chrome/142.0.7444.265 Electron/39.8.8 Safari/537.36\"}', '2026-05-13 16:41:55.932'),
('cmp4afx68000bvg7wdjpokog8', 'cmp47t9ay0003vgg8omjt2v1p', 'auth', 'cmp4afwze0009vg7weq3xkq9m', 'LOGIN', '{\"ipAddress\":\"127.0.0.1\",\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.120.0 Chrome/142.0.7444.265 Electron/39.8.8 Safari/537.36\"}', '2026-05-13 16:42:52.209'),
('cmp5pzeht0003vgfsljc6bs32', 'cmp5pqmdu0001vgv0kaxbcznf', 'auth', 'cmp5pzec10001vgfsdyc1jpwy', 'LOGIN', '{\"ipAddress\":\"127.0.0.1\",\"userAgent\":\"Mozilla/5.0 (Windows NT; Windows NT 10.0; id-ID) WindowsPowerShell/5.1.19041.6093\"}', '2026-05-14 16:45:41.536'),
('cmp5q0t9a0007vgfs15gg2dhe', 'cmp5pqmdu0001vgv0kaxbcznf', 'auth', 'cmp5q0t6w0005vgfstbyp7cye', 'LOGIN', '{\"ipAddress\":\"127.0.0.1\",\"userAgent\":\"Mozilla/5.0 (Windows NT; Windows NT 10.0; id-ID) WindowsPowerShell/5.1.19041.6093\"}', '2026-05-14 16:46:47.327'),
('cmp5q3dtl000bvgfsq1ogysba', 'cmp5pqmdu0001vgv0kaxbcznf', 'auth', 'cmp5q3dmw0009vgfscn29ipds', 'LOGIN', '{\"ipAddress\":\"127.0.0.1\",\"userAgent\":\"Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Mobile Safari/537.36\"}', '2026-05-14 16:48:47.289'),
('cmp5q4xwg000fvgfs0s55zy9p', 'cmp5pqmdu0001vgv0kaxbcznf', 'auth', 'cmp5q4xpp000dvgfs190vo2l0', 'LOGIN', '{\"ipAddress\":\"127.0.0.1\",\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36\"}', '2026-05-14 16:49:59.969'),
('cmp5re98b000jvgfs4ztxr10a', 'cmp5pqmdu0001vgv0kaxbcznf', 'auth', 'cmp5re92i000hvgfsoxdwopx6', 'ACCESS', '{\"type\":\"refresh\"}', '2026-05-14 17:25:14.171'),
('cmp5s36l0000nvgfs0odd47b3', 'cmp5pqmdu0001vgv0kaxbcznf', 'auth', 'cmp5s36gt000lvgfsslfswo90', 'ACCESS', '{\"type\":\"refresh\"}', '2026-05-14 17:44:37.140'),
('cmp5tilgk000rvgfstgq0maxz', 'cmp5pqmdu0001vgv0kaxbcznf', 'auth', 'cmp5tile9000pvgfsuoghpac7', 'ACCESS', '{\"type\":\"refresh\"}', '2026-05-14 18:24:35.877'),
('cmp7vwlg20003vgow5hytohle', 'cmp5pqmdu0001vgv0kaxbcznf', 'auth', 'cmp7vwld50001vgow0ph36fb6', 'LOGIN', '{\"ipAddress\":\"127.0.0.1\",\"userAgent\":\"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36\"}', '2026-05-16 05:07:00.627');

-- --------------------------------------------------------

--
-- Table structure for table `category`
--

CREATE TABLE `category` (
  `id` varchar(191) NOT NULL,
  `name` varchar(191) NOT NULL,
  `slug` varchar(191) NOT NULL,
  `description` varchar(191) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `deletedAt` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `media`
--

CREATE TABLE `media` (
  `id` varchar(191) NOT NULL,
  `filename` varchar(191) NOT NULL,
  `key` varchar(191) NOT NULL,
  `url` varchar(191) NOT NULL,
  `mimeType` varchar(191) NOT NULL,
  `size` int(11) NOT NULL,
  `alt` varchar(191) DEFAULT NULL,
  `uploaderId` varchar(191) NOT NULL,
  `articleId` varchar(191) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `deletedAt` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `passwordreset`
--

CREATE TABLE `passwordreset` (
  `id` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `token` varchar(191) NOT NULL,
  `expiresAt` datetime(3) NOT NULL,
  `used` tinyint(1) NOT NULL DEFAULT 0,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `portfolio`
--

CREATE TABLE `portfolio` (
  `id` varchar(191) NOT NULL,
  `title` varchar(191) NOT NULL,
  `slug` varchar(191) NOT NULL,
  `description` varchar(191) NOT NULL,
  `coverImage` varchar(191) DEFAULT NULL,
  `type` varchar(191) NOT NULL,
  `tags` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`tags`)),
  `links` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`links`)),
  `visibility` enum('PUBLIC','PRIVATE') NOT NULL DEFAULT 'PUBLIC',
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `year` int(11) NOT NULL,
  `authorId` varchar(191) NOT NULL,
  `articleId` varchar(191) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `deletedAt` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `research`
--

CREATE TABLE `research` (
  `id` varchar(191) NOT NULL,
  `title` varchar(191) NOT NULL,
  `slug` varchar(191) NOT NULL,
  `abstract` varchar(191) NOT NULL,
  `body` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`body`)),
  `status` enum('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  `visibility` enum('PUBLIC','PRIVATE') NOT NULL DEFAULT 'PRIVATE',
  `authorId` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `publishedAt` datetime(3) DEFAULT NULL,
  `deletedAt` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `role`
--

CREATE TABLE `role` (
  `id` varchar(191) NOT NULL,
  `name` varchar(191) NOT NULL,
  `description` varchar(191) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role`
--

INSERT INTO `role` (`id`, `name`, `description`, `createdAt`, `updatedAt`) VALUES
('cmp47t98k0000vgg8mlkocus7', 'editor', 'Content management access', '2026-05-13 15:29:15.524', '2026-05-13 15:29:15.524'),
('cmp47t98o0001vgg8hg4w25sq', 'admin', 'Full access', '2026-05-13 15:29:15.524', '2026-05-13 15:29:15.524');

-- --------------------------------------------------------

--
-- Table structure for table `session`
--

CREATE TABLE `session` (
  `id` varchar(191) NOT NULL,
  `userId` varchar(191) NOT NULL,
  `refreshTokenHash` varchar(191) NOT NULL,
  `userAgent` varchar(191) DEFAULT NULL,
  `ipAddress` varchar(191) DEFAULT NULL,
  `expiresAt` datetime(3) NOT NULL,
  `revokedAt` datetime(3) DEFAULT NULL,
  `replacedByTokenId` varchar(191) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `session`
--

INSERT INTO `session` (`id`, `userId`, `refreshTokenHash`, `userAgent`, `ipAddress`, `expiresAt`, `revokedAt`, `replacedByTokenId`, `createdAt`, `updatedAt`) VALUES
('cmp4a9wiu0001vg7w6jipvi8v', 'cmp47t9ay0003vgg8omjt2v1p', '$argon2id$v=19$m=65536,t=3,p=4$U/Cb04ECSAeFSSF07+gHSA$Fdj+UBRSP7i+d01kYvB85No4VDnd7efmI1P+OlL8pf8', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.120.0 Chrome/142.0.7444.265 Electron/39.8.8 Safari/537.36', '127.0.0.1', '2026-05-20 16:38:11.426', NULL, NULL, '2026-05-13 16:38:11.428', '2026-05-13 16:38:11.635'),
('cmp4aepmb0005vg7wy9rgaoa0', 'cmp47t9ay0003vgg8omjt2v1p', '$argon2id$v=19$m=65536,t=3,p=4$gVUVgoYXDpsauOFp+vO3vQ$v4JWGXNvDbwZHjWDQvdE0SnuZhT31aJzy+CscUpMMfY', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.120.0 Chrome/142.0.7444.265 Electron/39.8.8 Safari/537.36', '127.0.0.1', '2026-05-20 16:41:55.762', NULL, NULL, '2026-05-13 16:41:55.764', '2026-05-13 16:41:55.923'),
('cmp4afwze0009vg7weq3xkq9m', 'cmp47t9ay0003vgg8omjt2v1p', '$argon2id$v=19$m=65536,t=3,p=4$Hk667reCiHIs0KvYXhVmOQ$rQgGyRPwqZi4olI1yzItBwwPbVK/hkIl3R/37hZkK4M', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Code/1.120.0 Chrome/142.0.7444.265 Electron/39.8.8 Safari/537.36', '127.0.0.1', '2026-05-20 16:42:51.961', NULL, NULL, '2026-05-13 16:42:51.962', '2026-05-13 16:42:52.138'),
('cmp5pzec10001vgfsdyc1jpwy', 'cmp5pqmdu0001vgv0kaxbcznf', '$argon2id$v=19$m=65536,t=3,p=4$3IUnGilGq4qyYQsbSsfqEw$ZmUBEN0nh9MBHBBQdJ9+BSJSocTVWBE/yOWpGv/lOyA', 'Mozilla/5.0 (Windows NT; Windows NT 10.0; id-ID) WindowsPowerShell/5.1.19041.6093', '127.0.0.1', '2026-05-21 16:45:41.326', NULL, NULL, '2026-05-14 16:45:41.330', '2026-05-14 16:45:41.484'),
('cmp5q0t6w0005vgfstbyp7cye', 'cmp5pqmdu0001vgv0kaxbcznf', '$argon2id$v=19$m=65536,t=3,p=4$yQkK0wFdfMYg6XBjjNXhDg$oaNsfDd69mAjA4apbF5jEd8aqbb2EvO3q5BYWfRW+D8', 'Mozilla/5.0 (Windows NT; Windows NT 10.0; id-ID) WindowsPowerShell/5.1.19041.6093', '127.0.0.1', '2026-05-21 16:46:47.239', NULL, NULL, '2026-05-14 16:46:47.241', '2026-05-14 16:46:47.323'),
('cmp5q3dmw0009vgfscn29ipds', 'cmp5pqmdu0001vgv0kaxbcznf', '$argon2id$v=19$m=65536,t=3,p=4$KcbRt2Q5WyyL0h+fAsH8rQ$EjyWLgDh+saWE53uC+qyhl0x5R0HpwrGVDbo+/WM8Cw', 'Mozilla/5.0 (Linux; Android 6.0; Nexus 5 Build/MRA58N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Mobile Safari/537.36', '127.0.0.1', '2026-05-21 16:48:47.047', NULL, NULL, '2026-05-14 16:48:47.049', '2026-05-14 16:48:47.233'),
('cmp5q4xpp000dvgfs190vo2l0', 'cmp5pqmdu0001vgv0kaxbcznf', '$argon2id$v=19$m=65536,t=3,p=4$duZpmLENh+RKpsohbSkS4Q$lmbsqppgo6P1gmepK8N4g1tiwk7zF6oYPGKuPqj5f4o', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '127.0.0.1', '2026-05-21 16:49:59.724', '2026-05-14 17:25:14.167', 'cmp5re92i000hvgfsoxdwopx6', '2026-05-14 16:49:59.725', '2026-05-14 17:25:14.168'),
('cmp5re92i000hvgfsoxdwopx6', 'cmp5pqmdu0001vgv0kaxbcznf', '$argon2id$v=19$m=65536,t=3,p=4$nW8mdJkt7ZRQN07+zXMt2w$mhIKemsondGZA9PqAmreLTfv7AIWm9teKs4bP3Veyos', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '127.0.0.1', '2026-05-21 17:25:13.962', '2026-05-14 17:44:37.131', 'cmp5s36gt000lvgfsslfswo90', '2026-05-14 17:25:13.963', '2026-05-14 17:44:37.133'),
('cmp5s36gt000lvgfsslfswo90', 'cmp5pqmdu0001vgv0kaxbcznf', '$argon2id$v=19$m=65536,t=3,p=4$vJ8s6of/NliZUUDiPpA8tw$etUWL9bXjN6XhLP5CgmDds7VrrUFcALEjNIcIK9cQLk', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '127.0.0.1', '2026-05-21 17:44:36.989', '2026-05-14 18:24:35.870', 'cmp5tile9000pvgfsuoghpac7', '2026-05-14 17:44:36.990', '2026-05-14 18:24:35.872'),
('cmp5tile9000pvgfsuoghpac7', 'cmp5pqmdu0001vgv0kaxbcznf', '$argon2id$v=19$m=65536,t=3,p=4$7alDSEqyf3/J1xZf3IZPGw$teZWXuGhyYDLWlHvUwh4K5c4Sp62Ye5kAUJhTWSSpOI', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '127.0.0.1', '2026-05-21 18:24:35.792', NULL, NULL, '2026-05-14 18:24:35.793', '2026-05-14 18:24:35.869'),
('cmp7vwld50001vgow0ph36fb6', 'cmp5pqmdu0001vgv0kaxbcznf', '$argon2id$v=19$m=65536,t=3,p=4$YRk+qOH/5E3g3fbthRFGVg$zNf4CDBHrUOyDXMynvR9aRiF0eDhNB41tFtdspnbgRY', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', '127.0.0.1', '2026-05-23 05:07:00.519', NULL, NULL, '2026-05-16 05:07:00.520', '2026-05-16 05:07:00.619');

-- --------------------------------------------------------

--
-- Table structure for table `tag`
--

CREATE TABLE `tag` (
  `id` varchar(191) NOT NULL,
  `name` varchar(191) NOT NULL,
  `slug` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `deletedAt` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `id` varchar(191) NOT NULL,
  `username` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `passwordHash` varchar(191) NOT NULL,
  `avatar` varchar(191) DEFAULT NULL,
  `status` enum('ACTIVE','SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  `roleId` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `deletedAt` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`id`, `username`, `email`, `passwordHash`, `avatar`, `status`, `roleId`, `createdAt`, `updatedAt`, `deletedAt`) VALUES
('cmp47t9ay0003vgg8omjt2v1p', 'admin', 'admin@cmd-research.dev', '$argon2id$v=19$m=65536,t=3,p=4$bENOGSCyUdVeLLG0/U+W/g$QWA4Qx62J8fyNJA91JQFuVaOYgFzCSbjdNqyjZchvQU', NULL, 'ACTIVE', 'cmp47t98o0001vgg8hg4w25sq', '2026-05-13 15:29:15.610', '2026-05-14 16:46:39.974', NULL),
('cmp47t9b30005vgg8dpoodpas', 'editor', 'editor@cmd-research.dev', '$argon2id$v=19$m=65536,t=3,p=4$MUEGaAviBKYW7e2NzJ3now$RDxe/0uITnODxvWg8kT8z/Hp3bghbr/YDua9fJYK6ag', NULL, 'ACTIVE', 'cmp47t98k0000vgg8mlkocus7', '2026-05-13 15:29:15.615', '2026-05-14 16:46:40.061', NULL),
('cmp5pqmdu0001vgv0kaxbcznf', 'saidworksuccess', 'saidworksuccess@gmail.com', '$argon2id$v=19$m=65536,t=3,p=4$tBFca4M8sjjVzN8koJrB1w$l63bfsV5H2xGaEgVtG+Q0qezaVxj7GsUj/SDzosqx74', NULL, 'ACTIVE', 'cmp47t98o0001vgg8hg4w25sq', '2026-05-14 16:38:51.818', '2026-05-14 16:46:40.155', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `vaultcontent`
--

CREATE TABLE `vaultcontent` (
  `id` varchar(191) NOT NULL,
  `title` varchar(191) NOT NULL,
  `slug` varchar(191) NOT NULL,
  `summary` varchar(191) NOT NULL,
  `content` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`content`)),
  `tier` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `deletedAt` datetime(3) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `_prisma_migrations`
--

CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) NOT NULL,
  `logs` text DEFAULT NULL,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `applied_steps_count` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `_prisma_migrations`
--

INSERT INTO `_prisma_migrations` (`id`, `checksum`, `finished_at`, `migration_name`, `logs`, `rolled_back_at`, `started_at`, `applied_steps_count`) VALUES
('107cf18a-8dad-40bf-8741-9e8c85bb4051', 'e0a3b1e547c111c8958bb51865339050ddfeedc93aebca57743e497d874b1ae7', '2026-05-13 15:29:08.718', '20260513152908_init', NULL, NULL, '2026-05-13 15:29:08.481', 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `article`
--
ALTER TABLE `article`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Article_slug_key` (`slug`),
  ADD KEY `Article_authorId_createdAt_idx` (`authorId`,`createdAt`),
  ADD KEY `Article_categoryId_status_visibility_idx` (`categoryId`,`status`,`visibility`),
  ADD KEY `Article_status_visibility_publishedAt_idx` (`status`,`visibility`,`publishedAt`),
  ADD KEY `Article_deletedAt_idx` (`deletedAt`);

--
-- Indexes for table `articletag`
--
ALTER TABLE `articletag`
  ADD PRIMARY KEY (`articleId`,`tagId`),
  ADD KEY `ArticleTag_tagId_articleId_idx` (`tagId`,`articleId`);

--
-- Indexes for table `auditlog`
--
ALTER TABLE `auditlog`
  ADD PRIMARY KEY (`id`),
  ADD KEY `AuditLog_entity_entityId_createdAt_idx` (`entity`,`entityId`,`createdAt`),
  ADD KEY `AuditLog_userId_createdAt_idx` (`userId`,`createdAt`);

--
-- Indexes for table `category`
--
ALTER TABLE `category`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Category_slug_key` (`slug`),
  ADD KEY `Category_name_idx` (`name`),
  ADD KEY `Category_deletedAt_idx` (`deletedAt`);

--
-- Indexes for table `media`
--
ALTER TABLE `media`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Media_key_key` (`key`),
  ADD KEY `Media_uploaderId_createdAt_idx` (`uploaderId`,`createdAt`),
  ADD KEY `Media_deletedAt_idx` (`deletedAt`),
  ADD KEY `Media_articleId_fkey` (`articleId`);

--
-- Indexes for table `passwordreset`
--
ALTER TABLE `passwordreset`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `PasswordReset_token_key` (`token`),
  ADD KEY `PasswordReset_email_token_idx` (`email`,`token`),
  ADD KEY `PasswordReset_expiresAt_idx` (`expiresAt`),
  ADD KEY `PasswordReset_used_idx` (`used`);

--
-- Indexes for table `portfolio`
--
ALTER TABLE `portfolio`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Portfolio_slug_key` (`slug`),
  ADD KEY `Portfolio_featured_visibility_year_idx` (`featured`,`visibility`,`year`),
  ADD KEY `Portfolio_authorId_createdAt_idx` (`authorId`,`createdAt`),
  ADD KEY `Portfolio_deletedAt_idx` (`deletedAt`),
  ADD KEY `Portfolio_articleId_fkey` (`articleId`);

--
-- Indexes for table `research`
--
ALTER TABLE `research`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Research_slug_key` (`slug`),
  ADD KEY `Research_status_visibility_createdAt_idx` (`status`,`visibility`,`createdAt`),
  ADD KEY `Research_authorId_idx` (`authorId`),
  ADD KEY `Research_deletedAt_idx` (`deletedAt`);

--
-- Indexes for table `role`
--
ALTER TABLE `role`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Role_name_key` (`name`);

--
-- Indexes for table `session`
--
ALTER TABLE `session`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Session_userId_expiresAt_idx` (`userId`,`expiresAt`),
  ADD KEY `Session_revokedAt_idx` (`revokedAt`);

--
-- Indexes for table `tag`
--
ALTER TABLE `tag`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Tag_name_key` (`name`),
  ADD UNIQUE KEY `Tag_slug_key` (`slug`),
  ADD KEY `Tag_deletedAt_idx` (`deletedAt`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `User_username_key` (`username`),
  ADD UNIQUE KEY `User_email_key` (`email`),
  ADD KEY `User_roleId_idx` (`roleId`),
  ADD KEY `User_deletedAt_idx` (`deletedAt`);

--
-- Indexes for table `vaultcontent`
--
ALTER TABLE `vaultcontent`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `VaultContent_slug_key` (`slug`),
  ADD KEY `VaultContent_tier_createdAt_idx` (`tier`,`createdAt`),
  ADD KEY `VaultContent_deletedAt_idx` (`deletedAt`);

--
-- Indexes for table `_prisma_migrations`
--
ALTER TABLE `_prisma_migrations`
  ADD PRIMARY KEY (`id`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `article`
--
ALTER TABLE `article`
  ADD CONSTRAINT `Article_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `user` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `Article_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `category` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `articletag`
--
ALTER TABLE `articletag`
  ADD CONSTRAINT `ArticleTag_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `article` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `ArticleTag_tagId_fkey` FOREIGN KEY (`tagId`) REFERENCES `tag` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `auditlog`
--
ALTER TABLE `auditlog`
  ADD CONSTRAINT `AuditLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `media`
--
ALTER TABLE `media`
  ADD CONSTRAINT `Media_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `article` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Media_uploaderId_fkey` FOREIGN KEY (`uploaderId`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `portfolio`
--
ALTER TABLE `portfolio`
  ADD CONSTRAINT `Portfolio_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `article` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Portfolio_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `research`
--
ALTER TABLE `research`
  ADD CONSTRAINT `Research_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `user` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `session`
--
ALTER TABLE `session`
  ADD CONSTRAINT `Session_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `User_roleId_fkey` FOREIGN KEY (`roleId`) REFERENCES `role` (`id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
