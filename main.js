// Estado da aplicação
let contacts = [
    { id: 1, name: 'João Silva', phone: '(11) 99999-9999' },
    { id: 2, name: 'Maria Santos', phone: '(11) 88888-8888' },
    { id: 3, name: 'Pedro Costa', phone: '(11) 77777-7777' }
];

let filteredContacts = [...contacts];

// Elementos DOM
const searchInput = document.getElementById('searchInput');
const contactForm = document.getElementById('contactForm');
const nameInput = document.getElementById('nameInput');
const phoneInput = document.getElementById('phoneInput');
const contactsList = document.getElementById('contactsList');
const emptyState = document.getElementById('emptyState');
const contactCount = document.getElementById('contactCount');

// Funções utilitárias
function generateId() {
    return Date.now();
}

function showMessage(message, type = 'success') {
    // Remove mensagens existentes
    const existingMessage = document.querySelector('.success-message, .error-message');
    if (existingMessage) {
        existingMessage.remove();
    }

    // Cria nova mensagem
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'success' ? 'success-message' : 'error-message';
    messageDiv.textContent = message;
    
    // Insere antes do formulário
    const addSection = document.querySelector('.add-section');
    addSection.parentNode.insertBefore(messageDiv, addSection);

    // Remove após 3 segundos
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

function updateContactCount() {
    contactCount.textContent = filteredContacts.length;
}

function toggleEmptyState() {
    if (filteredContacts.length === 0) {
        emptyState.classList.add('show');
        contactsList.style.display = 'none';
    } else {
        emptyState.classList.remove('show');
        contactsList.style.display = 'grid';
    }
}

// Função para renderizar contatos
function renderContacts() {
    contactsList.innerHTML = '';
    
    filteredContacts.forEach(contact => {
        const contactCard = document.createElement('div');
        contactCard.className = 'contact-card';
        contactCard.innerHTML = `
            <div class="contact-header">
                <h4 class="contact-name">${contact.name}</h4>
            </div>
            <p class="contact-phone">📞 ${contact.phone}</p>
            <div class="contact-actions">
                <button class="btn-call" onclick="callContact('${contact.phone}')">
                    📞 Ligar
                </button>
                <button class="btn-delete" onclick="deleteContact(${contact.id})">
                    🗑️ Excluir
                </button>
            </div>
        `;
        contactsList.appendChild(contactCard);
    });
    
    updateContactCount();
    toggleEmptyState();
}

// Função para adicionar contato
function addContact(name, phone) {
    // Validação básica
    if (!name.trim() || !phone.trim()) {
        showMessage('Por favor, preencha todos os campos!', 'error');
        return;
    }

    // Verifica se já existe contato com mesmo telefone
    const existingContact = contacts.find(contact => contact.phone === phone);
    if (existingContact) {
        showMessage('Já existe um contato com este telefone!', 'error');
        return;
    }

    const newContact = {
        id: generateId(),
        name: name.trim(),
        phone: phone.trim()
    };

    contacts.push(newContact);
    filterContacts(searchInput.value);
    showMessage('Contato adicionado com sucesso!');
    
    // Limpa o formulário
    nameInput.value = '';
    phoneInput.value = '';
}

// Função para deletar contato
function deleteContact(id) {
    if (confirm('Tem certeza que deseja excluir este contato?')) {
        contacts = contacts.filter(contact => contact.id !== id);
        filterContacts(searchInput.value);
        showMessage('Contato removido com sucesso!');
    }
}

// Função para ligar para contato
function callContact(phone) {
    showMessage(`Ligando para ${phone}...`);
    // Em um app real, aqui você poderia integrar com APIs de telefonia
}

// Função para filtrar contatos
function filterContacts(searchTerm) {
    const term = searchTerm.toLowerCase();
    filteredContacts = contacts.filter(contact => 
        contact.name.toLowerCase().includes(term) || 
        contact.phone.includes(term)
    );
    renderContacts();
}

// Event listeners
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addContact(nameInput.value, phoneInput.value);
});

searchInput.addEventListener('input', (e) => {
    filterContacts(e.target.value);
});

// Máscaras de entrada
phoneInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    
    if (value.length <= 11) {
        if (value.length <= 2) {
            value = value.replace(/(\d{0,2})/, '($1');
        } else if (value.length <= 7) {
            value = value.replace(/(\d{2})(\d{0,5})/, '($1) $2');
        } else {
            value = value.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
        }
    }
    
    e.target.value = value;
});

// Formatação automática do nome (primeira letra maiúscula)
nameInput.addEventListener('input', (e) => {
    const words = e.target.value.split(' ');
    const formattedWords = words.map(word => {
        if (word.length > 0) {
            return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        }
        return word;
    });
    e.target.value = formattedWords.join(' ');
});

// Atalhos de teclado
document.addEventListener('keydown', (e) => {
    // Ctrl + F para focar na busca
    if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        searchInput.focus();
    }
    
    // Escape para limpar busca
    if (e.key === 'Escape') {
        searchInput.value = '';
        filterContacts('');
        searchInput.blur();
    }
});

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    renderContacts();
    nameInput.focus();
});

// Salvar no localStorage (persistência básica)
function saveToStorage() {
    localStorage.setItem('contacts', JSON.stringify(contacts));
}

function loadFromStorage() {
    const saved = localStorage.getItem('contacts');
    if (saved) {
        contacts = JSON.parse(saved);
    }
}

// Modificar funções existentes para incluir persistência
const originalAddContact = addContact;
addContact = function(name, phone) {
    originalAddContact(name, phone);
    saveToStorage();
};

const originalDeleteContact = deleteContact;
deleteContact = function(id) {
    const result = originalDeleteContact(id);
    saveToStorage();
    return result;
};

// Carregar dados na inicialização
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    renderContacts();
    nameInput.focus();
});