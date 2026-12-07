
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");

const mensagem = document.getElementById("mensagemPainel");

if (!token || perfil !== "Aluno") {
    window.location.href = "index.html";
} else {

    document.getElementById("nomeAluno").textContent =
        sessionStorage.getItem("nome") || "Aluno";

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

        return new Date(
            data.substring(0, 10) + "T00:00:00"
        ).toLocaleDateString("pt-BR");
    }

    function formatarHora(hora) {
        if (!hora) return "-";
        return String(hora).substring(0, 5);
    }

    function formatarValor(valor) {
        return Number(valor).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    // DADOS PESSOAIS
    async function carregarDados() {
        const aluno = await requisicao("/api/AreaAluno/meus-dados");

        document.getElementById("dadosNome").textContent =
            aluno.nome || "-";

        document.getElementById("dadosEmail").textContent =
            aluno.email || "-";

        document.getElementById("dadosCpf").textContent =
            aluno.cpf || "-";

        document.getElementById("dadosTelefone").textContent =
            aluno.telefone || "-";

        document.getElementById("dadosEndereco").textContent =
            aluno.endereco || "-";
    }

    // MATRÍCULAS
    async function carregarMatriculas() {
        const matriculas = await requisicao(
            "/api/AreaAluno/minhas-matriculas"
        );

        const tabela = document.getElementById("listaMatriculas");
        tabela.innerHTML = "";

        matriculas.forEach(matricula => {
            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${escaparHTML(matricula.turmaNome || matricula.turma?.nome || "-")}</td>
                <td>${escaparHTML(matricula.planoNome || matricula.plano?.nome || "-")}</td>
                <td>${formatarData(matricula.dataInicio)}</td>
                <td>${formatarData(matricula.dataFim)}</td>
                <td>${escaparHTML(matricula.status)}</td>
            `;

            tabela.appendChild(linha);
        });

        if (matriculas.length === 0) {
            tabela.innerHTML =
                '<tr><td colspan="5">Nenhuma matrícula encontrada.</td></tr>';
        }
    }

    // PAGAMENTOS
    async function carregarPagamentos() {
        const pagamentos = await requisicao(
            "/api/AreaAluno/meus-pagamentos"
        );

        const tabela = document.getElementById("listaPagamentos");
        tabela.innerHTML = "";

        pagamentos.forEach(pagamento => {
            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${formatarValor(pagamento.valor)}</td>
                <td>${formatarData(pagamento.dataVencimento)}</td>
                <td>${formatarData(pagamento.dataPagamento)}</td>
                <td>${escaparHTML(pagamento.formaPagamento)}</td>
                <td>${escaparHTML(pagamento.status)}</td>
            `;

            tabela.appendChild(linha);
        });

        if (pagamentos.length === 0) {
            tabela.innerHTML =
                '<tr><td colspan="5">Nenhum pagamento encontrado.</td></tr>';
        }
    }

    // HORÁRIOS
    async function carregarHorarios() {
        const horarios = await requisicao(
            "/api/AreaAluno/meus-horarios"
        );

        const tabela = document.getElementById("listaHorarios");
        tabela.innerHTML = "";

        horarios.forEach(horario => {
            const nomeTurma =
                horario.turmaNome || horario.turma?.nome || "-";

            const nomeEsporte =
                horario.esporteNome ||
                horario.turma?.esporte?.nome || "-";

            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${escaparHTML(nomeTurma)}</td>
                <td>${escaparHTML(nomeEsporte)}</td>
                <td>${escaparHTML(horario.diaSemana)}</td>
                <td>${formatarHora(horario.horaInicio)}</td>
                <td>${formatarHora(horario.horaFim)}</td>
            `;

            tabela.appendChild(linha);
        });

        if (horarios.length === 0) {
            tabela.innerHTML =
                '<tr><td colspan="5">Nenhum horário encontrado.</td></tr>';
        }
    }

    // INICIALIZAR PÁGINA
    async function iniciarPagina() {
        try {
            await Promise.all([
                carregarDados(),
                carregarMatriculas(),
                carregarPagamentos(),
                carregarHorarios()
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

// SAIR
document.getElementById("btnSair").addEventListener("click", function () {
    sessionStorage.clear();
    window.location.href = "index.html";
});
