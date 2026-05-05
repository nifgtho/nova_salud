import { api } from './api.js';

const form = document.querySelector('#loginForm');
const demoFill = document.querySelector('#demoFill');
const toast = document.querySelector('#toast');

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

if (localStorage.getItem('botica_user')) {
  window.location.href = '/dashboard';
}

demoFill?.addEventListener('click', () => {
  document.querySelector('#username').value = 'admin';
  document.querySelector('#password').value = 'admin123';
});

form?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const username = document.querySelector('#username').value.trim();
  const password = document.querySelector('#password').value.trim();
  const submitBtn = form.querySelector('button[type="submit"]');

  try {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Ingresando...';

    const data = await api.login({ username, password });
    localStorage.setItem('botica_user', JSON.stringify(data.user));
    showToast('Acceso correcto. Redirigiendo...');
    setTimeout(() => {
      window.location.href = '/dashboard';
    }, 800);
  } catch (error) {
    showToast(error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Iniciar sesión';
  }
});
