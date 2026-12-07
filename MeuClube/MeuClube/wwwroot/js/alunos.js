
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nomeAdmin = sessionStorage.getItem("nome");

const formulario = document.getElementById("formAluno");
const mensagem = document.getElementById("mensagemAluno");
const tabela = document.getElementById("tabelaAlunos");

let alunoEditando = null;
let alunoAtivoEditando = true;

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

// Cadastrar ou atualizar aluno
formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const aluno = {
        nome: document.getElementById("nome").value,
        cpf: document.getElementById("cpf").value,
        telefone: document.getElementById("telefone").value,
        email: document.getElementById("email").value,
        dataNascimento: document.getElementById("dataNascimento").value,
        endereco: document.getElementById("endereco").value
    };

    if (alunoEditando === null) {
        aluno.senha = document.getElementById("senha").value;

        if (!aluno.senha) {
            mensagem.textContent = "Informe uma senha para o aluno.";
            mensagem.className = "erro";
            return;
        }
    } else {
        aluno.ativo = alunoAtivoEditando;
    }

    const url = alunoEditando === null
        ? "/api/Alunos"
        : "/api/Alunos/" + alunoEditando;

    const metodo = alunoEditando === null ? "POST" : "PUT";

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(aluno)
        });

        const dados = await resposta.json().catch(() => ({}));

        if (!resposta.ok) {
            throw new Error(
                dados.mensagem ||
                dados.message ||
                "Erro ao salvar aluno."
            );
        }

        mensagem.textContent = alunoEditando === null
            ? "Aluno cadastrado com sucesso!"
            : "Aluno atualizado com sucesso!";

        mensagem.className = "sucesso";

        cancelarEdicao();
        carregarAlunos();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
});

// Listar alunos
async function carregarAlunos() {
    try {
        const resposta = await fetch("/api/Alunos", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os alunos.");
        }

        const alunos = await resposta.json();

        tabela.innerHTML = "";

        alunos.forEach(aluno => {
            const linha = document.createElement("tr");

            const dataNascimento = aluno.dataNascimento
                ? new Date(aluno.dataNascimento.slice(0, 10) + "T00:00:00").toLocaleDateString("pt-BR")
                : "";

            linha.innerHTML = `
                <td>${aluno.id}</td>
                <td>${escaparHTML(aluno.nome)}</td>
                <td>${escaparHTML(aluno.cpf)}</td>
                <td>${escaparHTML(aluno.telefone)}</td>
                <td>${escaparHTML(aluno.email)}</td>
                <td>${dataNascimento}</td>
                <td>${escaparHTML(aluno.endereco)}</td>
                <td>
                    <span class="${aluno.ativo ? "status-ativo" : "status-inativo"}">
                        ${aluno.ativo ? "Ativo" : "Inativo"}
                    </span>
                </td>
                <td>
                    <button class="btn-editar"
                        onclick="editarAluno(${aluno.id})">
                        Editar
                    </button>

                    ${aluno.ativo ? `
                        <button class="btn-desativar"
                            onclick="desativarAluno(${aluno.id})">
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

// Buscar aluno para edição
async function editarAluno(id) {
    try {
        const resposta = await fetch("/api/Alunos/" + id, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível buscar o aluno.");
        }

        const aluno = await resposta.json();

        document.getElementById("nome").value = aluno.nome;
        document.getElementById("cpf").value = aluno.cpf;
        document.getElementById("telefone").value = aluno.telefone;
        document.getElementById("email").value = aluno.email;
        document.getElementById("dataNascimento").value =
            aluno.dataNascimento ? aluno.dataNascimento.slice(0, 10) : "";
        document.getElementById("endereco").value = aluno.endereco || "";
        document.getElementById("senha").value = "";

        alunoEditando = id;
        alunoAtivoEditando = aluno.ativo;

        document.getElementById("tituloFormulario").textContent = "Editar Aluno";
        document.getElementById("btnSalvar").textContent = "Salvar Alterações";
        document.getElementById("btnCancelar").hidden = false;

        mensagem.textContent = "";

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Desativar aluno
async function desativarAluno(id) {
    if (!confirm("Tem certeza que deseja desativar este aluno?")) {
        return;
    }

    try {
        const resposta = await fetch("/api/Alunos/" + id, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível desativar o aluno.");
        }

        mensagem.textContent = "Aluno desativado com sucesso!";
        mensagem.className = "sucesso";

        carregarAlunos();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// Cancelar edição
function cancelarEdicao() {
    formulario.reset();

    alunoEditando = null;
    alunoAtivoEditando = true;

    document.getElementById("tituloFormulario").textContent = "Cadastrar Aluno";
    document.getElementById("btnSalvar").textContent = "Cadastrar Aluno";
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

// Carregar alunos ao abrir a página
carregarAlunos();
