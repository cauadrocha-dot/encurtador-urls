
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");

const mensagem = document.getElementById("mensagemPainel");

if (!token || perfil !== "Instrutor") {
    window.location.href = "index.html";
} else {

    document.getElementById("nomeInstrutor").textContent =
        sessionStorage.getItem("nome") || "Instrutor";

    async function requisicao(url) {
        const resposta = await fetch(url, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(
                dados.mensagem ||
                dados.message ||
                "Erro ao carregar informações."
            );
        }

        return dados;
    }

    function escaparHTML(texto) {
        const elemento = document.createElement("div");
        elemento.textContent = texto ?? "";
        return elemento.innerHTML;
    }

    function formatarData(data) {
        if (!data) return "-";

        return new Date(data).toLocaleDateString("pt-BR");
    }

    function formatarHora(hora) {
        if (!hora) return "-";

        return String(hora).substring(0, 5);
    }

    // Dados do instrutor
    async function carregarDados() {
        const dados = await requisicao(
            "/api/AreaInstrutor/meus-dados"
        );

        document.getElementById("dadosNome").textContent =
            dados.nome || "-";

        document.getElementById("dadosEmail").textContent =
            dados.email || "-";

        document.getElementById("dadosCpf").textContent =
            dados.cpf || "-";

        document.getElementById("dadosTelefone").textContent =
            dados.telefone || "-";

        document.getElementById("dadosEspecialidade").textContent =
            dados.especialidade || "-";
    }

    // Turmas
    async function carregarTurmas() {
        const turmas = await requisicao(
            "/api/AreaInstrutor/minhas-turmas"
        );

        const tabela = document.getElementById("listaTurmas");
        tabela.innerHTML = "";

        turmas.forEach(turma => {
            const esporte =
                turma.esporte?.nome || turma.esporteNome || "-";

            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${escaparHTML(turma.nome)}</td>
                <td>${escaparHTML(esporte)}</td>
                <td>${escaparHTML(turma.nivel)}</td>
                <td>${turma.capacidadeMaxima ?? "-"}</td>
            `;

            tabela.appendChild(linha);
        });

        if (turmas.length === 0) {
            tabela.innerHTML =
                '<tr><td colspan="4">Nenhuma turma encontrada.</td></tr>';
        }
    }

    // Horários
    async function carregarHorarios() {
        const horarios = await requisicao(
            "/api/AreaInstrutor/meus-horarios"
        );

        const tabela = document.getElementById("listaHorarios");
        tabela.innerHTML = "";

        horarios.forEach(horario => {
            const nomeTurma =
                horario.turma?.nome || horario.turmaNome || "-";

            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${escaparHTML(nomeTurma)}</td>
                <td>${escaparHTML(horario.diaSemana)}</td>
                <td>${formatarHora(horario.horaInicio)}</td>
                <td>${formatarHora(horario.horaFim)}</td>
            `;

            tabela.appendChild(linha);
        });

        if (horarios.length === 0) {
            tabela.innerHTML =
                '<tr><td colspan="4">Nenhum horário encontrado.</td></tr>';
        }
    }

    // Pedidos
    async function carregarPedidos() {
        const pedidos = await requisicao(
            "/api/AreaInstrutor/meus-pedidos"
        );

        const tabela = document.getElementById("listaPedidos");
        tabela.innerHTML = "";

        pedidos.forEach(pedido => {
            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${pedido.id}</td>
                <td>${formatarData(pedido.dataSolicitacao)}</td>
                <td>${escaparHTML(pedido.observacoes)}</td>
                <td>${escaparHTML(pedido.status)}</td>
            `;

            tabela.appendChild(linha);
        });

        if (pedidos.length === 0) {
            tabela.innerHTML =
                '<tr><td colspan="4">Você ainda não enviou pedidos.</td></tr>';
        }
    }

    // Inicializar página
    async function iniciarPagina() {
        try {
            await Promise.all([
                carregarDados(),
                carregarTurmas(),
                carregarHorarios(),
                carregarPedidos()
            ]);

        } catch (erro) {
            if (mensagem) {
                mensagem.textContent = erro.message;
                mensagem.className = "erro";
            }

            console.error(erro);
        }
    }

    iniciarPagina();
}

// Sair
document.getElementById("btnSair").addEventListener("click", function () {
    sessionStorage.clear();
    window.location.href = "index.html";
});
