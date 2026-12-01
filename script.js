import { signInWithPopup } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { auth, provider } from "./config.js";

const btnGoogle = document.querySelector(".btn-google");

btnGoogle.addEventListener("click", async () => {
    try {
        const resultado = await signInWithPopup(auth, provider);
        const usuario = resultado.user;

        const minutosDeSessao = 20;
        const tempoExpiracao = Date.now() + (minutosDeSessao * 60 * 1000);

        const dadosSessao = {
            uid: usuario.uid,
            nome: usuario.displayName,
            foto: usuario.photoURL,
            expiraEm: tempoExpiracao
        };

        localStorage.setItem("Usuario", JSON.stringify(dadosSessao));

        window.location.href = "cadastro.html";
    } catch (erro) {
        console.error("Erro ao fazer login:", erro);
        alert("Não foi possível entrar com o Google. Tente novamente.");
    }
});