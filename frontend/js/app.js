class EnlightenmentApp {
  constructor() {
    this.currentUser = null;
    this.init();
  }

  init() {
    this.checkAuth();
    this.setupNavigation();
  }

  checkAuth() {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      this.currentUser = JSON.parse(userData);
      this.updateAuthUI();
    }
  }

  updateAuthUI() {
    const authButtons = document.getElementById('authButtons');
    if (this.currentUser && authButtons) {
      authButtons.innerHTML = `
        <span>Привет, ${this.currentUser.profile?.name || this.currentUser.email}</span>
        <button onclick="app.logout()">Выйти</button>
      `;
    }
  }

  setupNavigation() {
    // навигация через showSection
  }

  async logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUser = null;
    location.reload();
  }
}

function showSection(sectionName) {
  document.querySelectorAll('.section').forEach((section) => {
    section.classList.remove('active');
  });

  const el = document.getElementById(sectionName);
  if (el) el.classList.add('active');
}

function showAuthModal(type) {
  const modal = document.getElementById('authModal');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  if (!modal) return;

  modal.style.display = 'block';

  if (type === 'login') {
    if (loginForm) loginForm.style.display = 'block';
    if (registerForm) registerForm.style.display = 'none';
  } else {
    if (loginForm) loginForm.style.display = 'none';
    if (registerForm) registerForm.style.display = 'block';
  }
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  if (modal) modal.style.display = 'none';
}

window.addEventListener('click', (event) => {
  const modal = document.getElementById('authModal');
  if (event.target === modal) {
    closeAuthModal();
  }
});

const app = new EnlightenmentApp();
