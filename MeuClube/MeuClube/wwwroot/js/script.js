
const formulario = document.getElementById("formLogin");
const mensagem = document.getElementById("mensagem");
const botao = document.getElementById("btnEntrar");

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    mensagem.textContent = "Verificando acesso...";
    mensagem.className = "";
    botao.disabled = true;

    try {
        const resposta = await fetch("/api/Auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                senha: senha
            })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.mensagem || dados.message || "E-mail ou senha incorretos."
            );
        }

        sessionStorage.setItem("token", dados.token);
        sessionStorage.setItem("perfil", dados.perfil);
        sessionStorage.setItem("nome", dados.nome);

        mensagem.textContent = "Login realizado com sucesso!";
        mensagem.className = "sucesso";

        if (dados.perfil === "Admin") {
            window.location.href = "painel-admin.html";

        } else if (dados.perfil === "Instrutor") {
            window.location.href = "painel-instrutor.html";

        } else if (dados.perfil === "Aluno") {
            window.location.href = "painel-aluno.html";
        }

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    } finally {
        botao.disabled = false;
    }
});
