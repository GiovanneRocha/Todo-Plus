import { fmtDate, download, showToast } from './utils.js';
import { exportJSON, save, clearAll, loadTheme, saveTheme } from './storage.js';
import { state, addTask, removeTask, toggleDone, updateTask, setQuery, setFilter, setSort, getVisible, stats } from './state.js';

const qs = (s, r=document) => r.querySelector(s);
const qsa = (s, r=document) => [...r.querySelectorAll(s)];

const listEl = qs('#taskList');
const countersEl = {
  total: qs('#countTotal'), open: qs('#countOpen'), done: qs('#countDone')
};

const tpl = qs('#taskItemTemplate');

export const initTheme = () => {
  const saved = loadTheme();
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = saved || (prefersDark ? 'dark' : 'light');
  document.documentElement.classList.toggle('theme-dark', theme==='dark');
  updateThemeButton(theme);
}

const updateThemeButton = (theme) => {
  const btn = qs('#themeToggle');
  btn.textContent = theme==='dark' ? '🌙' : '☀️';
  btn.setAttribute('aria-pressed', theme==='dark');
}

export const bindThemeToggle = () => {
  const btn = qs('#themeToggle');
  btn.addEventListener('click', ()=>{
    const isDark = document.documentElement.classList.toggle('theme-dark');
    saveTheme(isDark ? 'dark':'light');
    updateThemeButton(isDark ? 'dark':'light');
  });
}

export const render = () => {
  const items = getVisible();
  listEl.innerHTML = '';
  for(const it of items){
    const li = tpl.content.firstElementChild.cloneNode(true);
    li.dataset.id = it.id;
    if(it.done) li.classList.add('done');
    const chk = li.querySelector('.task__check');
    const title = li.querySelector('.task__title');
    const cat = li.querySelector('.badge--cat');
    const prio = li.querySelector('.badge--prio');
    const due = li.querySelector('.badge--due');

    chk.checked = it.done;
    title.textContent = it.title;
    cat.textContent = it.category; cat.title = 'Categoria';
    prio.textContent = it.priority; prio.dataset.priority = it.priority; prio.title = 'Prioridade';
    due.textContent = it.due ? `Até ${fmtDate(it.due)}`: 'Sem prazo';

    // listeners
    chk.addEventListener('change', ()=>{ toggleDone(it.id); updateCounters(); });
    li.querySelector('.edit').addEventListener('click', ()=> editTask(it));
    li.querySelector('.delete').addEventListener('click', ()=> { if(confirm('Excluir esta tarefa?')){ removeTask(it.id); render(); updateCounters(); }});

    listEl.appendChild(li);
  }
  updateCounters();
}

export const updateCounters = () => {
  const s = stats();
  countersEl.total.textContent = s.total; countersEl.open.textContent = s.open; countersEl.done.textContent = s.done;
}

export const bindForm = () => {
  const form = qs('#taskForm');
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(form);
    const title = String(fd.get('title')||'').trim();
    if(!title){ showToast('Título é obrigatório'); return; }
    addTask({
      title,
      category: fd.get('category')||'Pessoal',
      priority: fd.get('priority')||'Média',
      due: String(fd.get('due')||'')
    });
    form.reset();
    qs('#titleInput').focus();
    render();
  });
}

export const bindToolbar = () => {
  const search = qs('#searchInput');
  const cat = qs('#filterCategory');
  const stat = qs('#filterStatus');
  const prio = qs('#filterPriority');
  const sort = qs('#sortBy');
  search.addEventListener('input', ()=>{ setQuery(search.value); render(); });
  cat.addEventListener('change', ()=>{ setFilter('category', cat.value); render(); });
  stat.addEventListener('change', ()=>{ setFilter('status', stat.value); render(); });
  prio.addEventListener('change', ()=>{ setFilter('priority', prio.value); render(); });
  sort.addEventListener('change', ()=>{ setSort(sort.value); render(); });
}

export const bindExportImport = () => {
  const exp = qs('#exportBtn');
  const imp = qs('#importInput');
  exp.addEventListener('click', ()=>{
    const json = exportJSON(state.items);
    const ts = new Date().toISOString().replace(/[:.]/g,'-');
    const name = `tarefas-plus-backup-${ts}.json`;
    download(name, json);
    showToast('Exportado!');
  });
  imp.addEventListener('change', async ()=>{
    const file = imp.files?.[0]; if(!file) return;
    try{
      const text = await file.text();
      const data = JSON.parse(text);
      if(!Array.isArray(data) && !Array.isArray(data.items)){
        if(!data.items) throw new Error('Formato inválido');
      }
      const items = Array.isArray(data) ? data : data.items;
      if(confirm('Importar e substituir todas as tarefas existentes?')){
        clearAll();
        state.items = items;
        save(state.items);
        render(); updateCounters();
        showToast('Importação concluída');
      } else {
        // mesclar
        const seen = new Set(state.items.map(i=>i.id));
        for(const it of items){ if(!seen.has(it.id)){ state.items.push(it); } }
        save(state.items); render(); updateCounters();
        showToast('Importação mesclada');
      }
    }catch(err){ alert('Falha ao importar: ' + err.message); }
    finally{ imp.value = ''; }
  });
}

function editTask(item){
  const newTitle = prompt('Editar título da tarefa:', item.title);
  if(newTitle===null) return;
  const t = newTitle.trim(); if(!t){ showToast('Título não pode ficar vazio'); return; }
  let newCat = prompt('Categoria (Trabalho/Estudos/Pessoal):', item.category) || item.category;
  let newPrio = prompt('Prioridade (Alta/Média/Baixa):', item.priority) || item.priority;
  let newDue = prompt('Prazo (AAAA-MM-DD):', item.due||'') || item.due;
  updateTask(item.id, { title: t, category: newCat, priority: newPrio, due: newDue });
  render();
}

export const bindHelpDialog = () => {
  const dlg = qs('#helpDialog');
  const btn = qs('#helpBtn');
  const closeBtn = dlg.querySelector('[data-close]');
  const open = ()=>{ dlg.showModal(); };
  const close = ()=>{ dlg.close(); };
  btn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  dlg.addEventListener('click', (e)=>{ if(e.target===dlg) close(); });
  window.addEventListener('keydown', (e)=>{
    if(e.key==='?' || (e.key==='/' && !e.ctrlKey)){
      e.preventDefault(); open();
    }
  });
}
