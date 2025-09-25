import { download } from './utils.js';
import { exportJSON } from './storage.js';
import { state } from './state.js';

const qs = (s, r=document) => r.querySelector(s);

export const bindKeyboardShortcuts = () => {
  window.addEventListener('keydown', (e)=>{
    if(e.key==='t'){ // theme
      e.preventDefault(); qs('#themeToggle')?.click();
    }
    if((e.key==='/' && !e.ctrlKey) || (e.ctrlKey && (e.key==='k' || e.key==='K'))){
      e.preventDefault(); qs('#searchInput')?.focus();
    }
    if(e.ctrlKey && e.key==='Enter'){
      e.preventDefault(); qs('#taskForm')?.requestSubmit();
    }
    if(e.altKey && (e.key==='e' || e.key==='E')){
      e.preventDefault(); const json = exportJSON(state.items); download('tarefas-plus-backup.json', json);
    }
    if(e.altKey && (e.key==='i' || e.key==='I')){
      e.preventDefault(); qs('#importInput')?.click();
    }
  });
}
