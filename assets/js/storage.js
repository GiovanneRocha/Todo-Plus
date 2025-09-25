const STORAGE_KEY = 'tarefas_plus_v1';
const THEME_KEY = 'tarefas_plus_theme';

export const load = () => {
  try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
  catch{ return []; }
}
export const save = (items) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
export const clearAll = () => localStorage.removeItem(STORAGE_KEY);

export const exportJSON = (items) => JSON.stringify({
  app: 'Tarefas+',
  version: 1,
  exportedAt: new Date().toISOString(),
  items
}, null, 2);

export const saveTheme = (t) => localStorage.setItem(THEME_KEY, t);
export const loadTheme = () => localStorage.getItem(THEME_KEY);
