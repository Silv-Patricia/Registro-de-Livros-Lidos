CREATE DATABASE IF NOT EXISTS meus_livros
CHARACTER SET utf8mb4
COLLATE utf8mb4_general_ci;

USE meus_livros;

CREATE TABLE IF NOT EXISTS livros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(128) NOT NULL,
    isbn VARCHAR(20) NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    autor VARCHAR(255) NULL,
    ano_lancamento VARCHAR(10) NULL,
    editora VARCHAR(255) NULL,
    capa_url TEXT NULL,
    sinopse TEXT NULL,
    status_leitura ENUM('Lido', 'Quero ler') NOT NULL DEFAULT 'Lido',
    criado_em TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_usuario_isbn (user_id, isbn)
);