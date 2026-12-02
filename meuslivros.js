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


const listaLivros = document.getElementById("lista-livros");

async function carregarLivros() {
    listaLivros.innerHTML = "<p class='mensagem-status'>Carregando seus livros...</p>";

    const { data: livros, error } = await supabase
        .from("livros")
        .select("*")
        .order("criado_em", { ascending: false });

    if (error) {
        console.error("Erro ao buscar livros:", error);
        listaLivros.innerHTML = "<p class='mensagem-status'>Erro ao carregar os livros.</p>";
        return;
    }

    if (!livros || livros.length === 0) {
        listaLivros.innerHTML = "<p class='mensagem-status'>Você ainda não cadastrou nenhum livro.</p>";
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
                <h3>${livro.titulo}</h3>
                <p><strong>Autor:</strong> ${livro.autor || "Não informado"}</p>
                <p><strong>Editora:</strong> ${livro.editora || "Não informada"}</p>
                <p><strong>Ano:</strong> ${livro.ano_lancamento || "Não informado"}</p>
                <p><strong>ISBN:</strong> ${livro.isbn}</p>
                <p><strong>Sinopse:</strong> ${livro.sinopse || "Não informado"}</p>
                </div>
                <div class="acoes-card">
                <button class="btn-editar" type="button">Editar Capa</button>
                <button class="btn-excluir" type="button">Excluir</button>
                </div>
                `;

        const btnExcluir = card.querySelector(".btn-excluir");
        btnExcluir.addEventListener("click", () => excluirLivro(livro.id, livro.titulo));

        const btnEditar = card.querySelector(".btn-editar");

        btnEditar.addEventListener("click", () => {
            window.location.href = `editarcapa.html?id=${livro.id}`;
        });

        listaLivros.appendChild(card);
    });
}

async function excluirLivro(idLivro, tituloLivro) {
    const confirmou = confirm(`Tem certeza que deseja excluir "${tituloLivro}"?`);
    if (!confirmou) return;

    const { error } = await supabase
        .from("livros")
        .delete()
        .eq("id", idLivro);

    if (error) {
        console.error("Erro ao excluir:", error);
        alert("Não foi possível excluir o livro.");
        return;
    }


    carregarLivros();
}

onAuthStateChanged(auth, (user) => {
    if (user) {
        carregarLivros();
    }
});