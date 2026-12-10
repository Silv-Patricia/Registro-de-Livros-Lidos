<?php
require_once "conexao.php";

$id = $_POST["id"] ?? "";
$userId = $_POST["user_id"] ?? "";
$status = $_POST["status_leitura"] ?? "Lido";

if (empty($id) || empty($userId)) {
    http_response_code(400);
    echo json_encode(["erro" => "ID do livro ou usuário não informado."]);
    exit;
}

// Garante que o status seja sempre um dos valores válidos do ENUM no MySQL
if ($status !== "Lido" && $status !== "Quero ler") {
    $status = "Lido";
}

try {
    // 1. Confirma se o livro existe e pertence ao usuário
    $stmtVerifica = $pdo->prepare("SELECT id FROM livros WHERE id = :id AND user_id = :user_id");
    $stmtVerifica->execute([":id" => $id, ":user_id" => $userId]);

    if (!$stmtVerifica->fetch()) {
        http_response_code(403);
        echo json_encode(["erro" => "Você não tem permissão para editar este livro."]);
        exit;
    }

    // 2. Verifica se o usuário enviou uma nova imagem de capa
    $enviouCapa = isset($_FILES["capa"]) && $_FILES["capa"]["error"] === UPLOAD_ERR_OK;

    if ($enviouCapa) {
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

        // Atualiza capa E status de leitura
        $sqlUpdate = "UPDATE livros
                      SET capa_url = :capa_url, status_leitura = :status_leitura
                      WHERE id = :id AND user_id = :user_id";
        $stmtUpdate = $pdo->prepare($sqlUpdate);
        $stmtUpdate->execute([
            ":capa_url"       => $urlCapa,
            ":status_leitura" => $status,
            ":id"             => $id,
            ":user_id"        => $userId
        ]);

        echo json_encode(["sucesso" => true, "capa_url" => $urlCapa, "status_leitura" => $status]);
    } else {
        
        $sqlUpdate = "UPDATE livros
                      SET status_leitura = :status_leitura
                      WHERE id = :id AND user_id = :user_id";
        $stmtUpdate = $pdo->prepare($sqlUpdate);
        $stmtUpdate->execute([
            ":status_leitura" => $status,
            ":id"             => $id,
            ":user_id"        => $userId
        ]);

        echo json_encode(["sucesso" => true, "status_leitura" => $status]);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["erro" => "Erro ao atualizar o livro no banco."]);
}