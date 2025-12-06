async function api(path, method = 'GET', body) {
    const res = await fetch(path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined
    });
    return res.json();
}

async function refresh() {
    const list = document.getElementById('list');
    list.innerHTML = '<li>Loading...</li>';
    const todos = await api('/api/todos');
    if (!Array.isArray(todos)) { list.innerHTML = '<li>Error</li>'; return }
    list.innerHTML = '';
    todos.forEach(t => {
        const li = document.createElement('li');
        li.className = t.done ? 'done' : '';
        li.innerHTML = `
      <input type="checkbox" data-id="${t.id}" ${t.done ? 'checked' : ''}/> 
      <span>${escapeHtml(t.text)}</span>
      <button data-del="${t.id}">Delete</button>
      `;
        list.appendChild(li);
    });
    // update count and empty state
    const countEl = document.getElementById('count');
    const emptyEl = document.getElementById('empty');
    countEl.textContent = todos.length;
    emptyEl.style.display = todos.length ? 'none' : 'block';
}

function escapeHtml(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

document.getElementById('addBtn').addEventListener('click', async () => {
    const input = document.getElementById('todoText');
    const text = input.value.trim();
    if (!text) return;
    await api('/api/todos', 'POST', { text });
    input.value = '';
    refresh();
});

document.getElementById('list').addEventListener('click', async (ev) => {
    if (ev.target.dataset.del) {
        await api(`/api/todos/${ev.target.dataset.del}`, 'DELETE');
        refresh();
    }
});

document.getElementById('list').addEventListener('change', async (ev) => {
    if (ev.target.dataset.id) {
        const id = ev.target.dataset.id;
        await api(`/api/todos/${id}`, 'PUT', { done: ev.target.checked });
        refresh();
    }
});

refresh();

// Clear all todos by fetching and deleting each one in parallel
document.getElementById('clearAll').addEventListener('click', async () => {
    const todos = await api('/api/todos');
    if (!Array.isArray(todos) || todos.length === 0) return;
    await Promise.all(todos.map(t => fetch(`/api/todos/${t.id}`, { method: 'DELETE' })));
    refresh();
});
