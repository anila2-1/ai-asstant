const storage = window.localStorage;
const selectors = {
  taskList: document.getElementById('taskList'),
  noteList: document.getElementById('noteList'),
  planList: document.getElementById('planList'),
  habitList: document.getElementById('habitList'),
  projectList: document.getElementById('projectList'),
  statTasks: document.getElementById('statTasks'),
  statNotes: document.getElementById('statNotes'),
  statHabits: document.getElementById('statHabits'),
  statProjects: document.getElementById('statProjects'),
  analyticFocus: document.getElementById('analyticFocus'),
  analyticPlanning: document.getElementById('analyticPlanning'),
  analyticCompletion: document.getElementById('analyticCompletion'),
  analyticBalance: document.getElementById('analyticBalance'),
  taskFormBlock: document.getElementById('taskFormBlock'),
  noteFormBlock: document.getElementById('noteFormBlock'),
  planFormBlock: document.getElementById('planFormBlock'),
  habitFormBlock: document.getElementById('habitFormBlock'),
  projectFormBlock: document.getElementById('projectFormBlock'),
  addTaskBtn: document.getElementById('addTaskBtn'),
  addNoteBtn: document.getElementById('addNoteBtn'),
  addPlanBtn: document.getElementById('addPlanBtn'),
  addHabitBtn: document.getElementById('addHabitBtn'),
  addProjectBtn: document.getElementById('addProjectBtn'),
  saveTask: document.getElementById('saveTask'),
  saveNote: document.getElementById('saveNote'),
  savePlan: document.getElementById('savePlan'),
  saveHabit: document.getElementById('saveHabit'),
  saveProject: document.getElementById('saveProject'),
  projectProgress: document.getElementById('projectProgress'),
  projectProgressValue: document.getElementById('projectProgressValue'),
  globalSearch: document.getElementById('globalSearch'),
  navItems: Array.from(document.querySelectorAll('.nav-item')),
};

const keys = {
  tasks: 'assist_tasks',
  notes: 'assist_notes',
  plans: 'assist_plans',
  habits: 'assist_habits',
  projects: 'assist_projects',
};

const appState = {
  tasks: [],
  notes: [],
  plans: [],
  habits: [],
  projects: [],
};

function loadState() {
  Object.keys(keys).forEach((category) => {
    const raw = storage.getItem(keys[category]);
    appState[category] = raw ? JSON.parse(raw) : [];
  });
}

function saveState(category) {
  storage.setItem(keys[category], JSON.stringify(appState[category]));
}

function buildId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function updateStats() {
  const completedTasks = appState.tasks.filter((task) => task.done).length;
  const habitCount = appState.habits.length;
  const projectScore = appState.projects.length
    ? Math.round(appState.projects.reduce((sum, project) => sum + project.progress, 0) / appState.projects.length)
    : 0;

  selectors.statTasks.textContent = completedTasks;
  selectors.statNotes.textContent = appState.notes.length;
  selectors.statHabits.textContent = habitCount;
  selectors.statProjects.textContent = `${projectScore}%`;

  selectors.analyticFocus.textContent = `${Math.min(95, 50 + completedTasks * 8)}%`;
  selectors.analyticPlanning.textContent = `${Math.max(45, 55 + appState.plans.length * 5)}%`;
  selectors.analyticCompletion.textContent = `${Math.min(92, 35 + completedTasks * 12)}%`;
  selectors.analyticBalance.textContent = `${Math.min(98, 60 + habitCount * 7)}%`;
}

function renderTasks(filter = '') {
  selectors.taskList.innerHTML = '';
  const filtered = appState.tasks.filter((task) => task.title.toLowerCase().includes(filter.toLowerCase()));
  if (!filtered.length) {
    selectors.taskList.innerHTML = '<li class="empty-state">No tasks yet. Add one to stay on track.</li>';
    return;
  }
  filtered.forEach((task) => {
    const item = document.createElement('li');
    item.innerHTML = `
      <label class="task-row">
        <input type="checkbox" ${task.done ? 'checked' : ''} />
        <span>${task.title}</span>
      </label>
      <button data-id="${task.id}">✕</button>
    `;
    const checkbox = item.querySelector('input');
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      saveState('tasks');
      updateStats();
      renderTasks(filter);
    });
    item.querySelector('button').addEventListener('click', () => {
      appState.tasks = appState.tasks.filter((entry) => entry.id !== task.id);
      saveState('tasks');
      updateStats();
      renderTasks(filter);
    });
    selectors.taskList.appendChild(item);
  });
}

function renderNotes(filter = '') {
  selectors.noteList.innerHTML = '';
  const filtered = appState.notes.filter((note) => note.title.toLowerCase().includes(filter.toLowerCase()) || note.content.toLowerCase().includes(filter.toLowerCase()));
  if (!filtered.length) {
    selectors.noteList.innerHTML = '<div class="empty-state">Start a new note for quick ideas.</div>';
    return;
  }
  filtered.forEach((note) => {
    const card = document.createElement('article');
    card.className = 'note-card';
    card.innerHTML = `
      <div class="project-head">
        <h4>${note.title}</h4>
        <button data-id="${note.id}">✕</button>
      </div>
      <p>${note.content}</p>
    `;
    card.querySelector('button').addEventListener('click', () => {
      appState.notes = appState.notes.filter((entry) => entry.id !== note.id);
      saveState('notes');
      updateStats();
      renderNotes(filter);
    });
    selectors.noteList.appendChild(card);
  });
}

function renderPlans(filter = '') {
  selectors.planList.innerHTML = '';
  const filtered = appState.plans.filter((plan) => plan.text.toLowerCase().includes(filter.toLowerCase()));
  if (!filtered.length) {
    selectors.planList.innerHTML = '<li class="empty-state">No plan items yet. Add a time block.</li>';
    return;
  }
  filtered.forEach((plan) => {
    const item = document.createElement('li');
    item.innerHTML = `
      <div>
        <strong>${plan.time}</strong>
        <span>${plan.text}</span>
      </div>
      <button data-id="${plan.id}">✕</button>
    `;
    item.querySelector('button').addEventListener('click', () => {
      appState.plans = appState.plans.filter((entry) => entry.id !== plan.id);
      saveState('plans');
      renderPlans(filter);
    });
    selectors.planList.appendChild(item);
  });
}

function renderHabits(filter = '') {
  selectors.habitList.innerHTML = '';
  const filtered = appState.habits.filter((habit) => habit.name.toLowerCase().includes(filter.toLowerCase()));
  if (!filtered.length) {
    selectors.habitList.innerHTML = '<li class="empty-state">Add a habit and mark progress each day.</li>';
    return;
  }
  filtered.forEach((habit) => {
    const item = document.createElement('li');
    item.innerHTML = `
      <label class="task-row">
        <input type="checkbox" ${habit.done ? 'checked' : ''} />
        <span>${habit.name}</span>
      </label>
      <div class="project-meta">
        <span>Streak ${habit.streak}d</span>
      </div>
    `;
    const checkbox = item.querySelector('input');
    checkbox.addEventListener('change', () => {
      habit.done = checkbox.checked;
      habit.streak = checkbox.checked ? habit.streak + 1 : Math.max(0, habit.streak - 1);
      saveState('habits');
      updateStats();
      renderHabits(filter);
    });
    selectors.habitList.appendChild(item);
  });
}

function renderProjects(filter = '') {
  selectors.projectList.innerHTML = '';
  const filtered = appState.projects.filter((project) => project.title.toLowerCase().includes(filter.toLowerCase()) || project.status.toLowerCase().includes(filter.toLowerCase()));
  if (!filtered.length) {
    selectors.projectList.innerHTML = '<div class="empty-state">Create a project to monitor your workflow.</div>';
    return;
  }
  filtered.forEach((project) => {
    const item = document.createElement('article');
    item.className = 'project-item';
    item.innerHTML = `
      <div class="project-head">
        <h4>${project.title}</h4>
        <button data-id="${project.id}">✕</button>
      </div>
      <div class="project-progress"><span style="width: ${project.progress}%;"></span></div>
      <div class="project-meta">
        <span>${project.status}</span>
        <span>${project.progress}%</span>
      </div>
    `;
    item.querySelector('button').addEventListener('click', () => {
      appState.projects = appState.projects.filter((entry) => entry.id !== project.id);
      saveState('projects');
      updateStats();
      renderProjects(filter);
    });
    selectors.projectList.appendChild(item);
  });
}

function togglePanel(button, panel) {
  button.addEventListener('click', () => {
    panel.classList.toggle('hidden');
    if (!panel.classList.contains('hidden')) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
}

function wireUpForms() {
  togglePanel(selectors.addTaskBtn, selectors.taskFormBlock);
  togglePanel(selectors.addNoteBtn, selectors.noteFormBlock);
  togglePanel(selectors.addPlanBtn, selectors.planFormBlock);
  togglePanel(selectors.addHabitBtn, selectors.habitFormBlock);
  togglePanel(selectors.addProjectBtn, selectors.projectFormBlock);

  selectors.saveTask.addEventListener('click', () => {
    const title = document.getElementById('taskInput').value.trim();
    if (!title) return;
    appState.tasks.unshift({ id: buildId(), title, done: false });
    document.getElementById('taskInput').value = '';
    saveState('tasks');
    updateStats();
    renderTasks(selectors.globalSearch.value);
  });

  selectors.saveNote.addEventListener('click', () => {
    const title = document.getElementById('noteTitle').value.trim();
    const content = document.getElementById('noteContent').value.trim();
    if (!title || !content) return;
    appState.notes.unshift({ id: buildId(), title, content });
    document.getElementById('noteTitle').value = '';
    document.getElementById('noteContent').value = '';
    saveState('notes');
    updateStats();
    renderNotes(selectors.globalSearch.value);
  });

  selectors.savePlan.addEventListener('click', () => {
    const time = document.getElementById('planTime').value;
    const text = document.getElementById('planText').value.trim();
    if (!time || !text) return;
    appState.plans.unshift({ id: buildId(), time, text });
    document.getElementById('planTime').value = '';
    document.getElementById('planText').value = '';
    saveState('plans');
    renderPlans(selectors.globalSearch.value);
  });

  selectors.saveHabit.addEventListener('click', () => {
    const name = document.getElementById('habitName').value.trim();
    if (!name) return;
    appState.habits.unshift({ id: buildId(), name, done: false, streak: 0 });
    document.getElementById('habitName').value = '';
    saveState('habits');
    updateStats();
    renderHabits(selectors.globalSearch.value);
  });

  selectors.projectProgress.addEventListener('input', () => {
    selectors.projectProgressValue.textContent = `${selectors.projectProgress.value}%`;
  });

  selectors.saveProject.addEventListener('click', () => {
    const title = document.getElementById('projectTitle').value.trim();
    const status = document.getElementById('projectStatus').value;
    const progress = Number(selectors.projectProgress.value);
    if (!title) return;
    appState.projects.unshift({ id: buildId(), title, status, progress });
    document.getElementById('projectTitle').value = '';
    selectors.projectProgress.value = 30;
    selectors.projectProgressValue.textContent = '30%';
    saveState('projects');
    updateStats();
    renderProjects(selectors.globalSearch.value);
  });

  selectors.globalSearch.addEventListener('input', () => {
    const query = selectors.globalSearch.value;
    renderTasks(query);
    renderNotes(query);
    renderPlans(query);
    renderHabits(query);
    renderProjects(query);
  });

  selectors.navItems.forEach((navItem) => {
    navItem.addEventListener('click', () => {
      selectors.navItems.forEach((item) => item.classList.remove('active'));
      navItem.classList.add('active');
      const target = navItem.dataset.section;
      const section = document.getElementById(target);
      if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function initialize() {
  loadState();
  wireUpForms();
  updateStats();
  renderTasks();
  renderNotes();
  renderPlans();
  renderHabits();
  renderProjects();
}

initialize();
