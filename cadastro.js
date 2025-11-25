// Estado atual do tipo de conta
let currentAccountType = null;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializeAccountTypeSelector();
    initializeForm();
    addPhoneMask();
    addCPFMask();
});

// Importações do Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, setDoc, doc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Configuração do Firebase
const firebaseConfig = {
    apiKey: "AIzaSyChy3uKGdCdtg0OaWkL9V5n5Wz3vvX5hDI",
    authDomain: "toolstep-363f1.firebaseapp.com",
    databaseURL: "https://toolstep-363f1-default-rtdb.firebaseio.com",
    projectId: "toolstep-363f1",
    storageBucket: "toolstep-363f1.firebasestorage.app",
    messagingSenderId: "325176028307",
    appId: "1:325176028307:web:52339f21b7ba7bfe56b166",
    measurementId: "G-5JQ3FLLGF5"
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Seletor de tipo de conta
function initializeAccountTypeSelector() {
    const buttons = document.querySelectorAll('.account-type-btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            buttons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            currentAccountType = this.dataset.type;
            updateConditionalFields();
        });
    });
}

// Atualiza campos condicionais
function updateConditionalFields() {
    const userFields = document.getElementById('userFields');
    const doctorFields = document.getElementById('doctorFields');
    const adminFields = document.getElementById('adminFields');
    
    userFields.classList.add('hidden');
    doctorFields.classList.add('hidden');
    adminFields.classList.add('hidden');
    
    if (currentAccountType === 'comum') {
        userFields.classList.remove('hidden');
    } else if (currentAccountType === 'medico') {
        doctorFields.classList.remove('hidden');
    } else if (currentAccountType === 'admin') {
        adminFields.classList.remove('hidden');
    }
}

// Inicializa formulário
function initializeForm() {
    const form = document.getElementById('signupForm');
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        await handleSignup();
    });
}

// Função principal de cadastro
async function handleSignup() {
    hideMessages();

    if (!currentAccountType) {
        showError('Por favor, selecione o tipo de conta.');
        return;
    }

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const terms = document.getElementById('terms').checked;

    if (name.length < 3) return showError('Por favor, digite seu nome completo.');
    if (!isValidEmail(email)) return showError('Por favor, digite um e-mail válido.');
    if (phone.length < 14) return showError('Por favor, digite um telefone válido.');
    if (password.length < 8) return showError('A senha deve ter no mínimo 8 caracteres.');
    if (password !== confirmPassword) return showError('As senhas não coincidem.');
    if (!terms) return showError('Você precisa aceitar os termos de uso.');

    // Dados específicos
    const userData = collectUserData();
    if (!userData) return; // já mostra erro se faltar campo

    try {
        showLoading(true);

        // 🔹 Cria o usuário no Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 🔹 Salva dados extras no Firestore
        await setDoc(doc(db, "usuarios", user.uid), userData);

        showLoading(false);

        showAlert(
            "Conta criada!",
            "Seu cadastro foi concluído com sucesso.",
            "✅",
            [
                {
                    label: "Ir para o login",
                    action: () => window.location.href = "login.html"
                }
            ]
        );


    } catch (error) {
        showLoading(false);
        console.error("❌ Erro ao cadastrar:", error);
        if (error.code === "auth/email-already-in-use") {
            showError("Este e-mail já está em uso.");
        } else {
            showError("Erro ao criar conta: " + error.message);
        }
    }
}

// Coleta dados do usuário
function collectUserData() {
    const baseData = {
        type: currentAccountType,
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        createdAt: new Date().toISOString()
    };

    if (currentAccountType === 'comum') {
        const cpf = document.getElementById('cpf').value.trim();
        const address = document.getElementById('address').value.trim();
        if (!isValidCPF(cpf)) return showError('CPF inválido.');
        return { ...baseData, cpf, address };
    } else if (currentAccountType === 'medico') {
        const crm = document.getElementById('crm').value.trim();
        const specialty = document.getElementById('specialty').value;
        const clinic = document.getElementById('clinic').value.trim();
        return { ...baseData, crm, specialty, clinic };
    } else if (currentAccountType === 'admin') {
        const adminCode = document.getElementById('adminCode').value.trim();
        const department = document.getElementById('department').value;
        if (adminCode !== 'ADMIN2024') return showError('Código de administrador inválido.');
        return { ...baseData, department, adminCode };
    }
}

// Funções auxiliares (máscaras, validações e UI)
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function isValidCPF(cpf) {
    cpf = cpf.replace(/[^\d]/g, '');
    return cpf.length === 11;
}

function addPhoneMask() {
    const phoneInput = document.getElementById('phone');
    phoneInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            value = value.replace(/^(\d{2})(\d)/g, '($1) $2');
            value = value.replace(/(\d)(\d{4})$/, '$1-$2');
        }
        e.target.value = value;
    });
}

function addCPFMask() {
    const cpfInput = document.getElementById('cpf');
    if (cpfInput) {
        cpfInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length <= 11) {
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d)/, '$1.$2');
                value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
            }
            e.target.value = value;
        });
    }
}

function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => errorDiv.style.display = 'none', 5000);
}

function showSuccess(message) {
    const successDiv = document.getElementById('successMessage');
    successDiv.textContent = message;
    successDiv.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function hideMessages() {
    document.getElementById('errorMessage').style.display = 'none';
    document.getElementById('successMessage').style.display = 'none';
}

function showLoading(show) {
    const btn = document.querySelector('.login-btn');
    const btnText = document.getElementById('btnText');
    const spinner = document.getElementById('spinner');
    if (show) {
        btn.classList.add('loading');
        btnText.style.display = 'none';
        spinner.style.display = 'block';
    } else {
        btn.classList.remove('loading');
        btnText.style.display = 'inline';
        spinner.style.display = 'none';
    }
}

// === ALERT PERSONALIZADO ===
window.showAlert = function(title, message, icon = "⚠️", buttons = []) {
    const overlay = document.getElementById("customAlertOverlay");
    const alertIcon = document.getElementById("customAlertIcon");
    const alertTitle = document.getElementById("customAlertTitle");
    const alertMessage = document.getElementById("customAlertMessage");
    const alertButtons = document.getElementById("customAlertButtons");

    alertIcon.textContent = icon;
    alertTitle.textContent = title;
    alertMessage.textContent = message;

    alertButtons.innerHTML = "";

    buttons.forEach(btn => {
        const b = document.createElement("button");
        b.textContent = btn.label;
        b.onclick = () => {
            if (btn.action) btn.action();
            closeAlert();
        };
        alertButtons.appendChild(b);
    });

    overlay.classList.remove("hidden");
};

window.closeAlert = function() {
    document.getElementById("customAlertOverlay").classList.add("hidden");
};
