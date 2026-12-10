<?php
header("Content-Type: application/json; charset=UTF-8");

$host = "sql211.infinityfree.com";
$banco = "if0_43593022_meus_livros";
$usuario = "if0_43593022";
$senha = "f0biL55eFi";

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$banco;charset=utf8mb4",
        $usuario,
        $senha
    );

    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["erro" => "Falha na conexão com o banco de dados."]);
    exit;
}