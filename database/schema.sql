SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS weldstock
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE weldstock;

DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  category_id INT UNSIGNED NULL,
  name VARCHAR(100) NOT NULL,
  reordered BOOLEAN NOT NULL DEFAULT FALSE,
  level ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  quantity INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_items_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_items_category
    FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL,
  INDEX idx_items_user (user_id)
);

INSERT INTO categories (name) VALUES
  ('Electrodes'), ('Wire'), ('Nozzles'), ('Gas cylinders');

-- Demo users, password for both: parola123 (bcrypt hash, cost 10)
INSERT INTO users (id, name, email, password_hash) VALUES
  (1, 'Stan Castan', 'salahor_beton@wim.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC'),
  (2, 'Johnn', 'dragonpufos67@weldstock.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC');

-- Different items for each user, so the data separation can be demonstrated
INSERT INTO items (user_id, category_id, name, reordered, level, quantity) VALUES
  (1, 1, 'E6013 electrodes 2.5 mm', FALSE, 'low', 2),
  (1, 2, 'ER70S-6 MIG wire 0.8 mm', TRUE, 'medium', 4),
  (1, 4, 'Corgon cylinder 18 L', FALSE, 'high', 6),
  (1, 3, 'MIG contact tips M6 0.8 mm', FALSE, 'low', 1),
  (1, NULL, 'Grinding discs 125 mm', FALSE, 'medium', 10),
  (2, 1, 'E7018 electrodes 3.2 mm', FALSE, 'low', 3),
  (2, 4, 'Argon cylinder 20 L', FALSE, 'medium', 2);
