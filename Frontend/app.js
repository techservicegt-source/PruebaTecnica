// app.js — Lógica completa, persistencia localStorage y validaciones


// ----- Datos iniciales (si localStorage está vacío) -----
const defaultUsers = [
  { id: 1, username: 'Carlos', is_admin: 1 },
  { id: 2, username: 'Juan', is_admin: 0 },
  { id: 3, username: 'Alberto', is_admin: 0 }
];

const defaultTasks = [
  { id: 1, title: 'Revisar reporte de ventas', status: 'pending', created_at: '2025-08-01', due_date: '2025-08-15', assigned_user_id: 2 },
  { id: 2, title: 'Implementar endpoint /api/login', status: 'completed', created_at: '2025-08-20', due_date: '2025-08-25', assigned_user_id: 1 },
  { id: 3, title: 'Diseñar formulario de usuarios', status: 'pending', created_at: '2025-09-01', due_date: '2025-09-05', assigned_user_id: 3 },
  { id: 4, title: 'Agregar validaciones en frontend', status: 'pending', created_at: '2025-09-06', due_date: '2025-09-20', assigned_user_id: 2 },
  { id: 5, title: 'Preparar documentación para presentación', status: 'pending', created_at: '2025-09-07', due_date: '2025-09-30', assigned_user_id: 1 }
];


// ----- Helpers -----
const lsUsersKey = 'pt_users_v1';
const lsTasksKey = 'pt_tasks_v1';
const USE_LOCAL_ONLY = false;
let API_BASE = '';
let dbConnected = false;
async function detectApiBase() {
  try {
    const res = await fetch(`${location.origin}/health.php`, { method: 'GET' });
    if (res.ok) { API_BASE = location.origin; return; }
  } catch (e) {}
  API_BASE = 'http://127.0.0.1:3001';
}

function showDbStatus(ok, info) {
  const container = document.querySelector('main.container') || document.body;
  let el = document.getElementById('dbStatus');
  if (!el) {
    el = document.createElement('div');
    el.id = 'dbStatus';
    container.prepend(el);
  }
  el.className = 'alert ' + (ok ? 'alert-success' : 'alert-warning') + ' alert-dismissible fade show mt-0 mb-3';
  const details = info && (info.users_count != null || info.tasks_count != null)
    ? ` (usuarios: ${info.users_count ?? '—'}, tareas: ${info.tasks_count ?? '—'})`
    : '';
  el.innerHTML = (ok ? `Conexión a BD activa${details}.` : 'Sin conexión a BD; operando con almacenamiento local.') +
    '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>';
}

async function checkDbConnection() {
  try {
    const res = await fetch(`${API_BASE}/health.php`, { method: 'GET', cache: 'no-store' });
    if (!res.ok) throw new Error('Bad status');
    const data = await res.json();
    dbConnected = !!data.success;
    showDbStatus(dbConnected, data);
    return dbConnected;
  } catch (e) {
    dbConnected = false;
    showDbStatus(false);
    return false;
  }
}

function parseDateYMD(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function todayYMD() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function addDaysYMD(s, days) {
  const d = parseDateYMD(s);
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function nextId(arr) {
  if (!arr.length) return 1;
  return Math.max(...arr.map(x => x.id)) + 1;
}
function getUserById(id) { return users.find(u => String(u.id) === String(id)); }
function getUserName(id) { const u = getUserById(id); return u ? u.username + (u.is_admin ? ' (admin)' : '') : '—'; }


// ----- Estado en memoria -----
let users = [];
let tasks = [];
let currentUserId = null;
let showAllIfAdmin = false;


// ----- Persistencia -----
function loadData() {
  try {
    const u = localStorage.getItem(lsUsersKey);
    const t = localStorage.getItem(lsTasksKey);
    users = u ? JSON.parse(u) : defaultUsers.slice();
    tasks = t ? JSON.parse(t) : defaultTasks.slice();
  } catch (e) {
    console.warn('Error leyendo localStorage. Usando defaults.', e);
    users = defaultUsers.slice();
    tasks = defaultTasks.slice();
  }
}
function saveData() {
  localStorage.setItem(lsUsersKey, JSON.stringify(users));
  localStorage.setItem(lsTasksKey, JSON.stringify(tasks));
}


// ----- Render -----
function fillUserSelects() {
  const currentSel = document.getElementById('currentUserSelect');
  const filterSel = document.getElementById('filterUser');
  const taskAssigned = document.getElementById('taskAssigned');
  [currentSel, filterSel, taskAssigned].forEach(sel => {
    sel.innerHTML = '';
    const optAll = document.createElement('option');
    optAll.value = '';
    optAll.text = sel === currentSel ? '-- seleccionar --' : '-- ninguno --';
    sel.appendChild(optAll);
  });

  users.forEach(u => {
    const text = u.username + (u.is_admin ? ' (admin)' : '');
    const o1 = document.createElement('option'); o1.value = u.id; o1.text = text;
    const o2 = document.createElement('option'); o2.value = u.id; o2.text = text;
    const o3 = document.createElement('option'); o3.value = u.id; o3.text = text;
    currentSel.appendChild(o1);
    filterSel.appendChild(o2);
    taskAssigned.appendChild(o3);
  });

  // set default current user if none
  if (!currentUserId && users.length) currentUserId = users[0].id;
  currentSel.value = currentUserId || '';
}

function renderTasks() {
  const tbody = document.querySelector('#tasksTable tbody');
  tbody.innerHTML = '';
  const filterUser = document.getElementById('filterUser').value;
  const currentUser = users.find(u => String(u.id) === String(currentUserId));

  const today = parseDateYMD(todayYMD());

  // Base: si admin + "mostrar todas" => todas; sino, solo las del usuario actual
  let base = [];
  if (currentUser && currentUser.is_admin && showAllIfAdmin) {
    base = tasks.slice();
  } else if (currentUser) {
    base = tasks.filter(t => String(t.assigned_user_id) === String(currentUser.id));
  } else {
    base = tasks.slice();
  }

  // Orden por fecha de vencimiento
  let visible = base.sort((a, b) => a.due_date.localeCompare(b.due_date));

  // Filtro adicional por usuario (si se selecciona)
  if (filterUser) visible = visible.filter(t => String(t.assigned_user_id) === String(filterUser));

  // Render de filas
  visible.forEach(t => {
    const tr = document.createElement('tr');
    const isOverdue = t.status === 'pending' && parseDateYMD(t.due_date) < today;
    if (isOverdue) tr.classList.add('overdue');

    const tdId = document.createElement('td'); tdId.textContent = t.id;
    const tdTitle = document.createElement('td'); tdTitle.textContent = t.title;
    const tdAssigned = document.createElement('td'); tdAssigned.textContent = getUserName(t.assigned_user_id);
    const tdCreated = document.createElement('td'); tdCreated.textContent = t.created_at;
    const tdDue = document.createElement('td'); tdDue.textContent = t.due_date;
    const tdStatus = document.createElement('td');
    const st = document.createElement('span');
    st.textContent = t.status === 'pending' ? 'Pendiente' : 'Completada';
    st.className = 'badge ' + (t.status === 'pending' ? 'text-bg-warning' : 'text-bg-success');
    tdStatus.appendChild(st);

    const tdActions = document.createElement('td');
    const btnToggle = document.createElement('button');
    btnToggle.className = 'btn btn-sm ' + (t.status === 'pending' ? 'btn-outline-success' : 'btn-outline-warning');
    btnToggle.textContent = t.status === 'pending' ? 'Completar' : 'Reabrir';
    btnToggle.addEventListener('click', async () => {
      const newStatus = t.status === 'pending' ? 'completed' : 'pending';
      const ok = await updateTaskStatus(t.id, newStatus);
      if (ok) {
        t.status = newStatus;
        saveData();
        renderTasks();
      }
    });

    const btnDelete = document.createElement('button');
    btnDelete.className = 'btn btn-sm btn-outline-danger ms-2';
    btnDelete.textContent = 'Eliminar';
    btnDelete.addEventListener('click', () => {
      if (!confirm(`¿Eliminar tarea #${t.id}?`)) return;
      tasks = tasks.filter(x => x.id !== t.id);
      saveData();
      renderTasks();
    });

    tdActions.appendChild(btnToggle);
    tdActions.appendChild(btnDelete);

    [tdId, tdTitle, tdAssigned, tdCreated, tdDue, tdStatus, tdActions].forEach(td => tr.appendChild(td));
    tbody.appendChild(tr);
  });
}

function updateShowAllButton() {
  const btn = document.getElementById('btnShowAll');
  const currentUser = users.find(u => String(u.id) === String(currentUserId));
  if (currentUser && currentUser.is_admin) {
    btn.disabled = false;
    btn.textContent = showAllIfAdmin ? 'Mostrando todas (click para ver solo mías)' : 'Mostrar todas (solo admin)';
  } else {
    btn.disabled = true;
    btn.textContent = 'Mostrar todas (solo admin)';
  }
}

// ----- Validaciones -----
function validateUser(username) {
  const name = String(username || '').trim();
  if (name.length < 3) return 'El nombre de usuario debe tener al menos 3 caracteres.';
  const exists = users.some(u => u.username.toLowerCase() === name.toLowerCase());
  if (exists) return 'Ya existe un usuario con ese nombre.';
  return null;
}

function validateTask({ title, created_at, due_date, assigned_user_id }) {
  const t = String(title || '').trim();
  if (t.length < 3) return 'El título debe tener al menos 3 caracteres.';
  if (!created_at) return 'La fecha de creación es requerida.';
  if (!due_date) return 'La fecha de vencimiento es requerida.';
  const created = parseDateYMD(created_at);
  const due = parseDateYMD(due_date);
  if (isNaN(created.getTime()) || isNaN(due.getTime())) return 'Fechas inválidas.';
  if (due < created) return 'La fecha de vencimiento no puede ser anterior a la de creación.';
  if (!getUserById(assigned_user_id)) return 'Usuario asignado inválido.';
  return null;
}

// ----- Eventos / Inicialización -----
function bindEvents() {
  const currentSel = document.getElementById('currentUserSelect');
  const filterSel = document.getElementById('filterUser');
  const btnShowAll = document.getElementById('btnShowAll');
  const taskForm = document.getElementById('taskForm');
  const userForm = document.getElementById('userForm');

  currentSel.addEventListener('change', () => {
    currentUserId = currentSel.value ? Number(currentSel.value) : null;
    // Al cambiar usuario, por defecto no mostrar todas
    showAllIfAdmin = false;
    // Limpiar filtro de usuario para evitar confusiones
    filterSel.value = '';
    updateShowAllButton();
    renderTasks();
  });

  filterSel.addEventListener('change', () => {
    renderTasks();
  });

  btnShowAll.addEventListener('click', () => {
    const currentUser = users.find(u => String(u.id) === String(currentUserId));
    if (!currentUser || !currentUser.is_admin) return alert('Solo administradores pueden usar esta opción.');
    showAllIfAdmin = !showAllIfAdmin;
    updateShowAllButton();
    renderTasks();
  });

  userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const isAdmin = document.getElementById('isAdmin').checked ? 1 : 0;

    const err = validateUser(username);
    if (err) { alert(err); return; }

    const newUser = { username: username.trim(), is_admin: isAdmin };
    const added = await addUser(newUser);
    if (added) {
      fillUserSelects();
      renderTasks();
      userForm.reset();
    }
  });

  taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('taskTitle').value;
    const created_at = document.getElementById('taskCreated').value;
    const due_date = document.getElementById('taskDue').value;
    const assigned_user_id = Number(document.getElementById('taskAssigned').value);

    const err = validateTask({ title, created_at, due_date, assigned_user_id });
    if (err) { alert(err); return; }

    const newTask = {
      title: title.trim(),
      created_at,
      due_date,
      assigned_user_id
    };
    const added = await addTask(newTask);
    if (added) {
      taskForm.reset();
      // Rellenar fecha de creación por comodidad
      document.getElementById('taskCreated').value = todayYMD();
    }
  });
}

async function loadUsers(){
  try {
    const res = await fetch(`${API_BASE}/users`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    users = await res.json();
    localStorage.setItem(lsUsersKey, JSON.stringify(users));
  } catch {
    const u = localStorage.getItem(lsUsersKey);
    users = u ? JSON.parse(u) : defaultUsers.slice();
  }
}

async function updateTaskStatus(id, status){
  try {
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: 'PATCH',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({status})
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const idx = tasks.findIndex(t=>t.id === id);
    if (idx !== -1) { tasks[idx].status = status; localStorage.setItem(lsTasksKey, JSON.stringify(tasks)); }
    return true;
  } catch(e) {
    // fallback local
    const idx = tasks.findIndex(t=>t.id === id);
    if (idx !== -1) {
      tasks[idx].status = status;
      localStorage.setItem(lsTasksKey, JSON.stringify(tasks));
      return true;
    }
    return false;
  }
}

function initDefaults() {
  // Fechas por defecto en el formulario de tareas
  const createdInput = document.getElementById('taskCreated');
  const dueInput = document.getElementById('taskDue');
  const today = todayYMD();
  createdInput.value = today;
  dueInput.value = addDaysYMD(today, 7);
}

async function loadTasks(){
  try {
    const res = await fetch(`${API_BASE}/tasks`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    tasks = await res.json();
    localStorage.setItem(lsTasksKey, JSON.stringify(tasks));
  } catch {
    const t = localStorage.getItem(lsTasksKey);
    tasks = t ? JSON.parse(t) : defaultTasks.slice();
  }
}

async function addTask(task){
  if(parseDateYMD(task.due_date) < parseDateYMD(task.created_at)){
    alert("La fecha de vencimiento no puede ser anterior a la fecha de creación");
    return false;
  }
  try {
    const res = await fetch(`${API_BASE}/tasks`, {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(task)
    });
    const data = await res.json();
    if(data.success){
      const full = { ...task, id: data.id, status:'pending' };
      tasks.push(full);
      localStorage.setItem(lsTasksKey, JSON.stringify(tasks));
      renderTasks();
      return true;
    } else {
      alert(data.error || 'Error en el servidor');
      return false;
    }
  } catch {
    // fallback local
    const id = tasks.length ? Math.max(...tasks.map(t=>t.id))+1 : 1;
    const full = { ...task, id, status:'pending' };
    tasks.push(full);
    localStorage.setItem(lsTasksKey, JSON.stringify(tasks));
    renderTasks();
    return true;
  }
}

async function addUser(user){
  try {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user)
    });
    const data = await res.json();
    if (data.success) {
      const full = { id: data.id, ...user };
      users.push(full);
      localStorage.setItem(lsUsersKey, JSON.stringify(users));
      return true;
    } else {
      alert(data.error || 'Error al crear usuario');
      return false;
    }
  } catch {
    // fallback local
    const full = { id: nextId(users), ...user };
    users.push(full);
    localStorage.setItem(lsUsersKey, JSON.stringify(users));
    return true;
  }
}


async function init() {
  loadData(); // inicializa con defaults/localStorage como backup
  await detectApiBase();
  await checkDbConnection();
  await loadUsers();
  await loadTasks();
  fillUserSelects();
  bindEvents();
  initDefaults();
  updateShowAllButton();
  renderTasks();
}

// Esperar al DOM listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
