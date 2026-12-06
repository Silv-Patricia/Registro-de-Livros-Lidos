<?php
require_once "conexao.php";

$dados = json_decode(file_get_contents("php://input"), true);

if (empty($dados["id"]) || empty($dados["user_id"])) {
    http_response_code(400);
    echo json_encode(["erro" => "ID do livro ou usuário não informado."]);
    exit;
}

try {
    $stmtBusca = $pdo->prepare("SELECT capa_url FROM livros WHERE id = :id AND user_id = :user_id");
    $stmtBusca->execute([
        ":id"      => $dados["id"],
        ":user_id" => $dados["user_id"]
    ]);
    $livro = $stmtBusca->fetch();

    $sqlDelete = "DELETE FROM livros WHERE id = :id AND user_id = :user_id";
    $stmtDelete = $pdo->prepare($sqlDelete);
    $stmtDelete->execute([
        ":id"      => $dados["id"],
        ":user_id" => $dados["user_id"]
    ]);

    if ($livro && !empty($livro["capa_url"]) && str_starts_with($livro["capa_url"], "uploads/capas/")) {
        $caminhoSemParametro = explode("?", $livro["capa_url"])[0];
        $arquivoLocal = "../" . $caminhoSemParametro;
        if (file_exists($arquivoLocal)) {
            unlink($arquivoLocal);
        }
    }

    echo json_encode(["sucesso" => true]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["erro" => "Erro ao excluir livro."]);
}