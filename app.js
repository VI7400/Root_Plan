function $(sel, ctx=document){ return ctx.querySelector(sel); }
function $all(sel, ctx=document){ return [...ctx.querySelectorAll(sel)]; }
const store = {
  get(key, def){ try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(def)); } catch(e){ return def; } },
  set(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
};
const KEYS = { ANALISES:'analises', ACOES:'acoes' };

function navInit(){
  const burger = $('.burger'); const menu = $('#menu');
  burger?.addEventListener('click', ()=>{ const open = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', open?'true':'false'); });
  $all('a[href^="#"]').forEach(a=>a.addEventListener('click', e=>{
    const id = a.getAttribute('href').slice(1); const el = document.getElementById(id);
    if(el){ e.preventDefault(); el.scrollIntoView({behavior:'smooth', block:'start'}); }
  }));
}

function renderDashboard(){
  const analises = store.get(KEYS.ANALISES, []);
  $('#kpi-total').textContent = analises.length;
  $('#kpi-andamento').textContent = analises.filter(a=>a.status==='Em andamento').length;
  $('#kpi-resolvidas').textContent = analises.filter(a=>a.status==='Resolvida').length;
  const tbody = $('#ultimos tbody');
  tbody.innerHTML = analises.slice(0,5).map(a=>`
    <tr>
      <td>#${a.id}</td>
      <td>${a.area}</td>
      <td>${a.descricao}</td>
      <td>${a.status}</td>
      <td><a href="#historico" data-id="${a.id}" class="ver">Ver</a></td>
    </tr>`).join('');
}

function initFormAnalise(){
  const form = $('#form-analise');
  form?.addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(form);
    const obj = Object.fromEntries(fd.entries());
    const analises = store.get(KEYS.ANALISES, []);
    const id = Date.now();
    analises.unshift({ id, ...obj });
    store.set(KEYS.ANALISES, analises);
    alert('Análise salva! ID: '+id);
    form.reset();
    renderDashboard();
    renderHistorico();
  });
}

function renderHistorico(){
  const analises = store.get(KEYS.ANALISES, []);
  const tbody = $('#tabela-historico tbody');
  tbody.innerHTML = analises.map(a=>`
    <tr><td>#${a.id}</td><td>${a.area}</td><td>${a.descricao}</td><td>${a.status}</td><td>${a.responsavel}</td></tr>
  `).join('');
}
function initFiltroHistorico(){
  $('#filtro')?.addEventListener('input', (e)=>{
    const q = e.target.value.toLowerCase();
    const analises = store.get(KEYS.ANALISES, []);
    const filt = analises.filter(a => (a.area + a.status + a.descricao + a.responsavel).toLowerCase().includes(q));
    const tbody = $('#tabela-historico tbody');
    tbody.innerHTML = filt.map(a=>`
      <tr><td>#${a.id}</td><td>${a.area}</td><td>${a.descricao}</td><td>${a.status}</td><td>${a.responsavel}</td></tr>
    `).join('');
  });
}

function initPlanoAcao(){
  const form = $('#form-acao');
  const tbody = $('#tabela-acoes tbody');
  function render(){
    const acoes = store.get(KEYS.ACOES, []);
    tbody.innerHTML = acoes.map((x,i)=>`
      <tr>
        <td>#${x.analiseId}</td>
        <td>${x.what}</td>
        <td>${x.owner}</td>
        <td>${x.prazo||''}</td>
        <td>${x.status||'Aberta'}</td>
        <td><button data-i="${i}" class="btn btn-ghost btn-sm">Concluir</button></td>
      </tr>
    `).join('');
    $all('button[data-i]').forEach(btn=>btn.addEventListener('click', ()=>{
      const i = +btn.dataset.i;
      const acoes = store.get(KEYS.ACOES, []);
      acoes[i].status = 'Concluída';
      store.set(KEYS.ACOES, acoes);
      render();
    }));
  }
  form?.addEventListener('submit', (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const acoes = store.get(KEYS.ACOES, []);
    acoes.unshift(data);
    store.set(KEYS.ACOES, acoes);
    alert('Ação adicionada!');
    form.reset();
    render();
  });
  render();
}

document.addEventListener('DOMContentLoaded', ()=>{
  navInit();
  renderDashboard();
  initFormAnalise();
  renderHistorico();
  initFiltroHistorico();
  initPlanoAcao();
});
