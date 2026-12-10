import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { auth } from "./config.js";

function verificarSessao() {
    const sessaoSalva = localStorage.getItem("Usuario");

    if (!sessaoSalva) {
        window.location.href = "index.html";
        return null;
    }

    const sessao = JSON.parse(sessaoSalva);

    if (Date.now() > sessao.expiraEm) {
        alert("Sua sessão expirou. Faça login novamente.");
        fazerLogout();
        return null;
    }

    return sessao;
}

async function fazerLogout() {
    localStorage.removeItem("Usuario");
    await signOut(auth);
    window.location.href = "index.html";
}

const usuarioLogado = verificarSessao();

if (usuarioLogado) {
    const imgAvatar = document.getElementById("foto-usuario");
    imgAvatar.src = usuarioLogado.foto;
    const nomePerfil = document.getElementById("nome-perfil");
    nomePerfil.textContent = usuarioLogado.nome;
}

const btnSair = document.querySelector(".btn-sair");
btnSair.addEventListener("click", fazerLogout);

const cancelar = document.getElementById("cancelar-capa");

const salvarCapa = document.getElementById("salvar-capa");


const imgCapaLivro = document.getElementById("foto-livro");
const inputISBN = document.getElementById("livro-ISBN");
const inputNome = document.getElementById("livro-nome");
const inputAutor = document.getElementById("livro-autor");
const inputAno = document.getElementById("livro-ano");
const inputEditora = document.getElementById("livro-editora");

const parametrosURL = new URLSearchParams(window.location.search);
const idLivro = parametrosURL.get("id");

if (!idLivro) {
    alert("Nenhum livro selecionado.");
    window.location.href = "meuslivros.html";
}

cancelar.addEventListener("click", () => {
    window.location.href = "meuslivros.html";
});

async function carregarLivroParaEdicao() {
    if (!usuarioLogado) return;

    try {
        const resposta = await fetch(
            `api/buscar_livro.php?id=${encodeURIComponent(idLivro)}&user_id=${encodeURIComponent(usuarioLogado.uid)}&_t=${Date.now()}`,
            { cache: "no-store" }
        );
        const livro = await resposta.json();

        if (!resposta.ok) {
            alert(livro.erro || "Não foi possível carregar os dados do livro.");
            window.location.href = "meuslivros.html";
            return;
        }

        inputISBN.value = livro.isbn || "Não Informado";
        inputNome.value = livro.titulo || "Não Informado";
        inputAutor.value = livro.autor || "Não Informado";
        inputAno.value = livro.ano_lancamento || "";
        inputEditora.value = livro.editora || "Não Informado";
        imgCapaLivro.setAttribute("src", livro.capa_url || "");

        const statusSalvo = livro.status_leitura || "Lido";
        const radioCorrespondente = document.querySelector(
            `input[name="status-leitura"][value="${statusSalvo}"]`
        );
        if (radioCorrespondente) {
            radioCorrespondente.checked = true;
        }

    } catch (erro) {
        console.error("Erro inesperado:", erro);
        alert("Erro ao conectar com o servidor PHP.");
    }
}

onAuthStateChanged(auth, (user) => {
    if (user && idLivro) {
        carregarLivroParaEdicao();
    }
});

const formEditar = document.querySelector(".cadastro-livro");
const inputCapa = document.getElementById("input-capa");

// Prévia da nova capa
inputCapa.addEventListener("change", () => {
    const arquivo = inputCapa.files[0];
    if (arquivo) {
        imgCapaLivro.setAttribute("src", URL.createObjectURL(arquivo));
    }
});

// Comprime a imagem para JPEG antes do upload
function comprimirImagem(arquivo, larguraMaxima = 500, qualidade = 0.75) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const urlTemporaria = URL.createObjectURL(arquivo);

        img.onload = () => {
            URL.revokeObjectURL(urlTemporaria);

            let largura = img.width;
            let altura = img.height;

            if (largura > larguraMaxima) {
                altura = Math.round((altura * larguraMaxima) / largura);
                largura = larguraMaxima;
            }

            const canvas = document.createElement("canvas");
            canvas.width = largura;
            canvas.height = altura;

            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, largura, altura);

            // 75% de qualidade
            canvas.toBlob(
                (blob) => {
                    if (blob) resolve(blob);
                    else reject(new Error("Falha ao comprimir a imagem."));
                },
                "image/jpeg",
                qualidade
            );
        };

        img.onerror = () => reject(new Error("Arquivo de imagem inválido."));
        img.src = urlTemporaria;
    });
}

formEditar.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!usuarioLogado) return;

    const arquivoOriginal = inputCapa.files[0];
    const statusSelecionado = document.querySelector('input[name="status-leitura"]:checked')?.value || "Lido";

    try {
        const formData = new FormData();
        formData.append("id", idLivro);
        formData.append("user_id", usuarioLogado.uid);
        formData.append("status_leitura", statusSelecionado);

        // Só comprime e anexa a imagem se o usuário tiver escolhido uma nova capa
        if (arquivoOriginal) {
            const imagemComprimida = await comprimirImagem(arquivoOriginal, 500, 0.75);
            formData.append("capa", imagemComprimida, `${idLivro}.jpg`);
        }

        const resposta = await fetch("api/atualizar.php", {
            method: "POST",
            body: formData
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            alert(resultado.erro || "Erro ao salvar alterações.");
            return;
        }

        alert("Livro atualizado com sucesso!");
        inputCapa.value = "";
        await carregarLivroParaEdicao();

    } catch (erro) {
        console.error("Erro inesperado:", erro);
        alert("Não foi possível salvar as alterações.");
    }
});