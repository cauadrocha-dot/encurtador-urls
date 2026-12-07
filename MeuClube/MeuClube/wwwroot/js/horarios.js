
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nomeAdmin = sessionStorage.getItem("nome");

const formulario = document.getElementById("formHorario");
const mensagem = document.getElementById("mensagemHorario");
const tabela = document.getElementById("tabelaHorarios");

let horarioEditando = null;
let turmas = [];
let horarios = [];
let semanaAtual = new Date();

const diasSemana = [
    "Segunda",
    "Terca",
    "Quarta",
    "Quinta",
    "Sexta",
    "Sabado",
    "Domingo"
];

const nomesDias = [
    "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"
];

document.getElementById("nomeAdmin").textContent =
    nomeAdmin || "Administrador";

if (!token || perfil !== "Admin") {
    window.location.href = "index.html";
}

async function requisicao(url, configuracao = {}) {
    const resposta = await fetch(url, {
        ...configuracao,
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
            ...(configuracao.headers || {})
        }
    });

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
        const erros = dados.errors
            ? Object.values(dados.errors).flat().join(" ")
            : "";

        throw new Error(
            dados.mensagem ||
            dados.message ||
            erros ||
            (typeof dados === "string" ? dados : "") ||
            "Erro na comunicação com o servidor."
        );
    }

    return dados;
}

function escaparHTML(texto) {
    const elemento = document.createElement("div");
    elemento.textContent = texto || "";
    return elemento.innerHTML;
}

async function carregarTurmas() {
    const resultado = await requisicao("/api/Turmas");

    turmas = resultado.filter(t => t.ativo !== false);

    const select = document.getElementById("turmaId");

    select.innerHTML = '<option value="">Selecione uma turma</option>';

    turmas.forEach(turma => {
        select.innerHTML += `
            <option value="${turma.id}">
                ${escaparHTML(turma.nome)}
            </option>
        `;
    });
}

function nomeTurma(id) {
    const turma = turmas.find(t => t.id === id);
    return turma ? turma.nome : "Não encontrada";
}

function normalizarDia(dia) {
    return (dia || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
}

function indiceDia(dia) {
    return diasSemana.findIndex(
        item => normalizarDia(item) === normalizarDia(dia)
    );
}

function formatarHora(hora) {
    return (hora || "").substring(0, 5);
}

function minutosDaHora(hora) {
    const partes = formatarHora(hora).split(":");
    return Number(partes[0]) * 60 + Number(partes[1]);
}

function dataInicioSemana(data) {
    const inicio = new Date(data);
    const dia = inicio.getDay();

    inicio.setDate(inicio.getDate() - (dia === 0 ? 6 : dia - 1));
    inicio.setHours(0, 0, 0, 0);

    return inicio;
}

function formatarData(data) {
    return data.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit"
    });
}

function atualizarPeriodo() {
    const inicio = dataInicioSemana(semanaAtual);
    const fim = new Date(inicio);

    fim.setDate(fim.getDate() + 6);

    document.getElementById("periodoSemana").textContent =
        `${formatarData(inicio)} até ${formatarData(fim)}`;
}

function mudarSemana(valor) {
    semanaAtual.setDate(semanaAtual.getDate() + valor * 7);
    renderizarAgenda();
}

function irParaHoje() {
    semanaAtual = new Date();
    renderizarAgenda();
}

function abrirFormulario() {
    document.getElementById("areaFormulario").hidden = false;

    document.getElementById("areaFormulario").scrollIntoView({
        behavior: "smooth"
    });
}

function fecharFormulario() {
    document.getElementById("areaFormulario").hidden = true;
}

function criarCabecalhoDias() {
    const cabecalho = document.getElementById("cabecalhoDias");
    const inicio = dataInicioSemana(semanaAtual);

    cabecalho.innerHTML = "";

    for (let i = 0; i < 7; i++) {
        const data = new Date(inicio);
        data.setDate(inicio.getDate() + i);

        const coluna = document.createElement("div");
        coluna.className = "agenda-dia-cabecalho";

        const hoje = new Date();

        if (
            data.getDate() === hoje.getDate() &&
            data.getMonth() === hoje.getMonth() &&
            data.getFullYear() === hoje.getFullYear()
        ) {
            coluna.classList.add("dia-atual");
        }

        coluna.innerHTML = `
            <span>${nomesDias[i]}</span>
            <strong>${data.getDate()}</strong>
        `;

        cabecalho.appendChild(coluna);
    }
}

function criarGradeHoras() {
    const colunaHoras = document.getElementById("colunaHoras");
    const gradeDias = document.getElementById("gradeDias");

    colunaHoras.innerHTML = "";
    gradeDias.innerHTML = "";

    for (let hora = 6; hora <= 22; hora++) {
        const marcador = document.createElement("div");
        marcador.className = "agenda-marcador-hora";
        marcador.textContent = String(hora).padStart(2, "0") + ":00";

        colunaHoras.appendChild(marcador);
    }

    for (let dia = 0; dia < 7; dia++) {
        const coluna = document.createElement("div");
        coluna.className = "agenda-coluna-dia";

        for (let hora = 6; hora <= 22; hora++) {
            const linha = document.createElement("div");
            linha.className = "agenda-linha-hora";
            coluna.appendChild(linha);
        }

        gradeDias.appendChild(coluna);
    }
}

function desenharHorarios() {
    const colunas = document.querySelectorAll(".agenda-coluna-dia");

    horarios.forEach(horario => {
        const dia = indiceDia(horario.diaSemana);

        if (dia < 0 || dia > 6) return;

        const coluna = colunas[dia];

        const inicio = minutosDaHora(horario.horaInicio);
        const fim = minutosDaHora(horario.horaFim);

        const inicioAgenda = 6 * 60;
        const fimAgenda = 22 * 60;

        if (fim <= inicioAgenda || inicio >= fimAgenda || fim <= inicio) {
            return;
        }

        const inicioVisivel = Math.max(inicio, inicioAgenda);
        const fimVisivel = Math.min(fim, fimAgenda);

        const bloco = document.createElement("div");
        bloco.className = "agenda-evento";

        bloco.style.top =
            ((inicioVisivel - inicioAgenda) / 60) * 64 + "px";

        bloco.style.height = Math.max(
            ((fimVisivel - inicioVisivel) / 60) * 64,
            35
        ) + "px";

        bloco.innerHTML = `
            <strong>${escaparHTML(nomeTurma(horario.turmaId))}</strong>
            <span>
                ${formatarHora(horario.horaInicio)}
                - ${formatarHora(horario.horaFim)}
            </span>
            <div class="agenda-evento-acoes">
                <button onclick="editarHorario(${horario.id})"
                    title="Editar horário">✎</button>
                <button onclick="excluirHorario(${horario.id})"
                    title="Excluir horário">×</button>
            </div>
        `;

        coluna.appendChild(bloco);
    });
}

function renderizarAgenda() {
    atualizarPeriodo();
    criarCabecalhoDias();
    criarGradeHoras();
    desenharHorarios();
}

function renderizarTabela() {
    tabela.innerHTML = "";

    horarios.forEach(horario => {
        const linha = document.createElement("tr");

        linha.innerHTML = `
            <td>${horario.id}</td>
            <td>${escaparHTML(nomeTurma(horario.turmaId))}</td>
            <td>${escaparHTML(horario.diaSemana)}</td>
            <td>${formatarHora(horario.horaInicio)}</td>
            <td>${formatarHora(horario.horaFim)}</td>
            <td>
                <button class="btn-editar"
                    onclick="editarHorario(${horario.id})">
                    Editar
                </button>
                <button class="btn-desativar"
                    onclick="excluirHorario(${horario.id})">
                    Excluir
                </button>
            </td>
        `;

        tabela.appendChild(linha);
    });
}

async function carregarHorarios() {
    try {
        horarios = await requisicao("/api/TurmaHorarios");

        renderizarAgenda();
        renderizarTabela();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const horaInicio = document.getElementById("horaInicio").value;
    const horaFim = document.getElementById("horaFim").value;

    const horario = {
        turmaId: Number(document.getElementById("turmaId").value),
        diaSemana: document.getElementById("diaSemana").value,
        horaInicio: horaInicio + ":00",
        horaFim: horaFim + ":00"
    };

    if (!horario.turmaId || !horario.diaSemana || !horaInicio || !horaFim) {
        mensagem.textContent = "Preencha todos os campos.";
        mensagem.className = "erro";
        return;
    }

    if (horaFim <= horaInicio) {
        mensagem.textContent =
            "O horário de término precisa ser depois do início.";
        mensagem.className = "erro";
        return;
    }

    const url = horarioEditando === null
        ? "/api/TurmaHorarios"
        : "/api/TurmaHorarios/" + horarioEditando;

    const metodo = horarioEditando === null ? "POST" : "PUT";

    try {
        await requisicao(url, {
            method: metodo,
            body: JSON.stringify(horario)
        });

        mensagem.textContent = horarioEditando === null
            ? "Horário cadastrado com sucesso!"
            : "Horário atualizado com sucesso!";

        mensagem.className = "sucesso";

        cancelarEdicao();
        fecharFormulario();

        await carregarHorarios();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
});

async function editarHorario(id) {
    try {
        const horario = await requisicao("/api/TurmaHorarios/" + id);

        document.getElementById("turmaId").value = horario.turmaId;
        document.getElementById("diaSemana").value = horario.diaSemana;
        document.getElementById("horaInicio").value =
            formatarHora(horario.horaInicio);
        document.getElementById("horaFim").value =
            formatarHora(horario.horaFim);

        horarioEditando = id;

        document.getElementById("tituloFormulario").textContent =
            "Editar Horário";

        document.getElementById("btnSalvar").textContent =
            "Salvar Alterações";

        document.getElementById("btnCancelar").hidden = false;

        mensagem.textContent = "";

        abrirFormulario();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

async function excluirHorario(id) {
    if (!confirm("Tem certeza que deseja excluir este horário?")) {
        return;
    }

    try {
        await requisicao("/api/TurmaHorarios/" + id, {
            method: "DELETE"
        });

        mensagem.textContent = "Horário excluído com sucesso!";
        mensagem.className = "sucesso";

        await carregarHorarios();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

function cancelarEdicao() {
    formulario.reset();
    horarioEditando = null;

    document.getElementById("tituloFormulario").textContent =
        "Cadastrar Horário";

    document.getElementById("btnSalvar").textContent =
        "Cadastrar Horário";

    document.getElementById("btnCancelar").hidden = true;
}

function voltarPainel() {
    window.location.href = "painel-admin.html";
}

function sair() {
    sessionStorage.clear();
    window.location.href = "index.html";
}

async function iniciarPagina() {
    try {
        await carregarTurmas();
        await carregarHorarios();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

iniciarPagina();
