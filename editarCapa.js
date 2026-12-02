import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { auth, supabase } from "./config.js";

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
    try {
        const { data: livro, error } = await supabase
            .from("livros")
            .select("*")
            .eq("id", idLivro)
            .single();

        if (error) {
            console.error("Erro ao buscar livro:", error);
            alert("Não foi possível carregar os dados do livro.");
            return;
        }

        inputISBN.value = livro.isbn || "Não Informado";
        inputNome.value = livro.titulo || "Não Informado";
        inputAutor.value = livro.autor || "Não Informado";
        inputAno.value = livro.ano_lancamento || "";
        inputEditora.value = livro.editora || "Não Informado";
        imgCapaLivro.setAttribute("src", livro.capa_url || "");

    } catch (erro) {
        console.error("Erro inesperado:", erro);
        alert("Erro ao conectar com o Supabase.");
    }
}

onAuthStateChanged(auth, (user) => {
    if (user && idLivro) {
        carregarLivroParaEdicao();
    }
});

const formEditar = document.querySelector(".cadastro-livro");
const inputCapa = document.getElementById("input-capa");

// 1. Mostra a prévia da nova capa assim que o usuário escolhe o arquivo
inputCapa.addEventListener("change", () => {
    const arquivo = inputCapa.files[0];
    if (arquivo) {
        imgCapaLivro.setAttribute("src", URL.createObjectURL(arquivo));
    }
});

// 2. Função que redimensiona e comprime a imagem para JPEG antes do upload
function comprimirImagem(arquivo, larguraMaxima = 500, qualidade = 0.75) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const urlTemporaria = URL.createObjectURL(arquivo);

        img.onload = () => {
            URL.revokeObjectURL(urlTemporaria);

            // Mantém a proporção original da capa para não esticar
            let largura = img.width;
            let altura = img.height;

            if (largura > larguraMaxima) {
                altura = Math.round((altura * larguraMaxima) / largura);
                largura = larguraMaxima;
            }

            // Desenha a imagem reduzida em um canvas invisível
            const canvas = document.createElement("canvas");
            canvas.width = largura;
            canvas.height = altura;

            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, largura, altura);

            // Converte o desenho do canvas em arquivo JPEG comprimido (75% de qualidade)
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

    const arquivoOriginal = inputCapa.files[0];

    if (!arquivoOriginal) {
        alert("Escolha uma imagem antes de salvar.");
        return;
    }

    if (!usuarioLogado) return;

    try {
        // Comprime a imagem 75% qualidade
        const imagemComprimida = await comprimirImagem(arquivoOriginal, 500, 0.75);

        const caminhoArquivo = `${usuarioLogado.uid}/${idLivro}.jpg`;

        const { error: erroUpload } = await supabase.storage
            .from("capas-livros")
            .upload(caminhoArquivo, imagemComprimida, {
                contentType: "image/jpeg",
                upsert: true
            });

        if (erroUpload) {
            console.error("Erro no upload:", erroUpload);
            alert("Erro ao enviar imagem: " + erroUpload.message);
            return;
        }

        const { data: dadosUrl } = supabase.storage
            .from("capas-livros")
            .getPublicUrl(caminhoArquivo);

        const urlFinal = `${dadosUrl.publicUrl}?t=${Date.now()}`;

        const { error: erroUpdate } = await supabase
            .from("livros")
            .update({ capa_url: urlFinal })
            .eq("id", idLivro);

        if (erroUpdate) {
            console.error("Erro ao atualizar livro:", erroUpdate);
            alert("Erro ao salvar nova capa no banco.");
            return;
        }

        alert("Capa atualizada com sucesso!");
        window.location.href = "meuslivros.html";

    } catch (erro) {
        console.error("Erro inesperado:", erro);
        alert("Não foi possível processar a imagem.");
    }
});