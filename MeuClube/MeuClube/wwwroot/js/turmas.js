const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nomeAdmin = sessionStorage.getItem("nome");

const formulario = document.getElementById("formTurma");
const mensagem = document.getElementById("mensagemTurma");
const tabela = document.getElementById("tabelaTurmas");

let turmaEditando = null;
let turmaAtivaEditando = true;

let esportes = [];
let instrutores = [];

document.getElementById("nomeAdmin").textContent = nomeAdmin || "Administrador";

if (!token || perfil !== "Admin") {
    window.location.href = "index.html";
}

// Fazer requisições à API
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
        throw new Error(
            dados.mensagem ||
            dados.message ||
            "Ocorreu um erro na comunicação com o servidor."
        );
    }

    return dados;
}

// Evitar que textos sejam interpretados como HTML
function escaparHTML(texto) {
    const elemento = document.createElement("div");
    elemento.textContent = texto || "";
    return elemento.innerHTML;
}

// Carregar esportes e instrutores nos campos de seleção
async function carregarOpcoes() {
    try {
        const resultados = await Promise.all([
            requisicao("/api/Esportes"),
            requisicao("/api/Instrutores")
        ]);

        esportes = resultados[0];
        instrutores = resultados[1];

        const selectEsporte = document.getElementById("esporteId");
        const selectInstrutor = document.getElementById("instrutorId");

        selectEsporte.innerHTML = '<option value="">Selecione um esporte</option>';
        selectInstrutor.innerHTML = '<option value="">Selecione um instrutor</option>';

        esportes
            .filter(esporte => esporte.ativo !== false)
            .forEach(esporte => {
                selectEsporte.innerHTML += `
                    <option value="${esporte.id}">
                        ${escaparHTML(esporte.nome)}
                    </option>
                `;
            });

        instrutores
            .filter(instrutor => instrutor.ativo !== false)
            .forEach(instrutor => {
                selectInstrutor.innerHTML += `
                    <option value="${instrutor.id}">
                        ${escaparHTML(instrutor.nome)}
                    </option>
                `;
            });

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Cadastrar ou atualizar turma
formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const turma = {
        nome: document.getElementById("nome").value,
        esporteId: Number(document.getElementById("esporteId").value),
        instrutorId: Number(document.getElementById("instrutorId").value),
        nivel: document.getElementById("nivel").value,
        capacidadeMaxima: Number(document.getElementById("capacidadeMaxima").value)
    };

    if (turmaEditando !== null) {
        turma.ativo = turmaAtivaEditando;
    }

    const url = turmaEditando === null
        ? "/api/Turmas"
        : "/api/Turmas/" + turmaEditando;

    const metodo = turmaEditando === null ? "POST" : "PUT";

    try {
        await requisicao(url, {
            method: metodo,
            body: JSON.stringify(turma)
        });

        mensagem.textContent = turmaEditando === null
            ? "Turma cadastrada com sucesso!"
            : "Turma atualizada com sucesso!";

        mensagem.className = "sucesso";

        cancelarEdicao();
        carregarTurmas();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
});

// Listar turmas
async function carregarTurmas() {
    try {
        const turmas = await requisicao("/api/Turmas");

        tabela.innerHTML = "";

        turmas.forEach(turma => {
            const esporte = esportes.find(e => e.id === turma.esporteId);
            const instrutor = instrutores.find(i => i.id === turma.instrutorId);

            const nomeEsporte = esporte
                ? esporte.nome
                : turma.esporteNome || "Não encontrado";

            const nomeInstrutor = instrutor
                ? instrutor.nome
                : turma.instrutorNome || "Não encontrado";

            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${turma.id}</td>
                <td>${escaparHTML(turma.nome)}</td>
                <td>${escaparHTML(nomeEsporte)}</td>
                <td>${escaparHTML(nomeInstrutor)}</td>
                <td>${escaparHTML(turma.nivel)}</td>
                <td>${turma.capacidadeMaxima}</td>
                <td>
                    <span class="${turma.ativo ? "status-ativo" : "status-inativo"}">
                        ${turma.ativo ? "Ativa" : "Inativa"}
                    </span>
                </td>
                <td>
                    <button class="btn-editar"
                        onclick="editarTurma(${turma.id})">
                        Editar
                    </button>

                    ${turma.ativo ? `
                        <button class="btn-desativar"
                            onclick="desativarTurma(${turma.id})">
                            Desativar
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

// Buscar turma para edição
async function editarTurma(id) {
    try {
        const turma = await requisicao("/api/Turmas/" + id);

        document.getElementById("nome").value = turma.nome;
        document.getElementById("esporteId").value = turma.esporteId;
        document.getElementById("instrutorId").value = turma.instrutorId;
        document.getElementById("nivel").value = turma.nivel;
        document.getElementById("capacidadeMaxima").value = turma.capacidadeMaxima;

        turmaEditando = id;
        turmaAtivaEditando = turma.ativo;

        document.getElementById("tituloFormulario").textContent = "Editar Turma";
        document.getElementById("btnSalvar").textContent = "Salvar Alterações";
        document.getElementById("btnCancelar").hidden = false;

        mensagem.textContent = "";

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Desativar turma
async function desativarTurma(id) {
    if (!confirm("Tem certeza que deseja desativar esta turma?")) {
        return;
    }

    try {
        await requisicao("/api/Turmas/" + id, {
            method: "DELETE"
        });

        mensagem.textContent = "Turma desativada com sucesso!";
        mensagem.className = "sucesso";

        carregarTurmas();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Cancelar edição
function cancelarEdicao() {
    formulario.reset();

    turmaEditando = null;
    turmaAtivaEditando = true;

    document.getElementById("tituloFormulario").textContent = "Cadastrar Turma";
    document.getElementById("btnSalvar").textContent = "Cadastrar Turma";
    document.getElementById("btnCancelar").hidden = true;
}

// Voltar ao painel
function voltarPainel() {
    window.location.href = "painel-admin.html";
}

// Sair do sistema
function sair() {
    sessionStorage.clear();
    window.location.href = "index.html";
}

// Inicializar a página
async function iniciarPagina() {
    await carregarOpcoes();
    await carregarTurmas();
}

iniciarPagina();
