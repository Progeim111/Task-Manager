const apiUrl = 'http://localhost:5000/api/tasks';
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');

// --- CREATE / ADD TASK ---
taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const due_date = document.getElementById('dueDate').value;
  const priority = document.getElementById('priority').value;

  if (!title || !due_date) return alert('Täida kõik väljad!');

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, due_date, priority, done: false })
  });

  if (response.ok) {
    taskForm.reset();
    loadTasks();
  } else {
    alert('Ülesande lisamine ebaõnnestus');
  }
});

// --- DELETE TASK ---
async function deleteTask(id) {
  if (!confirm('Kas oled kindel, et soovid kustutada?')) return;
  const response = await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
  if (response.ok) loadTasks();
  else alert('Kustutamine ebaõnnestus');
}

// --- EDIT TASK ---
async function editTask(task) {
  removeExistingModal();
  const modal = createModal(task);
  document.body.appendChild(modal);
}

// --- REMOVE EXISTING MODAL ---
function removeExistingModal() {
  const existing = document.getElementById('editModal');
  if (existing) existing.remove();
}

// --- CREATE MODAL ---
function createModal(task) {
  const modal = document.createElement('div');
  modal.id = 'editModal';
  modal.classList.add('modal');

  const modalContent = document.createElement('div');
  modalContent.classList.add('modal-content');

  const dateOnly = task.due_date.split('T')[0];

  modalContent.innerHTML = `
    <h3>Muuda ülesannet</h3>
    <label>Pealkiri:<br><input id="editTitle" value="${task.title}"></label><br><br>
    <label>Tähtaeg:<br><input id="editDueDate" type="date" value="${dateOnly}"></label><br><br>
    <label>Prioriteet:<br>
      <select id="editPriority">
        <option value="madal" ${task.priority==='madal'?'selected':''}>Madal</option>
        <option value="tavaline" ${task.priority==='tavaline'?'selected':''}>Keskmine</option>
        <option value="kõrge" ${task.priority==='kõrge'?'selected':''}>Kõrge</option>
      </select>
    </label><br><br>
    <label>Olek:<br>
      <select id="editDone">
        <option value="false" ${!task.done?'selected':''}>Pole tehtud</option>
        <option value="true" ${task.done?'selected':''}>Tehtud</option>
      </select>
    </label><br><br>
    <button id="saveEditBtn">Salvesta</button>
    <button id="cancelEditBtn">Tühista</button>
  `;

  modal.appendChild(modalContent);

  modalContent.querySelector('#cancelEditBtn').onclick = () => modal.remove();

  modalContent.querySelector('#saveEditBtn').onclick = async () => {
    const newTitle = modalContent.querySelector('#editTitle').value.trim();
    const newDueDate = modalContent.querySelector('#editDueDate').value;
    const newPriority = modalContent.querySelector('#editPriority').value;
    const newDone = modalContent.querySelector('#editDone').value === 'true';

    if (!newTitle || !newDueDate) return alert('Kõik väljad peavad olema täidetud!');

    const response = await fetch(`${apiUrl}/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle,
        due_date: newDueDate,
        priority: newPriority,
        done: newDone
      })
    });

    modal.remove();
    if (response.ok) loadTasks();
    else alert('Uuendamine ebaõnnestus');
  };

  return modal;
}

// --- LOAD TASKS ---
async function loadTasks() {
  const response = await fetch(apiUrl);
  const tasks = await response.json();
  taskList.innerHTML = '';

tasks.forEach(task => {
  const li = document.createElement('li');

  if (task.done) li.classList.add('done');

  // Lisa prioriteedi klass
  li.classList.add(`priority-${task.priority}`); // priority-madal / priority-tavaline / priority-kõrge

  li.innerHTML = `
    <div class="info">
      <div class="title">${task.title}</div>
      <div class="date">${task.due_date.split('T')[0]}</div>
      <div class="priority-text">${task.priority}</div>
    </div>
    <div class="actions">
      <button class="done-btn">${task.done ? 'Undo' : 'Done'}</button>
      <button class="edit-btn">Muuda</button>
      <button class="delete-btn">Kustuta</button>
    </div>
  `;

  li.querySelector('.done-btn').onclick = async () => {
    const dateOnly = task.due_date.split('T')[0];
    const updatedTask = {
      title: task.title,
      due_date: dateOnly,
      priority: task.priority,
      done: !task.done
    };

    const response = await fetch(`${apiUrl}/${task.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedTask)
    });

    if (response.ok) {
      li.classList.toggle('done');
      li.querySelector('.done-btn').textContent = updatedTask.done ? 'Undo' : 'Done';
      task.done = updatedTask.done;
    } else {
      const err = await response.json();
      alert('Viga: ' + err.error);
    }
  };

  li.querySelector('.edit-btn').onclick = () => editTask(task);
  li.querySelector('.delete-btn').onclick = () => deleteTask(task.id);

  taskList.appendChild(li);
});

}

// --- FILTER BUTTONS ---
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    filterTasks(filter);
  });
});

function filterTasks(filter) {
  const taskItems = document.querySelectorAll('#taskList li');
  taskItems.forEach(li => {
    const done = li.classList.contains('done');
    if (filter === 'all') li.style.display = '';
    else if (filter === 'done') li.style.display = done ? '' : 'none';
    else if (filter === 'pending') li.style.display = !done ? '' : 'none';
  });
}

// --- INITIAL LOAD ---
loadTasks();
