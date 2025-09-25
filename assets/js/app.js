import { initTheme, bindThemeToggle, render, bindForm, bindToolbar, bindExportImport, bindHelpDialog } from './dom.js';
import { bindKeyboardShortcuts } from './keyboard.js';
import { state, addTask } from './state.js';

// Boot
initTheme();
bindThemeToggle();
bindForm();
bindToolbar();
bindExportImport();
bindHelpDialog();
bindKeyboardShortcuts();

// Seed inicial (somente se vazio)
if(state.items.length===0){
  addTask({ title:'Revisar relatório mensal', category:'Trabalho', priority:'Alta', due: new Date().toISOString().slice(0,10) });
  addTask({ title:'Estudar JS (modules)', category:'Estudos', priority:'Média' });
  addTask({ title:'Comprar presentes', category:'Pessoal', priority:'Baixa', due: '' });
}

render();
