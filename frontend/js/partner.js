async function generateApiKey() {
  const token = localStorage.getItem('token');
  if (!token) {
    alert('Требуется вход');
    return;
  }

  const name = prompt('Название партнёра / площадки:');
  if (!name) return;

  try {
    const res = await fetch('/api/partners/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ name })
    });

    const data = await res.json();
    if (!res.ok) {
      alert(data.message || 'Ошибка создания API ключа');
      return;
    }

    alert(`API ключ: ${data.apiKey}`);
    loadApiKeys();
  } catch (e) {
    console.error(e);
    alert('Ошибка сети');
  }
}

async function loadApiKeys() {
  const token = localStorage.getItem('token');
  if (!token) return;

  try {
    const res = await fetch('/api/partners', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();

    const container = document.getElementById('apiKeysList');
    if (!container) return;

    container.innerHTML = '';
    (data.partners || []).forEach((p) => {
      const row = document.createElement('div');
      row.className = 'category-item';
      row.innerHTML = `
        <span>${p.name}</span>
        <small>${p.apiKey}</small>
      `;
      container.appendChild(row);
    });
  } catch (e) {
    console.error(e);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadApiKeys();
});
