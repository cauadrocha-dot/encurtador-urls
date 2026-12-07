
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nomeAdmin = sessionStorage.getItem("nome");

const formulario = document.getElementById("formInstrutor");
const mensagem = document.getElementById("mensagemInstrutor");
const tabela = document.getElementById("tabelaInstrutores");

let instrutorEditando = null;
let instrutorAtivoEditando = true;

document.getElementById("nomeAdmin").textContent = nomeAdmin || "Administrador";

if (!token || perfil !== "Admin") {
    window.location.href = "index.html";
}

// Evitar que textos sejam interpretados como HTML
function escaparHTML(texto) {
    const elemento = document.createElement("div");
    elemento.textContent = texto || "";
    return elemento.innerHTML;
}

// Cadastrar ou atualizar instrutor
formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const instrutor = {
        nome: document.getElementById("nome").value,
        cpf: document.getElementById("cpf").value,
        telefone: document.getElementById("telefone").value,
        email: document.getElementById("email").value,
        especialidade: document.getElementById("especialidade").value
    };

    if (instrutorEditando === null) {
        instrutor.senha = document.getElementById("senha").value;

        if (!instrutor.senha) {
            mensagem.textContent = "Informe uma senha para o instrutor.";
            mensagem.className = "erro";
            return;
        }
    } else {
        instrutor.ativo = instrutorAtivoEditando;
    }

    const url = instrutorEditando === null
        ? "/api/Instrutores"
        : "/api/Instrutores/" + instrutorEditando;

    const metodo = instrutorEditando === null ? "POST" : "PUT";

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(instrutor)
        });

        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(
                dados.mensagem ||
                dados.message ||
                "Erro ao salvar instrutor."
            );
        }

        mensagem.textContent = instrutorEditando === null
            ? "Instrutor cadastrado com sucesso!"
            : "Instrutor atualizado com sucesso!";

        mensagem.className = "sucesso";

        cancelarEdicao();
        carregarInstrutores();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
});

// Listar instrutores
async function carregarInstrutores() {
    try {
        const resposta = await fetch("/api/Instrutores", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os instrutores.");
        }

        const instrutores = await resposta.json();

        tabela.innerHTML = "";

        instrutores.forEach(instrutor => {
            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${instrutor.id}</td>
                <td>${escaparHTML(instrutor.nome)}</td>
                <td>${escaparHTML(instrutor.cpf)}</td>
                <td>${escaparHTML(instrutor.telefone)}</td>
                <td>${escaparHTML(instrutor.email)}</td>
                <td>${escaparHTML(instrutor.especialidade)}</td>
                <td>
                    <span class="${instrutor.ativo ? "status-ativo" : "status-inativo"}">
                        ${instrutor.ativo ? "Ativo" : "Inativo"}
                    </span>
                </td>
                <td>
                    <button class="btn-editar"
                        onclick="editarInstrutor(${instrutor.id})">
                        Editar
                    </button>

                    ${instrutor.ativo ? `
                        <button class="btn-desativar"
                            onclick="desativarInstrutor(${instrutor.id})">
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

// Buscar instrutor para edição
async function editarInstrutor(id) {
    try {
        const resposta = await fetch("/api/Instrutores/" + id, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível buscar o instrutor.");
        }

        const instrutor = await resposta.json();

        document.getElementById("nome").value = instrutor.nome;
        document.getElementById("cpf").value = instrutor.cpf;
        document.getElementById("telefone").value = instrutor.telefone;
        document.getElementById("email").value = instrutor.email;
        document.getElementById("especialidade").value = instrutor.especialidade;
        document.getElementById("senha").value = "";

        document.getElementById("senha").required = false;

        instrutorEditando = id;
        instrutorAtivoEditando = instrutor.ativo;

        document.getElementById("tituloFormulario").textContent = "Editar Instrutor";
        document.getElementById("btnSalvar").textContent = "Salvar Alterações";
        document.getElementById("btnCancelar").hidden = false;

        mensagem.textContent = "";

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Desativar instrutor
async function desativarInstrutor(id) {
    if (!confirm("Tem certeza que deseja desativar este instrutor?")) {
        return;
    }

    try {
        const resposta = await fetch("/api/Instrutores/" + id, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível desativar o instrutor.");
        }

        mensagem.textContent = "Instrutor desativado com sucesso!";
        mensagem.className = "sucesso";

        carregarInstrutores();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Cancelar edição
function cancelarEdicao() {
    formulario.reset();

    instrutorEditando = null;
    instrutorAtivoEditando = true;

    document.getElementById("senha").required = false;
    document.getElementById("tituloFormulario").textContent = "Cadastrar Instrutor";
    document.getElementById("btnSalvar").textContent = "Cadastrar Instrutor";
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

// Carregar lista ao abrir a página
carregarInstrutores();
