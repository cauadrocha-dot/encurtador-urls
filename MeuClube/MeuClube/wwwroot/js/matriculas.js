
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nomeAdmin = sessionStorage.getItem("nome");

const formulario = document.getElementById("formMatricula");
const mensagem = document.getElementById("mensagemMatricula");
const tabela = document.getElementById("tabelaMatriculas");

let matriculaEditando = null;

let alunos = [];
let turmas = [];
let planos = [];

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

function formatarData(data) {
    if (!data) return "";

    return new Date(
        data.substring(0, 10) + "T00:00:00"
    ).toLocaleDateString("pt-BR");
}

async function carregarOpcoes() {
    const resultados = await Promise.all([
        requisicao("/api/Alunos"),
        requisicao("/api/Turmas"),
        requisicao("/api/Planos")
    ]);

    alunos = resultados[0];
    turmas = resultados[1].filter(t => t.ativo !== false);
    planos = resultados[2].filter(p => p.ativo !== false);

    const selectAluno = document.getElementById("alunoId");
    const selectTurma = document.getElementById("turmaId");
    const selectPlano = document.getElementById("planoId");

    selectAluno.innerHTML =
        '<option value="">Selecione um aluno</option>';

    selectTurma.innerHTML =
        '<option value="">Selecione uma turma</option>';

    selectPlano.innerHTML =
        '<option value="">Selecione um plano</option>';

    alunos.filter(a => a.ativo !== false).forEach(aluno => {
        selectAluno.innerHTML += `
            <option value="${aluno.id}">
                ${escaparHTML(aluno.nome)}
            </option>
        `;
    });

    turmas.forEach(turma => {
        selectTurma.innerHTML += `
            <option value="${turma.id}">
                ${escaparHTML(turma.nome)}
            </option>
        `;
    });

    planos.forEach(plano => {
        selectPlano.innerHTML += `
            <option value="${plano.id}">
                ${escaparHTML(plano.nome)}
            </option>
        `;
    });
}

function buscarNome(lista, id) {
    const item = lista.find(x => x.id === id);
    return item ? item.nome : "Não encontrado";
}

async function carregarMatriculas() {
    try {
        const matriculas = await requisicao("/api/Matriculas");

        tabela.innerHTML = "";

        document.getElementById("totalMatriculas").textContent =
            matriculas.length;

        document.getElementById("matriculasAtivas").textContent =
            matriculas.filter(m => m.status === "Ativa").length;

        document.getElementById("matriculasPendentes").textContent =
            matriculas.filter(m => m.status === "Pendente").length;

        document.getElementById("matriculasEncerradas").textContent =
            matriculas.filter(m =>
                m.status === "Encerrada" || m.status === "Cancelada"
            ).length;

        matriculas.forEach(matricula => {
            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${matricula.id}</td>
                <td>${escaparHTML(matricula.aluno)}</td>
                <td>${escaparHTML(matricula.turma)}</td>
                <td>${escaparHTML(matricula.plano)}</td>
                <td>${formatarData(matricula.dataInicio)}</td>
                <td>${formatarData(matricula.dataFim)}</td>
                <td>${escaparHTML(matricula.status)}</td>
                <td>
                    <button class="btn-editar"
                        onclick="editarMatricula(${matricula.id})">
                        Editar
                    </button>

                    ${matricula.status !== "Cancelada" &&
                    matricula.status !== "Encerrada" ? `
                        <button class="btn-desativar"
                            onclick="cancelarMatricula(${matricula.id})">
                            Cancelar
                        </button>
                    ` : ""}
                </td>
            `;

            tabela.appendChild(linha);
        });

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const matricula = {
        alunoId: Number(document.getElementById("alunoId").value),
        turmaId: Number(document.getElementById("turmaId").value),
        planoId: Number(document.getElementById("planoId").value),
        dataInicio: document.getElementById("dataInicio").value,
        dataFim: document.getElementById("dataFim").value,
        status: document.getElementById("status").value
    };

    if (
        !matricula.alunoId ||
        !matricula.turmaId ||
        !matricula.planoId ||
        !matricula.dataInicio ||
        !matricula.dataFim
    ) {
        mensagem.textContent = "Preencha todos os campos.";
        mensagem.className = "erro";
        return;
    }

    if (matricula.dataFim < matricula.dataInicio) {
        mensagem.textContent =
            "A data de término não pode ser anterior à data de início.";
        mensagem.className = "erro";
        return;
    }

    const url = matriculaEditando === null
        ? "/api/Matriculas"
        : "/api/Matriculas/" + matriculaEditando;

    const metodo = matriculaEditando === null ? "POST" : "PUT";

    try {
        await requisicao(url, {
            method: metodo,
            body: JSON.stringify(matricula)
        });

        mensagem.textContent = matriculaEditando === null
            ? "Matrícula cadastrada com sucesso!"
            : "Matrícula atualizada com sucesso!";

        mensagem.className = "sucesso";

        cancelarEdicao();

        await carregarMatriculas();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
});

async function editarMatricula(id) {
    try {
        const matricula = await requisicao("/api/Matriculas/" + id);

        document.getElementById("alunoId").value =
            matricula.alunoId;

        document.getElementById("turmaId").value =
            matricula.turmaId;

        document.getElementById("planoId").value =
            matricula.planoId;

        document.getElementById("dataInicio").value =
            matricula.dataInicio.substring(0, 10);

        document.getElementById("dataFim").value =
            matricula.dataFim.substring(0, 10);

        document.getElementById("status").value =
            matricula.status;

        matriculaEditando = id;

        document.getElementById("tituloFormulario").textContent =
            "Editar Matrícula";

        document.getElementById("btnSalvar").textContent =
            "Salvar Alterações";

        document.getElementById("btnCancelar").hidden = false;

        mensagem.textContent = "";

        formulario.scrollIntoView({
            behavior: "smooth"
        });

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

async function cancelarMatricula(id) {
    if (!confirm("Tem certeza que deseja cancelar esta matrícula?")) {
        return;
    }

    try {
        await requisicao("/api/Matriculas/" + id, {
            method: "DELETE"
        });

        mensagem.textContent = "Matrícula cancelada com sucesso!";
        mensagem.className = "sucesso";

        await carregarMatriculas();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

function cancelarEdicao() {
    formulario.reset();
    matriculaEditando = null;

    document.getElementById("tituloFormulario").textContent =
        "Cadastrar Matrícula";

    document.getElementById("btnSalvar").textContent =
        "Cadastrar Matrícula";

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
        await carregarOpcoes();
        await carregarMatriculas();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

iniciarPagina();
