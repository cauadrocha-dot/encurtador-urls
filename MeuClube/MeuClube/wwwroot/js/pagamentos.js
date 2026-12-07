
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nomeAdmin = sessionStorage.getItem("nome");

const formulario = document.getElementById("formPagamento");
const mensagem = document.getElementById("mensagemPagamento");
const tabela = document.getElementById("tabelaPagamentos");

let pagamentoEditando = null;
let matriculas = [];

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
        throw new Error(
            dados.mensagem ||
            dados.message ||
            "Erro na comunicação com o servidor."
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

function formatarValor(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

async function carregarMatriculas() {
    matriculas = await requisicao("/api/Matriculas");

    const select = document.getElementById("matriculaId");

    select.innerHTML =
        '<option value="">Selecione uma matrícula</option>';

    matriculas
        .filter(m => m.status !== "Cancelada")
        .forEach(matricula => {
            select.innerHTML += `
                <option value="${matricula.id}">
                    Matrícula ${matricula.id} - ${escaparHTML(matricula.aluno || "")}
                </option>
            `;
        });
}

async function carregarPagamentos() {
    try {
        const pagamentos = await requisicao("/api/Pagamentos");

        tabela.innerHTML = "";

        pagamentos.forEach(pagamento => {
            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${pagamento.id}</td>
                <td>${pagamento.matriculaId}</td>
                <td>${formatarValor(pagamento.valor)}</td>
                <td>${formatarData(pagamento.dataVencimento)}</td>
                <td>${formatarData(pagamento.dataPagamento)}</td>
                <td>${escaparHTML(pagamento.status)}</td>
                <td>${escaparHTML(pagamento.formaPagamento)}</td>
                <td>
                    <button class="btn-editar"
                        onclick="editarPagamento(${pagamento.id})">
                        Editar
                    </button>

                    ${pagamento.status !== "Cancelado" ? `
                        <button class="btn-desativar"
                            onclick="cancelarPagamento(${pagamento.id})">
                            Cancelar
                        </button>
                    ` : ""}
                </td>
            `;

            tabela.appendChild(linha);
        });

        atualizarIndicadores(pagamentos);

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

function atualizarIndicadores(pagamentos) {
    document.getElementById("totalPagamentos").textContent =
        pagamentos.length;

    document.getElementById("pagamentosPagos").textContent =
        pagamentos.filter(p => p.status === "Pago").length;

    document.getElementById("pagamentosPendentes").textContent =
        pagamentos.filter(p => p.status === "Pendente").length;

    document.getElementById("pagamentosAtrasados").textContent =
        pagamentos.filter(p => p.status === "Atrasado").length;
}

formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const dataPagamento =
        document.getElementById("dataPagamento").value;

    const status =
        document.getElementById("status").value;

    if (status === "Pago" && !dataPagamento) {
        mensagem.textContent =
            "Informe a data do pagamento para marcar como Pago.";
        mensagem.className = "erro";
        return;
    }

    const pagamento = {
        matriculaId: Number(
            document.getElementById("matriculaId").value
        ),
        valor: Number(document.getElementById("valor").value),
        dataVencimento: document.getElementById("dataVencimento").value,
        dataPagamento: dataPagamento || null,
        status: status,
        formaPagamento: document.getElementById("formaPagamento").value,
        observacoes: document.getElementById("observacoes").value
    };

    const url = pagamentoEditando === null
        ? "/api/Pagamentos"
        : "/api/Pagamentos/" + pagamentoEditando;

    const metodo = pagamentoEditando === null ? "POST" : "PUT";

    try {
        await requisicao(url, {
            method: metodo,
            body: JSON.stringify(pagamento)
        });

        mensagem.textContent = pagamentoEditando === null
            ? "Pagamento cadastrado com sucesso!"
            : "Pagamento atualizado com sucesso!";

        mensagem.className = "sucesso";

        cancelarEdicao();
        await carregarPagamentos();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
});

async function editarPagamento(id) {
    try {
        const pagamento = await requisicao("/api/Pagamentos/" + id);

        document.getElementById("matriculaId").value =
            pagamento.matriculaId;

        document.getElementById("valor").value =
            pagamento.valor;

        document.getElementById("dataVencimento").value =
            pagamento.dataVencimento
                ? pagamento.dataVencimento.substring(0, 10)
                : "";

        document.getElementById("dataPagamento").value =
            pagamento.dataPagamento
                ? pagamento.dataPagamento.substring(0, 10)
                : "";

        document.getElementById("status").value =
            pagamento.status;

        document.getElementById("formaPagamento").value =
            pagamento.formaPagamento;

        document.getElementById("observacoes").value =
            pagamento.observacoes || "";

        pagamentoEditando = id;

        document.getElementById("tituloFormulario").textContent =
            "Editar Pagamento";

        document.getElementById("btnSalvar").textContent =
            "Salvar Alterações";

        document.getElementById("btnCancelar").hidden = false;

        mensagem.textContent = "";

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

async function cancelarPagamento(id) {
    if (!confirm("Tem certeza que deseja cancelar este pagamento?")) {
        return;
    }

    try {
        await requisicao("/api/Pagamentos/" + id, {
            method: "DELETE"
        });

        mensagem.textContent = "Pagamento cancelado com sucesso!";
        mensagem.className = "sucesso";

        await carregarPagamentos();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

function cancelarEdicao() {
    formulario.reset();
    pagamentoEditando = null;

    document.getElementById("tituloFormulario").textContent =
        "Cadastrar Pagamento";

    document.getElementById("btnSalvar").textContent =
        "Cadastrar Pagamento";

    document.getElementById("btnCancelar").hidden = true;
}

function sair() {
    sessionStorage.clear();
    window.location.href = "index.html";
}

async function iniciarPagina() {
    try {
        await carregarMatriculas();
        await carregarPagamentos();
    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

iniciarPagina();
