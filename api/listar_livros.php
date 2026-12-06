<?php
require_once "conexao.php";

$userId = $_GET["user_id"] ?? "";

if (empty($userId)) {
    http_response_code(400);
    echo json_encode(["erro" => "Usuário não informado."]);
    exit;
}

try {
    $sql = "SELECT * FROM livros WHERE user_id = :user_id ORDER BY criado_em DESC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([":user_id" => $userId]);

    $livros = $stmt->fetchAll();

    echo json_encode($livros);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["erro" => "Erro ao buscar livros."]);
}