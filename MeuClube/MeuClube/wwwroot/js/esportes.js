
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nome = sessionStorage.getItem("nome");

const formulario = document.getElementById("formEsporte");
const mensagem = document.getElementById("mensagemEsporte");
const tabela = document.getElementById("tabelaEsportes");

let esporteEditando = null;
let esporteAtivoEditando = true;

document.getElementById("nomeAdmin").textContent = nome || "Administrador";

if (!token || perfil !== "Admin") {
    window.location.href = "index.html";
}

// Evita problemas ao exibir textos na tabela
function escaparHTML(texto) {
    const elemento = document.createElement("div");
    elemento.textContent = texto || "";
    return elemento.innerHTML;
}

// Cadastrar ou atualizar esporte
formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const esporte = {
        nome: document.getElementById("nome").value,
        descricao: document.getElementById("descricao").value
    };

    if (esporteEditando !== null) {
        esporte.ativo = esporteAtivoEditando;
    }

    const url = esporteEditando === null
        ? "/api/Esportes"
        : "/api/Esportes/" + esporteEditando;

    const metodo = esporteEditando === null ? "POST" : "PUT";

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(esporte)
        });

        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(dados.mensagem || dados.message || "Erro ao salvar esporte.");
        }

        mensagem.textContent = esporteEditando === null
            ? "Esporte cadastrado com sucesso!"
            : "Esporte atualizado com sucesso!";

        mensagem.className = "sucesso";

        cancelarEdicao();
        carregarEsportes();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
});

// Carregar esportes cadastrados
async function carregarEsportes() {
    try {
        const resposta = await fetch("/api/Esportes", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os esportes.");
        }

        const esportes = await resposta.json();

        tabela.innerHTML = "";

        esportes.forEach(esporte => {
            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${esporte.id}</td>
                <td>${escaparHTML(esporte.nome)}</td>
                <td>${escaparHTML(esporte.descricao)}</td>
                <td>
                    <span class="${esporte.ativo ? "status-ativo" : "status-inativo"}">
                        ${esporte.ativo ? "Ativo" : "Inativo"}
                    </span>
                </td>
                <td>
                    <button class="btn-editar"
                        onclick="editarEsporte(${esporte.id})">
                        Editar
                    </button>

                    ${esporte.ativo ? `
                        <button class="btn-desativar"
                            onclick="desativarEsporte(${esporte.id})">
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

// Buscar esporte para edição
async function editarEsporte(id) {
    try {
        const resposta = await fetch("/api/Esportes/" + id, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível buscar o esporte.");
        }

        const esporte = await resposta.json();

        document.getElementById("nome").value = esporte.nome;
        document.getElementById("descricao").value = esporte.descricao || "";

        esporteEditando = id;
        esporteAtivoEditando = esporte.ativo;

        document.getElementById("tituloFormulario").textContent = "Editar Esporte";
        document.getElementById("btnSalvar").textContent = "Salvar Alterações";
        document.getElementById("btnCancelar").hidden = false;

        mensagem.textContent = "";

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Desativar esporte
async function desativarEsporte(id) {
    if (!confirm("Tem certeza que deseja desativar este esporte?")) {
        return;
    }

    try {
        const resposta = await fetch("/api/Esportes/" + id, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível desativar o esporte.");
        }

        mensagem.textContent = "Esporte desativado com sucesso!";
        mensagem.className = "sucesso";

        carregarEsportes();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Cancelar edição
function cancelarEdicao() {
    formulario.reset();

    esporteEditando = null;
    esporteAtivoEditando = true;

    document.getElementById("tituloFormulario").textContent = "Cadastrar Esporte";
    document.getElementById("btnSalvar").textContent = "Cadastrar Esporte";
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

// Carregar a lista ao abrir a página
carregarEsportes();
