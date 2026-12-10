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

const listaLivros = document.getElementById("lista-livros");

let filtroAtual = "todos";

async function carregarLivros(filtro = filtroAtual) {
    if (!usuarioLogado) return;

    listaLivros.innerHTML = "<p class='mensagem-status'>Carregando seus livros...</p>";

    try {
        let url = `api/listar_livros.php?user_id=${encodeURIComponent(usuarioLogado.uid)}&_t=${Date.now()}`;
        if (filtro !== "todos") {
            url += `&status=${encodeURIComponent(filtro)}`;
        }

        const resposta = await fetch(url, { cache: "no-store" });
        const livros = await resposta.json();

        if (!resposta.ok) {
            console.error("Erro ao buscar livros:", livros.erro);
            listaLivros.innerHTML = "<p class='mensagem-status'>Erro ao carregar os livros.</p>";
            return;
        }

        if (!livros || livros.length === 0) {
            const mensagemVazia = filtro === "todos"
                ? "Você ainda não cadastrou nenhum livro."
                : `Nenhum livro encontrado em "${filtro}".`;
            listaLivros.innerHTML = `<p class='mensagem-status'>${mensagemVazia}</p>`;
            return;
        }

        listaLivros.innerHTML = "";

        livros.forEach((livro) => {
            const card = document.createElement("div");
            card.classList.add("card-livro");

            const conteudoCapa = livro.capa_url
                ? `<img src="${livro.capa_url}" alt="Capa de ${livro.titulo}">`
                : `<span class="material-symbols-outlined">menu_book</span>`;

            card.innerHTML = `
                <div class="caixa-img-capa">
                    ${conteudoCapa}
                </div>
                <div class="info-card">
                    <span class="badge-status">${livro.status_leitura || "Lido"}</span>
                    <h3>${livro.titulo}</h3>
                    <p><strong>Autor:</strong> ${livro.autor || "Não informado"}</p>
                    <p><strong>Editora:</strong> ${livro.editora || "Não informada"}</p>
                    <p><strong>Ano:</strong> ${livro.ano_lancamento || "Não informado"}</p>
                    <p><strong>ISBN:</strong> ${livro.isbn}</p>
                    <p><strong>Sinopse:</strong> ${livro.sinopse || "Não informado"}</p>
                </div>
                <div class="acoes-card">
                    <button class="btn-editar" type="button">Editar</button>
                    <button class="btn-excluir" type="button">Excluir</button>
                </div>
            `;

            const btnExcluir = card.querySelector(".btn-excluir");
            btnExcluir.addEventListener("click", () => excluirLivro(livro.id, livro.titulo));

            const btnEditar = card.querySelector(".btn-editar");
            btnEditar.addEventListener("click", () => {
                window.location.href = `editar.html?id=${livro.id}`;
            });

            listaLivros.appendChild(card);
        });
    } catch (erro) {
        console.error("Erro de conexão:", erro);
        listaLivros.innerHTML = "<p class='mensagem-status'>Erro ao conectar com o servidor.</p>";
    }
}

const botoesFiltro = document.querySelectorAll(".btn-filtro");
botoesFiltro.forEach((botao) => {
    botao.addEventListener("click", () => {
        botoesFiltro.forEach((b) => b.classList.remove("ativo"));
        botao.classList.add("ativo");

        filtroAtual = botao.dataset.filtro;
        carregarLivros(filtroAtual);
    });
});

async function excluirLivro(idLivro, tituloLivro) {
    const confirmou = confirm(`Tem certeza que deseja excluir "${tituloLivro}"?`);
    if (!confirmou || !usuarioLogado) return;

    try {
        const resposta = await fetch("api/excluir_livro.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: idLivro,
                user_id: usuarioLogado.uid
            })
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            alert(resultado.erro || "Não foi possível excluir o livro.");
            return;
        }

        carregarLivros();
    } catch (erro) {
        console.error("Erro ao excluir:", erro);
        alert("Erro ao conectar com o servidor.");
    }
}

onAuthStateChanged(auth, (user) => {
    if (user) {
        carregarLivros();
    }
});

window.addEventListener("pageshow", (evento) => {
    if (evento.persisted && usuarioLogado) {
        carregarLivros();
    }
});