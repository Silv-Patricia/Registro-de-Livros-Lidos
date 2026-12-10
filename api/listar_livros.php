<?php
require_once "conexao.php";

$userId = $_GET["user_id"] ?? "";
$status = $_GET["status"] ?? "";

if (empty($userId)) {
    http_response_code(400);
    echo json_encode(["erro" => "Usuário não informado."]);
    exit;
}

try {
    if ($status === "Lido" || $status === "Quero ler") {
        $sql = "SELECT * FROM livros
                WHERE user_id = :user_id AND status_leitura = :status
                ORDER BY criado_em DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            ":user_id" => $userId,
            ":status"  => $status
        ]);
    } else {
        $sql = "SELECT * FROM livros
                WHERE user_id = :user_id
                ORDER BY criado_em DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([":user_id" => $userId]);
    }

    $livros = $stmt->fetchAll();

    echo json_encode($livros);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["erro" => "Erro ao buscar livros."]);
}