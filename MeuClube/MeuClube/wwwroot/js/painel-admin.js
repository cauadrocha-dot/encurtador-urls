
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nome = sessionStorage.getItem("nome");

const mensagem = document.getElementById("mensagemPainel");

// Verificar autenticação
if (!token || perfil !== "Admin") {
    window.location.href = "index.html";
} else {

    // Mostrar nome do administrador
    document.getElementById("nomeAdmin").textContent =
        nome || "Administrador";

    // Buscar informações do clube
    async function carregarResumo() {

        try {
            const resposta = await fetch("/api/PainelAdmin/resumo", {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + token
                }
            });

            if (!resposta.ok) {
                throw new Error(
                    "Não foi possível carregar os dados. Código: " +
                    resposta.status
                );
            }

            const dados = await resposta.json();

            document.getElementById("totalAlunos").textContent =
                dados.totalAlunos;

            document.getElementById("totalInstrutores").textContent =
                dados.totalInstrutores;

            document.getElementById("totalTurmas").textContent =
                dados.totalTurmas;

            document.getElementById("totalMatriculas").textContent =
                dados.totalMatriculas;

            document.getElementById("pagamentosPendentes").textContent =
                dados.pagamentosPendentes;

            document.getElementById("pedidosPendentes").textContent =
                dados.pedidosPendentes;

        } catch (erro) {
            mensagem.textContent = erro.message;
            mensagem.className = "erro";
            console.error(erro);
        }
    }

    carregarResumo();
}

// Sair da conta
document.getElementById("btnSair").addEventListener("click", function () {
    sessionStorage.clear();
    window.location.href = "index.html";
});
