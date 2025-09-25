export const uid = () => (crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
export const todayISO = () => new Date().toISOString().slice(0,10);
export const isValidDate = (v) => !v ? false : !isNaN(new Date(v).getTime());
export const fmtDate = (v) => v ? new Date(v + 'T00:00').toLocaleDateString('pt-BR') : '—';
export const prioRank = (p) => ({'Alta':0,'Média':1,'Baixa':2})[p] ?? 9;
export const cmp = (a,b) => a < b ? -1 : a > b ? 1 : 0;
export const download = (filename, text) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], {type:'application/json'}));
  a.download = filename; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
}
export const showToast = (msg) => {
  let el = document.querySelector('.toast');
  if(!el){ el = document.createElement('div'); el.className='toast'; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('show');
  setTimeout(()=> el.classList.remove('show'), 2000);
}
