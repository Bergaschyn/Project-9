-- MySQL 8.4 LTS; jalankan sebagai administrator database, bukan akun aplikasi.
CREATE DATABASE IF NOT EXISTS portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE portfolio_db;

CREATE TABLE IF NOT EXISTS `profile` (
  `id` INT NOT NULL PRIMARY KEY CHECK (`id` = 1),
  `full_name` VARCHAR(200) NOT NULL DEFAULT '',
  `tagline` VARCHAR(500) NOT NULL DEFAULT '',
  `roles` VARCHAR(500) NOT NULL DEFAULT '',
  `status_label` VARCHAR(255) NOT NULL DEFAULT '',
  `availability` BOOLEAN NOT NULL DEFAULT FALSE,
  `location` VARCHAR(255) NOT NULL DEFAULT '',
  `phone` VARCHAR(80) NOT NULL DEFAULT '',
  `email` VARCHAR(254) NOT NULL DEFAULT '',
  `github` TEXT NOT NULL,
  `linkedin` TEXT NOT NULL,
  `summary` MEDIUMTEXT NOT NULL,
  `strengths` JSON NOT NULL,
  `focus_areas` JSON NOT NULL,
  `cv_url` TEXT NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `skills` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `category` ENUM('technical','professional') NOT NULL,
  `name` VARCHAR(200) NOT NULL DEFAULT '',
  `level` INT NOT NULL DEFAULT 0 CHECK (`level` BETWEEN 0 AND 100),
  `note` TEXT NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  KEY idx_sort (`sort_order`, `id`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `experiences` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `company` VARCHAR(255) NOT NULL DEFAULT '',
  `role` VARCHAR(255) NOT NULL DEFAULT '',
  `employment_type` VARCHAR(255) NOT NULL DEFAULT '',
  `location` VARCHAR(255) NOT NULL DEFAULT '',
  `start_date` VARCHAR(100) NOT NULL DEFAULT '',
  `end_date` VARCHAR(100) NOT NULL DEFAULT '',
  `is_current` BOOLEAN NOT NULL DEFAULT FALSE,
  `summary` MEDIUMTEXT NOT NULL,
  `highlights` JSON NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  KEY idx_sort (`sort_order`, `id`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `projects` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `slug` VARCHAR(180) NOT NULL DEFAULT '',
  `title` VARCHAR(255) NOT NULL DEFAULT '',
  `subtitle` VARCHAR(500) NOT NULL DEFAULT '',
  `category` VARCHAR(255) NOT NULL DEFAULT '',
  `client` VARCHAR(255) NOT NULL DEFAULT '',
  `role` VARCHAR(255) NOT NULL DEFAULT '',
  `year` VARCHAR(100) NOT NULL DEFAULT '',
  `description` MEDIUMTEXT NOT NULL,
  `tech` JSON NOT NULL,
  `features` JSON NOT NULL,
  `image_url` TEXT NOT NULL,
  `demo_url` TEXT NULL,
  `repo_url` TEXT NULL,
  `featured` BOOLEAN NOT NULL DEFAULT FALSE,
  `sort_order` INT NOT NULL DEFAULT 0,
  UNIQUE KEY uq_project_slug (`slug`),
  KEY idx_sort (`sort_order`, `id`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `education` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `institution` VARCHAR(255) NOT NULL DEFAULT '',
  `degree` VARCHAR(255) NOT NULL DEFAULT '',
  `major` VARCHAR(255) NOT NULL DEFAULT '',
  `start_date` VARCHAR(100) NOT NULL DEFAULT '',
  `end_date` VARCHAR(100) NOT NULL DEFAULT '',
  `is_current` BOOLEAN NOT NULL DEFAULT FALSE,
  `description` MEDIUMTEXT NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  KEY idx_sort (`sort_order`, `id`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `organizations` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL DEFAULT '',
  `role` VARCHAR(255) NOT NULL DEFAULT '',
  `focus` VARCHAR(255) NOT NULL DEFAULT '',
  `period` VARCHAR(255) NOT NULL DEFAULT '',
  `description` MEDIUMTEXT NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  KEY idx_sort (`sort_order`, `id`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `certifications` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL DEFAULT '',
  `issuer` VARCHAR(255) NOT NULL DEFAULT '',
  `issue_date` VARCHAR(100) NOT NULL DEFAULT '',
  `credential_id` VARCHAR(255) NOT NULL DEFAULT '',
  `description` MEDIUMTEXT NOT NULL,
  `sort_order` INT NOT NULL DEFAULT 0,
  KEY idx_sort (`sort_order`, `id`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `messages` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL DEFAULT '',
  `email` VARCHAR(254) NOT NULL DEFAULT '',
  `subject` VARCHAR(200) NOT NULL DEFAULT '',
  `message` TEXT NOT NULL,
  `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_created (`created_at`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admins (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','viewer') NOT NULL DEFAULT 'admin',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  google_sub VARCHAR(255) NULL UNIQUE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  admin_id INT NOT NULL,
  expires_at DATETIME NOT NULL,
  KEY idx_session_expiry(expires_at),
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS oauth_states (
  state_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  nonce VARCHAR(64) NOT NULL,
  verifier VARCHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  KEY idx_oauth_expiry(expires_at)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  window_start BIGINT NOT NULL,
  hits INT UNSIGNED NOT NULL,
  PRIMARY KEY(bucket_key,window_start),
  KEY idx_window(window_start)
) ENGINE=InnoDB;
