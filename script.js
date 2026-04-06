// ==========================================
// 1. CONFIGURAÇÕES E VARIÁVEIS GERAIS
// ==========================================
const listaClientes = document.getElementById("listaClientes");
const campoPesquisa = document.getElementById("pesquisa");
const formCliente = document.getElementById("clienteForm");
const btnAdd = document.getElementById("add");
const btnCancelar = document.getElementById("btnCancelar");

const API_URL = "https://crudcrud.com/api/8fa9e620e5414af5be89e6deff25cd22/clientes";
let clientesGeral = []; // memoria local dos clientes para evitar chamadas desnecessárias pra API

// ==========================================
// 2. FUNÇÕES DE BUSCA E RENDERIZAÇÃO (GET)
// ==========================================

// Busca os dados na API e guarda na variável global
function buscarClientes() {
    fetch(API_URL)
        .then(res => res.json())
        .then(clientes => {
            clientesGeral = clientes; 
            renderizarLista();
        })
        .catch(erro => console.error("Erro ao buscar clientes:", erro));
}

// Pega o que está na "memória" e desenha na tela com o filtro
function renderizarLista() {
    const termo = campoPesquisa.value.toLowerCase();
    listaClientes.innerHTML = "";
    
    const filtrados = clientesGeral.filter(c => 
        c.nome.toLowerCase().includes(termo) || 
        c.email.toLowerCase().includes(termo)
    );
    
    // Se não tem nenhum cliente, mostra uma mensagem
    if (filtrados.length === 0) {
        listaClientes.innerHTML = "<p style='grid-column: 1/-1; text-align: center; opacity: 0.5;'>Nenhum cliente encontrado... 🔍</p>";
        return;
    }

    filtrados.forEach(cliente => {
        const card = document.createElement("div");
        card.className = "card-cliente";
        card.innerHTML = `
            <strong>${cliente.nome}</strong>
            <small>${cliente.email}</small>
            <div class="actions">
                <button class="btn-editar" onclick="prepararEdicao('${cliente._id}', '${cliente.nome}', '${cliente.email}')">✏️</button>
                <button class="btn-excluir" onclick="removerCliente('${cliente._id}')">🗑️</button>
            </div>
        `;
        listaClientes.appendChild(card);
    });
}

// ==========================================
// 3. FUNÇÕES DE AÇÃO (POST, PUT, DELETE)
// ==========================================

// Esta função decide se vai CADASTRAR ou EDITAR
btnAdd.addEventListener("click", () => {
    const id = document.getElementById("clienteId").value;
    const nome = document.getElementById("nome").value;
    const email = document.getElementById("email").value;

    // Validação simples pra garantir nome e email preenchidos
    if (!nome || !email) return alert("Ei, preencha o nome e o e-mail! 😉");

    // Se tem ID, usamos PUT (editar). Se não tem, usamos POST (criar).
    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/${id}` : API_URL;

    fetch(url, {
        method: metodo,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email })
    })
    .then(() => {
        resetarFormulario();
        buscarClientes(); // Recarrega a lista
    })
    .catch(erro => alert("Erro ao salvar dados!"));
});

function removerCliente(id) {
    if (!confirm("Tem certeza que deseja remover este cliente?")) return;

    fetch(`${API_URL}/${id}`, { method: "DELETE" })
        .then(() => buscarClientes());
}

// ==========================================
// 4. FUNÇÕES AUXILIARES (Edição e Reset)
// ==========================================

function prepararEdicao(id, nome, email) {
    document.getElementById("clienteId").value = id;
    document.getElementById("nome").value = nome;
    document.getElementById("email").value = email;
    
    btnAdd.textContent = "Salvar Alterações";
    btnAdd.style.background = "#007bff"; 
    btnCancelar.style.display = "block";
    
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Sobe a página pro usuário ver o form
}

function resetarFormulario() {
    document.getElementById("clienteId").value = "";
    formCliente.reset();
    btnAdd.textContent = "Cadastrar Cliente";
    btnAdd.style.background = "";
    btnCancelar.style.display = "none";
}

// ==========================================
// 5. EVENTOS E DARK MODE
// ==========================================

campoPesquisa.addEventListener("input", renderizarLista);
btnCancelar.addEventListener("click", resetarFormulario);

// Lógica do Dark Mode
const botaoTema = document.getElementById('botaoTema');
if (localStorage.getItem("tema") === "dark") {
    document.body.classList.add("dark-mode");
    botaoTema.textContent = "🌙";
}

botaoTema.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const éDark = document.body.classList.contains("dark-mode");
    localStorage.setItem("tema", éDark ? "dark" : "light");
    botaoTema.textContent = éDark ? "🌙" : "☀️";
});

// Inicialização: Busca os dados assim que a página abre
buscarClientes();