import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

export const googleBooksKey = "AIzaSyAzSdW681R2_5RNiELkuPuwrShw8dQFeIA";

const firebaseConfig = {
    apiKey: "AIzaSyDd8XdO2v0GZuWEsshiqhAHNnejoLUbAzQ",
    authDomain: "desafio-final-web-ac611.firebaseapp.com",
    projectId: "desafio-final-web-ac611",
    storageBucket: "desafio-final-web-ac611.firebasestorage.app",
    messagingSenderId: "1076792932993",
    appId: "1:1076792932993:web:432f8600cdfff966e3ab80",
    measurementId: "G-ECC7J2EQVZ"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();