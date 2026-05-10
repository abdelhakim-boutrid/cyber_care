// ===== AUTH.JS - Gestion connexion & inscription =====

const USERS_KEY = 'cybercare_users';
const SESSION_KEY = 'cybercare_session';

// Données démo
const DEFAULT_USERS = [
  {
    id: 1,
    prenom: 'Sophie',
    nom: 'Martin',
    email: 'demo@cybercare.fr',
    password: 'Demo1234!',
    role: 'infirmier',
    service: 'Urgences',
    hopital: 'CHU Paris',
    avatar: 'SM',
    dateInscription: '2025-01-15',
    progression: { phishing: 75, mdp: 100, rgpd: 40, incident: 20 },
    quizScores: [{ module: 'Phishing', score: 80, date: '2025-04-10' }],
    certifications: ['phishing_basic'],
  }
];

// Init localStorage
function initStorage() {
  if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
  }
}

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession() {
  return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
}

function saveSession(user) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

// Vérifie si connecté, sinon redirige
function requireAuth() {
  const session = getSession();
  if (!session) {
    window.location.href = 'index.html';
    return null;
  }
  return session;
}

// Vérifie si déjà connecté sur la page login
function redirectIfLoggedIn() {
  const session = getSession();
  if (session) {
    window.location.href = 'dashboard.html';
  }
}

// ===== TABS =====
function initTabs() {
  const tabs = document.querySelectorAll('.auth-tab');
  const panels = document.querySelectorAll('.auth-panel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab).classList.add('active');
      clearAlerts();
    });
  });
}

// ===== ALERTS =====
function showAlert(id, message, type = 'error') {
  const el = document.getElementById(id);
  if (!el) return;
  el.className = `alert alert-${type} show`;
  el.innerHTML = `<span>${type === 'error' ? '⚠️' : '✅'}</span> ${message}`;
}

function clearAlerts() {
  document.querySelectorAll('.alert').forEach(a => a.classList.remove('show'));
}

// ===== VALIDATION =====
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(pwd) {
  return pwd.length >= 8 && /[A-Z]/.test(pwd) && /[0-9]/.test(pwd);
}

function getPasswordStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  if (score <= 2) return { level: 1, label: 'Faible', cls: 'weak' };
  if (score <= 3) return { level: 2, label: 'Moyen', cls: 'medium' };
  return { level: 3, label: 'Fort', cls: 'strong' };
}

function updatePasswordStrength(inputId, barsId, labelId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.addEventListener('input', () => {
    const pwd = input.value;
    const strength = getPasswordStrength(pwd);
    const bars = document.querySelectorAll(`#${barsId} .strength-bar`);
    bars.forEach((bar, i) => {
      bar.className = 'strength-bar';
      if (i < strength.level) bar.classList.add(`filled-${strength.cls}`);
    });
    const label = document.getElementById(labelId);
    if (label) label.textContent = pwd ? `Force : ${strength.label}` : '';
  });
}

// ===== LOGIN =====
function handleLogin(e) {
  e.preventDefault();
  clearAlerts();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-btn');

  if (!email || !password) {
    showAlert('login-alert', 'Veuillez remplir tous les champs.');
    return;
  }

  if (!validateEmail(email)) {
    showAlert('login-alert', 'Adresse e-mail invalide.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Connexion en cours...';

  setTimeout(() => {
    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      showAlert('login-alert', 'Email ou mot de passe incorrect.');
      btn.disabled = false;
      btn.textContent = 'Se connecter';
      return;
    }

    saveSession(user);
    window.location.href = 'dashboard.html';
  }, 600);
}

// ===== REGISTER =====
function handleRegister(e) {
  e.preventDefault();
  clearAlerts();

  const prenom   = document.getElementById('reg-prenom').value.trim();
  const nom      = document.getElementById('reg-nom').value.trim();
  const email    = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm  = document.getElementById('reg-confirm').value;
  const hopital  = document.getElementById('reg-hopital').value.trim();
  const service  = document.getElementById('reg-service').value.trim();
  const roleEl   = document.querySelector('input[name="role"]:checked');
  const btn      = document.getElementById('register-btn');

  if (!prenom || !nom || !email || !password || !confirm || !hopital || !service || !roleEl) {
    showAlert('register-alert', 'Veuillez remplir tous les champs.');
    return;
  }
  if (!validateEmail(email)) {
    showAlert('register-alert', 'Adresse e-mail invalide.');
    return;
  }
  if (!validatePassword(password)) {
    showAlert('register-alert', 'Le mot de passe doit contenir au moins 8 caractères, une majuscule et un chiffre.');
    return;
  }
  if (password !== confirm) {
    showAlert('register-alert', 'Les mots de passe ne correspondent pas.');
    return;
  }

  const users = getUsers();
  if (users.find(u => u.email === email)) {
    showAlert('register-alert', 'Cette adresse e-mail est déjà utilisée.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Création en cours...';

  setTimeout(() => {
    const initials = `${prenom[0]}${nom[0]}`.toUpperCase();
    const newUser = {
      id: Date.now(),
      prenom, nom, email, password,
      role: roleEl.value,
      service, hopital,
      avatar: initials,
      dateInscription: new Date().toISOString().split('T')[0],
      progression: { phishing: 0, mdp: 0, rgpd: 0, incident: 0 },
      quizScores: [],
      certifications: [],
    };

    users.push(newUser);
    saveUsers(users);
    saveSession(newUser);
    window.location.href = 'dashboard.html';
  }, 700);
}

// ===== LOGOUT =====
function logout() {
  clearSession();
  window.location.href = 'index.html';
}

// ===== INIT PAGE AUTH =====
document.addEventListener('DOMContentLoaded', () => {
  initStorage();
  redirectIfLoggedIn();
  initTabs();
  updatePasswordStrength('reg-password', 'strength-bars', 'strength-label');

  const loginForm = document.getElementById('login-form');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  const registerForm = document.getElementById('register-form');
  if (registerForm) registerForm.addEventListener('submit', handleRegister);

  // Toggle password visibility
  document.querySelectorAll('.toggle-pwd').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      input.type = input.type === 'password' ? 'text' : 'password';
      btn.textContent = input.type === 'password' ? '👁️' : '🙈';
    });
  });
});
