<?php
require_once "conexao.php";

$id = $_POST["id"] ?? "";
$userId = $_POST["user_id"] ?? "";

if (empty($id) || empty($userId) || !isset($_FILES["capa"])) {
    http_response_code(400);
    echo json_encode(["erro" => "Dados ou imagem não enviados."]);
    exit;
}

if ($_FILES["capa"]["error"] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    echo json_encode(["erro" => "Falha ao receber o arquivo de imagem."]);
    exit;
}

try {
    $stmtVerifica = $pdo->prepare("SELECT id FROM livros WHERE id = :id AND user_id = :user_id");
    $stmtVerifica->execute([":id" => $id, ":user_id" => $userId]);

    if (!$stmtVerifica->fetch()) {
        http_response_code(403);
        echo json_encode(["erro" => "Você não tem permissão para editar este livro."]);
        exit;
    }

    $pastaDestino = "../uploads/capas/";
    if (!is_dir($pastaDestino)) {
        mkdir($pastaDestino, 0777, true);
    }

    $userLimpo = preg_replace("/[^a-zA-Z0-9_-]/", "", $userId);
    $nomeArquivo = $userLimpo . "_" . intval($id) . ".jpg";
    $caminhoFisico = $pastaDestino . $nomeArquivo;

    if (!move_uploaded_file($_FILES["capa"]["tmp_name"], $caminhoFisico)) {
        http_response_code(500);
        echo json_encode(["erro" => "Não foi possível salvar a imagem no servidor."]);
        exit;
    }

    $urlCapa = "uploads/capas/" . $nomeArquivo . "?t=" . time();

    $sqlUpdate = "UPDATE livros SET capa_url = :capa_url WHERE id = :id AND user_id = :user_id";
    $stmtUpdate = $pdo->prepare($sqlUpdate);
    $stmtUpdate->execute([
        ":capa_url" => $urlCapa,
        ":id"       => $id,
        ":user_id"  => $userId
    ]);

    echo json_encode(["sucesso" => true, "capa_url" => $urlCapa]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["erro" => "Erro ao atualizar a capa no banco."]);
}