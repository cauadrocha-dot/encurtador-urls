
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nomeUsuario = sessionStorage.getItem("nome");

const formulario = document.getElementById("formPedido");
const mensagem = document.getElementById("mensagemPedido");
const tabela = document.getElementById("tabelaPedidos");

let instrutorId = null;

document.getElementById("nomeUsuario").textContent =
    nomeUsuario || "Usuário";

document.getElementById("tipoUsuario").textContent =
    perfil === "Admin" ? "Administrador" : "Instrutor";

if (!token || !["Admin", "Instrutor"].includes(perfil)) {
    window.location.href = "index.html";
}

if (perfil === "Instrutor") {
    document.getElementById("menuAdmin").hidden = true;
    document.getElementById("menuInstrutor").hidden = false;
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

    return new Date(data).toLocaleDateString("pt-BR");
}

// Retorna os itens do pedido, mesmo que a API use nomes diferentes
function obterItens(pedido) {
    return pedido.itens || pedido.pedidoItens || [];
}

// Adiciona um item ao formulário
function adicionarItem() {
    const lista = document.getElementById("listaItens");

    const item = document.createElement("div");
    item.className = "item-pedido";

    item.innerHTML = `
        <hr>

        <label>Descrição do item:</label>
        <input type="text" class="descricaoItem" required
            placeholder="Ex: Bolas de vôlei">

        <label>Quantidade:</label>
        <input type="number" class="quantidadeItem"
            min="1" required>

        <label>Observações do item:</label>
        <input type="text" class="observacoesItem"
            placeholder="Detalhes adicionais">

        <button type="button" class="btn-desativar">
            Remover item
        </button>
    `;

    item.querySelector("button").addEventListener("click", function () {
        item.remove();
    });

    lista.appendChild(item);
}

// Carrega os instrutores para o administrador
async function carregarInstrutores() {
    const instrutores = await requisicao("/api/Instrutores");

    const select = document.getElementById("instrutorId");

    select.innerHTML =
        '<option value="">Selecione um instrutor</option>';

    instrutores
        .filter(i => i.ativo !== false)
        .forEach(instrutor => {
            select.innerHTML += `
                <option value="${instrutor.id}">
                    ${escaparHTML(instrutor.nome)}
                </option>
            `;
        });
}

// Obtém o ID do instrutor conectado
async function carregarDadosInstrutor() {
    const dados = await requisicao("/api/AreaInstrutor/meus-dados");
    instrutorId = dados.id;
}

// Atualiza os indicadores
function atualizarIndicadores(pedidos) {
    document.getElementById("totalPedidos").textContent =
        pedidos.length;

    document.getElementById("pedidosPendentes").textContent =
        pedidos.filter(p => p.status === "Pendente").length;

    document.getElementById("pedidosAndamento").textContent =
        pedidos.filter(p => p.status === "Em andamento").length;

    document.getElementById("pedidosAtendidos").textContent =
        pedidos.filter(p => p.status === "Atendido").length;
}

// Carrega os pedidos
async function carregarPedidos() {
    try {
        const pedidos = await requisicao("/api/Pedidos");

        tabela.innerHTML = "";

        pedidos.forEach(pedido => {
            const itensPedido = obterItens(pedido);

            const itens = itensPedido.map(item => `
                <div>
                    ${escaparHTML(item.descricaoItem)}
                    (Quantidade: ${item.quantidade})
                </div>
            `).join("");

            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${pedido.id}</td>
                <td>${escaparHTML(pedido.nomeInstrutor)}</td>
                <td>${formatarData(pedido.dataSolicitacao)}</td>
                <td>${itens || "-"}</td>
                <td>${escaparHTML(pedido.observacoes)}</td>
                <td>${escaparHTML(pedido.status)}</td>
                <td>
                    <button class="btn-editar"
                        onclick="verPedido(${pedido.id})">
                        Detalhes
                    </button>

                    ${perfil === "Admin" &&
                    pedido.status !== "Cancelado" &&
                    pedido.status !== "Atendido" ? `
                        <button class="btn-desativar"
                            onclick="cancelarPedido(${pedido.id})">
                            Cancelar
                        </button>
                    ` : ""}
                </td>
            `;

            tabela.appendChild(linha);
        });

        atualizarIndicadores(pedidos);

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Envia um novo pedido
formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const itens = [];

    document.querySelectorAll(".item-pedido").forEach(item => {
        itens.push({
            descricaoItem: item.querySelector(".descricaoItem").value,
            quantidade: Number(item.querySelector(".quantidadeItem").value),
            observacoes: item.querySelector(".observacoesItem").value
        });
    });

    if (itens.length === 0) {
        mensagem.textContent = "Adicione pelo menos um item ao pedido.";
        mensagem.className = "erro";
        return;
    }

    const idInstrutor = perfil === "Admin"
        ? Number(document.getElementById("instrutorId").value)
        : instrutorId;

    if (!idInstrutor) {
        mensagem.textContent = "Selecione um instrutor.";
        mensagem.className = "erro";
        return;
    }

    const pedido = {
        instrutorId: idInstrutor,
        observacoes: document.getElementById("observacoesPedido").value,
        itens: itens
    };

    try {
        await requisicao("/api/Pedidos", {
            method: "POST",
            body: JSON.stringify(pedido)
        });

        mensagem.textContent = "Pedido enviado com sucesso!";
        mensagem.className = "sucesso";

        formulario.reset();
        document.getElementById("listaItens").innerHTML = "";

        adicionarItem();

        await carregarPedidos();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
});

// Exibe os detalhes de um pedido
async function verPedido(id) {
    try {
        const pedido = await requisicao("/api/Pedidos/" + id);

        const itensPedido = obterItens(pedido);

        let detalhes = "Pedido #" + pedido.id + "\n";
        detalhes += "Instrutor: " + pedido.nomeInstrutor + "\n";
        detalhes += "Status: " + pedido.status + "\n\n";
        detalhes += "Itens solicitados:\n";

        itensPedido.forEach(item => {
            detalhes +=
                "- " + item.descricaoItem +
                " | Quantidade: " + item.quantidade + "\n";
        });

        alert(detalhes);

        if (perfil === "Admin") {
            const novoStatus = prompt(
                "Informe o novo status:\n" +
                "Pendente\nEm andamento\nAtendido\nCancelado",
                pedido.status
            );

            if (novoStatus === null) return;

            const statusPermitidos = [
                "Pendente",
                "Em andamento",
                "Atendido",
                "Cancelado"
            ];

            if (!statusPermitidos.includes(novoStatus)) {
                alert("Status inválido.");
                return;
            }

            await requisicao("/api/Pedidos/" + id, {
                method: "PUT",
                body: JSON.stringify({
                    status: novoStatus,
                    observacoes: pedido.observacoes || ""
                })
            });

            mensagem.textContent = "Status atualizado com sucesso!";
            mensagem.className = "sucesso";

            await carregarPedidos();
        }

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Cancela um pedido
async function cancelarPedido(id) {
    if (!confirm("Deseja cancelar este pedido?")) return;

    try {
        await requisicao("/api/Pedidos/" + id, {
            method: "DELETE"
        });

        mensagem.textContent = "Pedido cancelado com sucesso!";
        mensagem.className = "sucesso";

        await carregarPedidos();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Sai do sistema
function sair() {
    sessionStorage.clear();
    window.location.href = "index.html";
}

// Inicializa a página
async function iniciarPagina() {
    try {
        if (perfil === "Admin") {
            document.getElementById("selecaoInstrutor").hidden = false;
            await carregarInstrutores();
        } else {
            await carregarDadosInstrutor();
        }

        adicionarItem();
        await carregarPedidos();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

iniciarPagina();
