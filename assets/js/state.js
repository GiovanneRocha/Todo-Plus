import { uid, prioRank, cmp } from './utils.js';
import { load, save } from './storage.js';

export const state = {
  items: load(),
  query: '',
  filters: { category:'', status:'', priority:'' },
  sortBy: 'createdAt'
};

export const addTask = (task) => {
  const item = { id: uid(), createdAt: Date.now(), done:false, title:'', category:'Pessoal', priority:'Média', due:'', ...task };
  state.items.push(item); save(state.items); return item;
};
export const removeTask = (id) => { state.items = state.items.filter(i=>i.id!==id); save(state.items); };
export const toggleDone = (id) => { const t = state.items.find(i=>i.id===id); if(t){ t.done=!t.done; save(state.items);} };
export const updateTask = (id, patch) => { const t = state.items.find(i=>i.id===id); if(t){ Object.assign(t, patch); save(state.items); return t; } };

export const setQuery = (q) => state.query = q.toLowerCase();
export const setFilter = (k,v) => state.filters[k] = v;
export const setSort = (v) => state.sortBy = v;

export const getVisible = () => {
  const {query, filters, sortBy} = state;
  let arr = state.items.filter(i=>{
    if(query && !(`${i.title} ${i.category}`.toLowerCase().includes(query))) return false;
    if(filters.category && i.category!==filters.category) return false;
    if(filters.priority && i.priority!==filters.priority) return false;
    if(filters.status==='abertas' && i.done) return false;
    if(filters.status==='concluidas' && !i.done) return false;
    return true;
  });
  arr.sort((a,b)=>{
    switch(sortBy){
      case 'due': return (a.due||'') === (b.due||'') ? cmp(a.createdAt,b.createdAt) : cmp(a.due||'9999-12-31', b.due||'9999-12-31');
      case 'priority': return prioRank(a.priority) - prioRank(b.priority) || cmp(a.createdAt,b.createdAt);
      case 'title': return a.title.localeCompare(b.title, 'pt-BR');
      default: return cmp(a.createdAt, b.createdAt);
    }
  });
  return arr;
};

export const stats = () => {
  const total = state.items.length; const done = state.items.filter(i=>i.done).length; const open = total - done; return {total, open, done};
};
