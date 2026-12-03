drop database if exists EstanteLivros;

create database EstanteLivros CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE livros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(128) NOT NULL,
    isbn VARCHAR(20) NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    autor VARCHAR(255),
    ano_lancamento year,
    editora VARCHAR(255),
    capa_url TEXT,
    sinopse TEXT,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, isbn)
);