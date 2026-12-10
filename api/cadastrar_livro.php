<?php
require_once "conexao.php";

$dados = json_decode(file_get_contents("php://input"), true);

if (empty($dados["user_id"]) || empty($dados["isbn"]) || empty($dados["titulo"])) {
    http_response_code(400);
    echo json_encode(["erro" => "Dados obrigatórios não informados."]);
    exit;
}

try {
    $sqlBusca = "SELECT id FROM livros WHERE user_id = :user_id AND isbn = :isbn LIMIT 1";
    $stmtBusca = $pdo->prepare($sqlBusca);
    $stmtBusca->execute([
        ":user_id" => $dados["user_id"],
        ":isbn"    => $dados["isbn"]
    ]);

    if ($stmtBusca->fetch()) {
        http_response_code(409);
        echo json_encode(["erro" => "Este livro (ISBN) já está cadastrado na sua lista!"]);
        exit;
    }

    $status = $dados["status_leitura"] ?? "Lido";

    if ($status !== "Lido" && $status !== "Quero ler") {
        $status = "Lido";
    }

    $sqlInsert = "INSERT INTO livros (user_id, isbn, titulo, autor, ano_lancamento, editora, capa_url, sinopse, status_leitura)
                  VALUES (:user_id, :isbn, :titulo, :autor, :ano_lancamento, :editora, :capa_url, :sinopse, :status_leitura)";

    $stmtInsert = $pdo->prepare($sqlInsert);
    $stmtInsert->execute([
        ":user_id"        => $dados["user_id"],
        ":isbn"           => $dados["isbn"],
        ":titulo"         => $dados["titulo"],
        ":autor"          => $dados["autor"] ?? null,
        ":ano_lancamento" => $dados["ano_lancamento"] ?? null,
        ":editora"        => $dados["editora"] ?? null,
        ":capa_url"       => $dados["capa_url"] ?? null,
        ":sinopse"        => $dados["sinopse"] ?? null,
        ":status_leitura" => $status
    ]);

    echo json_encode(["sucesso" => true, "id" => $pdo->lastInsertId()]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["erro" => "Erro ao cadastrar livro no banco."]);
}