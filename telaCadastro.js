import { signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { auth, supabase, googleBooksKey } from "./config.js";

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


const formCadastro = document.querySelector(".cadastro-livro");
const imgCapaLivro = document.getElementById("foto-livro");
const inputISBN = document.getElementById("livro-ISBN");
const inputNome = document.getElementById("livro-nome");
const inputAutor = document.getElementById("livro-autor");
const inputAno = document.getElementById("livro-ano");
const inputEditora = document.getElementById("livro-editora");

let sinopseAtual = null;
let isbnValidoEncontrado = null;

imgCapaLivro.addEventListener("error", () => {
    imgCapaLivro.setAttribute("src", "");
});

function limparDadosDoLivro() {
    inputNome.value = "";
    inputAutor.value = "";
    inputAno.value = "";
    inputEditora.value = "";
    imgCapaLivro.setAttribute("src", "");
    sinopseAtual = null;
    isbnValidoEncontrado = null;
}

// Busca capa ou sinopse
async function buscarExtrasGoogleBooks(isbnLimpo, tituloLivro, primeiroAutor) {
    try {
        let url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbnLimpo}&key=${googleBooksKey}`;
        let resposta = await fetch(url);

        if (!resposta.ok) {
            console.error("Erro na resposta do Google Books:", resposta.status);
            return { capa: "", sinopse: null };
        }

        let dados = await resposta.json();
        let info = dados.items?.[0]?.volumeInfo;

        if ((!info || !info.imageLinks) && tituloLivro) {
            const tituloCurto = tituloLivro.split(/[:-]/)[0].trim();

            let query = `intitle:${tituloCurto}`;
            if (primeiroAutor) {
                query += `+inauthor:${primeiroAutor}`;
            }

            url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=1&key=${googleBooksKey}`;
            resposta = await fetch(url);

            if (resposta.ok) {
                dados = await resposta.json();
                info = dados.items?.[0]?.volumeInfo;
            }
        }

        if (!info) return { capa: "", sinopse: null };

        const linksImagem = info.imageLinks;
        const urlCapa = (linksImagem?.thumbnail || linksImagem?.smallThumbnail || "").replace("http://", "https://");
        const sinopse = info.description || null;

        return { capa: urlCapa, sinopse: sinopse };
    } catch (erro) {
        console.error("Erro ao buscar extras no Google Books:", erro);
        return { capa: "", sinopse: null };
    }
}

// Busca principal por ISBN
async function buscarLivroPorISBN(isbnDigitado) {
    const isbnLimpo = isbnDigitado.replace(/\D/g, "");

    if (isbnLimpo.length !== 10 && isbnLimpo.length !== 13) {
        limparDadosDoLivro();
        return;
    }

    try {
        const resposta = await fetch(`https://brasilapi.com.br/api/isbn/v1/${isbnLimpo}`);

        if (!resposta.ok) {
            limparDadosDoLivro();
            alert("Livro não encontrado para este ISBN.");
            return;
        }

        const dados = await resposta.json();

        inputNome.value = dados.title || "";
        inputAutor.value = dados.authors ? dados.authors.join(", ") : "";
        inputAno.value = dados.year || "";
        inputEditora.value = dados.publisher || "";

        let urlCapa = dados.cover_url || "";
        sinopseAtual = dados.synopsis || null;

        if (!urlCapa || !sinopseAtual) {
            const primeiroAutor = dados.authors?.[0] || "";
            const extras = await buscarExtrasGoogleBooks(isbnLimpo, dados.title, primeiroAutor);

            if (!urlCapa) {
                urlCapa = extras.capa;
            }

            if (!sinopseAtual) {
                sinopseAtual = extras.sinopse;
            }
        }

        imgCapaLivro.setAttribute("src", urlCapa);

        // Marca este ISBN como válido e encontrado na API
        isbnValidoEncontrado = isbnLimpo;

    } catch (erro) {
        limparDadosDoLivro();
        console.error("Erro ao consultar a BrasilAPI:", erro);
    }
}

inputISBN.addEventListener("blur", () => {
    buscarLivroPorISBN(inputISBN.value);
});

// Enviar ao Supabase com validação de ISBN válido e verificação de duplicidade
formCadastro.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!usuarioLogado) return;

    const isbnLimpo = inputISBN.value.replace(/\D/g, "");

    // só cadastra se o ISBN atual foi realmente encontrado
    if (!isbnValidoEncontrado || isbnLimpo !== isbnValidoEncontrado) {
        alert("Digite um ISBN válido e aguarde os dados do livro carregarem antes de cadastrar.");
        return;
    }

    try {
        // verifica no Supabase se este usuário já cadastrou esse ISBN
        const { data: livroExistente, error: erroBusca } = await supabase
            .from("livros")
            .select("id")
            .eq("isbn", isbnLimpo)
            .maybeSingle();

        if (erroBusca) {
            console.error("Erro ao verificar ISBN:", erroBusca);
            alert("Não foi possível verificar se o livro já existe.");
            return;
        }

        if (livroExistente) {
            alert("Este livro (ISBN) já está cadastrado na sua lista!");
            return;
        }

        const novoLivro = {
            user_id: usuarioLogado.uid,
            isbn: isbnLimpo,
            titulo: inputNome.value.trim(),
            autor: inputAutor.value.trim(),
            ano_lancamento: inputAno.value.trim(),
            editora: inputEditora.value.trim(),
            capa_url: imgCapaLivro.getAttribute("src") || null,
            sinopse: sinopseAtual
        };

        const { error } = await supabase
            .from("livros")
            .insert([novoLivro]);

        if (error) {
            console.error("Erro ao salvar no Supabase:", error);
            alert("Erro ao cadastrar livro: " + error.message);
            return;
        }

        alert("Livro cadastrado com sucesso!");
        limparFormulario();

    } catch (erro) {
        console.error("Erro inesperado:", erro);
        alert("Não foi possível conectar ao Supabase.");
    }
});

const btnLimpar = document.querySelector(".btn-limpar");

function limparFormulario() {
    formCadastro.reset();
    limparDadosDoLivro();
}

btnLimpar.addEventListener("click", limparFormulario);

inputISBN.addEventListener("input", () => {
    inputISBN.value = inputISBN.value.replace(/[^0-9-]/g, "");

    isbnValidoEncontrado = null;

    if (inputISBN.value.trim() === "") {
        limparFormulario();
    }
});