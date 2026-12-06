<?php
require_once "conexao.php";

$id = $_GET["id"] ?? "";
$userId = $_GET["user_id"] ?? "";

if (empty($id) || empty($userId)) {
    http_response_code(400);
    echo json_encode(["erro" => "ID do livro ou usuário não informado."]);
    exit;
}

try {
    $sql = "SELECT * FROM livros WHERE id = :id AND user_id = :user_id LIMIT 1";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ":id"      => $id,
        ":user_id" => $userId
    ]);

    // fetch() retorna apenas 1 registro (ou false se não encontrar)
    $livro = $stmt->fetch();

    if (!$livro) {
        http_response_code(404);
        echo json_encode(["erro" => "Livro não encontrado."]);
        exit;
    }

    echo json_encode($livro);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["erro" => "Erro ao buscar dados do livro."]);
}