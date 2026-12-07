
const token = sessionStorage.getItem("token");
const perfil = sessionStorage.getItem("perfil");
const nome = sessionStorage.getItem("nome");

const formulario = document.getElementById("formPlano");
const tabela = document.getElementById("tabelaPlanos");
const mensagem = document.getElementById("mensagemPlano");

let planoEditando = null;
let planoAtivoEditando = true;

// Verificar acesso do administrador
if (!token || perfil !== "Admin") {
    window.location.href = "index.html";
}

// Mostrar nome do administrador
document.getElementById("nomeAdmin").textContent = nome;

// Evitar que textos cadastrados sejam interpretados como HTML
function escaparHTML(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, function (caractere) {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caractere];
    });
}

// CADASTRAR OU EDITAR PLANO
formulario.addEventListener("submit", async function (event) {
    event.preventDefault();

    const plano = {
        nome: document.getElementById("nome").value,
        duracaoMeses: Number(document.getElementById("duracao").value),
        preco: Number(document.getElementById("preco").value),
        descricao: document.getElementById("descricao").value
    };

    if (planoEditando !== null) {
        plano.ativo = planoAtivoEditando;
    }

    const url = planoEditando === null
        ? "/api/Planos"
        : "/api/Planos/" + planoEditando;

    const metodo = planoEditando === null ? "POST" : "PUT";

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(plano)
        });

        if (!resposta.ok) {
            const erro = await resposta.text();
            throw new Error(erro || "Não foi possível salvar o plano.");
        }

        mensagem.textContent = planoEditando === null
            ? "Plano cadastrado com sucesso!"
            : "Plano atualizado com sucesso!";

        mensagem.className = "sucesso";

        cancelarEdicao();
        carregarPlanos();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
});

// LISTAR PLANOS
async function carregarPlanos() {
    try {
        const resposta = await fetch("/api/Planos", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os planos.");
        }

        const planos = await resposta.json();

        tabela.innerHTML = "";

        if (planos.length === 0) {
            tabela.innerHTML =
                '<tr><td colspan="6">Nenhum plano cadastrado.</td></tr>';
            return;
        }

        planos.forEach(function (plano) {
            const linha = document.createElement("tr");

            linha.innerHTML = `
                <td>${escaparHTML(plano.nome)}</td>
                <td>${plano.duracaoMeses} meses</td>
                <td>${Number(plano.preco).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            })}</td>
                <td>${escaparHTML(plano.descricao)}</td>
                <td>
                    <span class="${plano.ativo ? "status-ativo" : "status-inativo"}">
                        ${plano.ativo ? "Ativo" : "Inativo"}
                    </span>
                </td>
                <td>
                    <button class="btn-editar"
                        onclick="editarPlano(${plano.id})">
                        Editar
                    </button>

                    ${plano.ativo ? `
                        <button class="btn-desativar"
                            onclick="desativarPlano(${plano.id})">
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

// EDITAR PLANO
async function editarPlano(id) {
    try {
        const resposta = await fetch("/api/Planos/" + id, {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível encontrar o plano.");
        }

        const plano = await resposta.json();

        document.getElementById("nome").value = plano.nome;
        document.getElementById("duracao").value = plano.duracaoMeses;
        document.getElementById("preco").value = plano.preco;
        document.getElementById("descricao").value = plano.descricao || "";

        planoEditando = id;
        planoAtivoEditando = plano.ativo;

        document.getElementById("tituloFormulario").textContent =
            "Editar plano";

        document.getElementById("btnSalvar").textContent =
            "Salvar alterações";

        document.getElementById("btnCancelar").hidden = false;

        mensagem.textContent = "";

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// CANCELAR EDIÇÃO
function cancelarEdicao() {
    planoAtivoEditando = true;
    planoEditando = null;

    formulario.reset();

    document.getElementById("tituloFormulario").textContent =
        "Cadastrar novo plano";

    document.getElementById("btnSalvar").textContent =
        "Cadastrar plano";

    document.getElementById("btnCancelar").hidden = true;
}

// DESATIVAR PLANO
async function desativarPlano(id) {
    if (!confirm("Deseja realmente desativar este plano?")) {
        return;
    }

    try {
        const resposta = await fetch("/api/Planos/" + id, {
            method: "DELETE",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!resposta.ok) {
            throw new Error("Não foi possível desativar o plano.");
        }

        mensagem.textContent = "Plano desativado com sucesso!";
        mensagem.className = "sucesso";

        carregarPlanos();

    } catch (erro) {
        mensagem.textContent = erro.message;
        mensagem.className = "erro";
    }
}

// VOLTAR AO PAINEL
function voltarPainel() {
    window.location.href = "painel-admin.html";
}

// SAIR DA CONTA
function sair() {
    sessionStorage.clear();
    window.location.href = "index.html";
}

// Carregar planos ao abrir a página
carregarPlanos();
