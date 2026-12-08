/* Portal Comercial ARA Têxtil · tela Meta × distribuidores (v79)
   Meta por cliente, marca, malha e semana: aba dim_MetaDistribuidorMarcaMalha da fat_vendas.xlsx.
   Realizado: aba fat_Vendas (coluna DistribuidorAbrev). Pend: aba fat_PedidosPendentes (Qtd_Pend), só no mês em aberto. */
(function(){
'use strict';
const A = window.ARA; if (!A) return;
const COD = 'META_DISTRI';
const {esc, nf, pct, tons, div, titulo, dois, svg, tip, iTip, MESES} = A;
/* regra Super Promo: até esta data, toda venda dos distribuidores Super Promo entra na marca (e malha) Super Promo */
const CORTE_SP = 20261130, DIST_SP = new Set(['SUPER PROMO STA CRUZ', 'SUPER PROMO CARUARU', 'SUPER PROMO SANTA CRUZ']);
const ORD_M = {FASHION:1, NACIONAL:2, 'SUPER PROMO':3};
const VISOES = [
  ['cli', 'Cliente', ['cli']], ['marca', 'Marca', ['marca']], ['malha', 'Malha', ['malha']],
  ['cli_marca', 'Cliente e marca', ['cli','marca']], ['cli_malha', 'Cliente e malha', ['cli','malha']], ['marca_malha', 'Marca e malha', ['marca','malha']],
  ['cli_marca_malha', 'Cliente, marca e malha', ['cli','marca','malha']]
];
const ROT_DIM = {cli:'Distribuidor', marca:'Marca', malha:'Malha'};
let ST = {ym:null, semanas:true, ord:null, dir:1, visao:'cli_marca'};

/* semanas de domingo a sábado; S1 = semana do dia 1 */
const semDS = (a, m, d) => Math.floor((d - 1 + new Date(a, m - 1, 1).getDay()) / 7) + 1;
function faixasDS(a, m){ const n = A.diasNoMes(a, m), o = []; for (let d = 1; d <= n; d++){ const s = semDS(a, m, d); if (!o[s - 1]) o[s - 1] = {sem:s, ini:d, fim:d}; o[s - 1].fim = d; } return o; }
const ehSP = r => DIST_SP.has(r.cmd) && (r.a*10000 + r.m*100 + r.d) <= CORTE_SP;
const visaoAtual = () => VISOES.find(v => v[0] === ST.visao) || VISOES[3];
const rotulo = (dim, v) => dim === 'marca' ? titulo(v) : titulo(v);
const ordMarca = v => ORD_M[v] || 9;

/* realizado por chave de detalhe (cliente|marca|malha), total e por semana */
function realPor(ym, nS){
  const FB = A.fb(), mp = new Map(), a = Math.floor(ym / 100), m = ym % 100;
  (FB.porYm.get(ym) || []).forEach(r => {
    if (!r.cmd) return;
    const sp = ehSP(r), d = {cli:r.cmd, marca:sp ? 'SUPER PROMO' : r.marca, malha:sp ? 'SUPER PROMO' : r.malha};
    const k = d.cli + '|' + d.marca + '|' + d.malha, o = mp.get(k) || {d, tot:0, sem:new Array(Math.max(nS || 0, 7)).fill(0)};
    o.tot += r.q; o.sem[semDS(a, m, r.d) - 1] += r.q; mp.set(k, o);
  });
  return mp;
}

function render(){
  const FB = A.fb(), MB = A.baseCarregada('metaDist');
  if (!FB || !MB){
    A.carregando('Carregando a base de vendas e de metas dos distribuidores…');
    Promise.all([A.garantirFB(), A.base('metaDist')]).then(() => { if (A.rotaAtual() === COD) render(); }, e => { if (A.rotaAtual() === COD) A.erro('Não foi possível carregar a base', e); });
    return;
  }
  const meses = [...new Set(MB.detalhe.map(r => r.ym))].sort((x, y) => y - x);
  if (!meses.length){ A.erro('Sem metas por distribuidor', 'A aba dim_MetaDistribuidorMarcaMalha da fat_vendas.xlsx não tem linhas válidas.'); return; }
  if (!ST.ym || !meses.includes(ST.ym)) ST.ym = meses.includes(FB.max.ym) ? FB.max.ym : meses.find(x => x <= FB.max.ym) || meses[0];
  const ym = ST.ym, a = Math.floor(ym / 100), m = ym % 100, fx = faixasDS(a, m), nS = fx.length;
  const fechado = ym < FB.max.ym, corrente = ym === FB.max.ym, diaDados = fechado ? A.diasNoMes(a, m) : corrente ? FB.max.d : 0;
  const semAtual = diaDados ? semDS(a, m, diaDados) : 0, mostraPend = corrente;
  const [vCod, vRot, dims] = visaoAtual();

  /* folhas: cliente|marca|malha */
  const folhas = new Map(), folha = d => { const k = d.cli + '|' + d.marca + '|' + d.malha; let o = folhas.get(k);
    if (!o){ o = {d, meta:0, prev:new Array(nS).fill(0), proj:0, real:0, rsem:new Array(nS).fill(0), pend:0, h:{lm:0, lmly:0, ly:0}, temMeta:false}; folhas.set(k, o); } return o; };
  MB.detalhe.filter(r => r.ym === ym).forEach(r => { const o = folha({cli:r.cli, marca:r.marca, malha:r.malha}); o.meta += r.meta; o.proj += r.proj; o.temMeta = true; if (r.nsem >= 1 && r.nsem <= nS) o.prev[r.nsem - 1] += r.meta; });
  realPor(ym, nS).forEach(x => { const o = folha(x.d); o.real += x.tot; for (let i = 0; i < nS; i++) o.rsem[i] += x.sem[i] || 0; });
  const pA = A.parAnt({a, m, ym});
  [['lm', pA.ym], ['lmly', pA.ym - 100], ['ly', ym - 100]].forEach(([hk, hy]) => realPor(hy, 7).forEach(x => { folha(x.d).h[hk] += x.tot; }));
  if (mostraPend) (FB.pend || []).forEach(p => { folha({cli:p.cli, marca:p.marca, malha:p.malha}).pend += p.q; });

  const avisoSP = [];
  folhas.forEach(o => { if (!o.temMeta && DIST_SP.has(o.d.cli) && o.d.marca !== 'SUPER PROMO' && o.real > 0) avisoSP.push(`${titulo(o.d.cli)} · ${titulo(o.d.marca)} · ${titulo(o.d.malha)}: ${tons(o.real, 2)}`); });

  const vazio = rot => ({rot, meta:0, proj:0, real:0, pend:0, prev:new Array(nS).fill(0), rsem:new Array(nS).fill(0), h:{lm:0, lmly:0, ly:0}, temMeta:false, n:0});
  const somar = (t, o) => { t.meta += o.meta; t.proj += o.proj; t.real += o.real; t.pend += o.pend; t.temMeta = t.temMeta || o.temMeta; t.n++;
    for (let i = 0; i < nS; i++){ t.prev[i] += o.prev[i]; t.rsem[i] += o.rsem[i]; } ['lm','lmly','ly'].forEach(k => t.h[k] += o.h[k]); return t; };
  const calc = o => { o.prevTot = o.prev.reduce((s, x) => s + x, 0); o.pMes = div(o.real, o.meta); o.pSem = semAtual ? div(o.rsem[semAtual - 1], o.prev[semAtual - 1]) : NaN; o.falta = o.meta - o.real; return o; };
  const vale = o => o.meta || o.real || o.pend || o.h.lm || o.h.lmly || o.h.ly;
  const ordPadrao = (x, y) => (x.chave === 'OUTROS') - (y.chave === 'OUTROS') || (dimOrd(x) - dimOrd(y)) || y.meta - x.meta || y.real - x.real;
  let dimOrd = () => 0;

  /* agrupa as folhas conforme a visão escolhida */
  const g1 = new Map();
  folhas.forEach(o => {
    const k1 = o.d[dims[0]], kR = dims.slice(1).map(d => o.d[d]).join('|');
    let G = g1.get(k1); if (!G){ G = {chave:k1, tot:vazio(rotulo(dims[0], k1)), filhos:new Map()}; g1.set(k1, G); }
    somar(G.tot, o);
    if (dims.length > 1){ let F = G.filhos.get(kR); if (!F){ F = vazio(dims.slice(1).map(d => rotulo(d, o.d[d])).join(' · ')); F.chave = kR; F.marca = o.d.marca; F.cli = o.d.cli; F.semMetaSP = false; G.filhos.set(kR, F); } somar(F, o); if (!o.temMeta && DIST_SP.has(o.d.cli) && o.d.marca !== 'SUPER PROMO' && o.real > 0) F.semMetaSP = true; }
  });
  dimOrd = dims[0] === 'marca' ? (x => ordMarca(x.chave)) : () => 0;
  const ordFilho = (x, y) => (dims[1] === 'marca' ? ordMarca(x.marca) - ordMarca(y.marca) : 0) || y.meta - x.meta || y.real - x.real;
  const grupos = [...g1.values()].filter(G => vale(G.tot)).map(G => { calc(G.tot); G.tot.chave = G.chave; G.lista = [...G.filhos.values()].filter(vale).map(calc).sort(ordFilho); return G; });
  const ordK = ST.ord, chaveOrd = G => ordK === 'dist' ? G.chave : G.tot[ordK];
  grupos.sort(ordK ? (x, y) => { const va = chaveOrd(x), vb = chaveOrd(y); return (va > vb ? 1 : va < vb ? -1 : 0) * ST.dir || ordPadrao(x.tot, y.tot); } : (x, y) => ordPadrao(x.tot, y.tot));
  const T = calc([...folhas.values()].reduce(somar, vazio('Total')));
  const porMarca = Object.keys(ORD_M).map(mc => calc([...folhas.values()].filter(o => o.d.marca === mc).reduce(somar, vazio(titulo(mc))))).filter(o => o.meta || o.real || o.pend);

  const pS = semAtual ? div(T.rsem[semAtual - 1], T.prev[semAtual - 1]) : NaN, fs = fx[semAtual - 1];
  const card = (cor, ic, rot, val, ks, ti, cls) => `<div class="kpi" style="border-top-color:${cor}"><div class="kt">${svg(ic)}${rot}${ti ? iTip(ti) : ''}</div><div class="kv ${cls || ''}">${val}</div><div class="ks">${ks}</div></div>`;
  const mM = r => (porMarca.find(x => x.rot === r) || {meta:0}).meta;
  const kpis = `<div class="kpis k5">
    ${card('var(--blue)','ALVO','Meta do mês', tons(T.meta,1), `Fashion ${nf(mM('Fashion'),1)} · Nacional ${nf(mM('Nacional'),1)} · Super Promo ${nf(mM('Super Promo'),1)}`, 'Soma da coluna Meta da aba dim_MetaDistribuidorMarcaMalha (fat_vendas.xlsx). Inclui a meta da Dry Confort, por isso difere da meta do Farol.')}
    ${card('var(--ok)','QTD','Realizado', tons(T.real,1), `Mês anterior: <b>${tons(T.h.lm,1)}</b> · Ano anterior: <b>${tons(T.h.ly,1)}</b><br>Dados até ${dois(diaDados || 1)}/${dois(m)}`, 'Vendas da aba fat_Vendas pela coluna DistribuidorAbrev.')}
    ${card('#7B61C9','PCT','Atingimento do mês', isFinite(T.pMes) ? pct(T.pMes,1) : '—', `Previsto até a semana ${semAtual || '—'}: <b>${tons(T.prev.slice(0, semAtual).reduce((s, x) => s + x, 0),1)}</b>`, null, !isFinite(T.pMes) ? '' : T.pMes >= .9 ? 'ok' : T.pMes < .7 ? 'bad' : '')}
    ${card('var(--warn)','CARTEIRA','Falta para a meta', tons(Math.max(0, T.falta),1), T.falta < 0 ? `<b class="var-up">Meta superada em ${tons(-T.falta,1)}</b>` : `${pct(div(T.falta, T.meta),1)} da meta`)}
    ${card('var(--blue)','BARRAS','Atingimento semanal', isFinite(pS) ? pct(pS,1) : '—', fs ? `Semana ${semAtual} (${dois(fs.ini)} a ${dois(fs.fim)}/${dois(m)}): <b>${tons(T.rsem[semAtual - 1],1)}</b> de <b>${tons(T.prev[semAtual - 1],1)}</b>` : 'Mês sem vendas', '% Sem = realizado da semana atual ÷ previsto da semana inteira.')}
  </div>`;

  const dois_ = dims.length > 1;
  const ppc = p => !isFinite(p) ? '' : p >= .9 ? 'pp-ok' : p >= .7 ? 'pp-warn' : 'pp-bad';
  const semCols = ST.semanas ? fx.map(s => `<th colspan="2" class="sep">S${s.sem}<br><small>${dois(s.ini)}–${dois(s.fim)}</small></th>`).join('') : '';
  const semSub = ST.semanas ? fx.map(() => '<th class="sep">Prev</th><th>Real</th>').join('') : '';
  const th = (k, t, extra) => `<th data-acao="mdOrd" data-k="${k}" style="cursor:pointer" title="Ordenar"${extra || ''}>${t}${ST.ord === k ? (ST.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`;
  const tipPend = mostraPend ? 'Pedidos em carteira, ainda não faturados (Qtd_Pend da aba fat_PedidosPendentes). Não entra no Real nem no %.' : 'A carteira é a posição atual: aparece só no mês em aberto.';
  const pendTd = o => mostraPend ? `<td class="sep-l" ${tip(tipPend)}>${o.pend ? nf(o.pend,1) : '–'}</td>` : `<td class="fut" ${tip(tipPend)}>–</td>`;
  const lin = (o, cls, attrs, rot, rot2) => `<tr class="${cls}"${attrs}><td>${rot}</td>${dois_ ? `<td class="c-l">${rot2 || ''}</td>` : ''}
      <td class="sep">${nf(o.h.lm,1)}</td><td>${nf(o.h.lmly,1)}</td><td>${nf(o.h.ly,1)}</td><td class="sep"><b>${nf(o.meta,1)}</b></td>
      ${ST.semanas ? fx.map((s, i) => `<td class="sep">${nf(o.prev[i],1)}</td><td class="${i + 1 > semAtual && !fechado ? 'fut' : ''}">${i + 1 > semAtual && !fechado ? '–' : nf(o.rsem[i],1)}</td>`).join('') : ''}
      <td class="sep">${nf(o.prevTot,1)}</td><td><b>${nf(o.real,1)}</b></td>${pendTd(o)}
      <td class="sep ${ppc(o.pMes)}">${isFinite(o.pMes) ? pct(o.pMes) : 'Sem meta'}</td><td class="${ppc(o.pSem)}">${isFinite(o.pSem) ? pct(o.pSem) : '—'}</td><td class="${o.falta <= 0 ? 'pos' : 'neg'}">${nf(o.falta,1)}</td></tr>`;
  const alerta = o => o.semMetaSP ? ` <span class="st-pill warn" ${tip('Venda fora da marca Super Promo depois de 30/11/2026: sem meta. Analise a venda.')}>⚠ sem meta</span>` : '';
  let corpo = '';
  grupos.forEach((g, gi) => {
    if (!dois_){ corpo += lin(g.tot, 'malha', '', `<b>${esc(g.tot.rot)}</b>`); return; }
    corpo += lin(g.tot, 'marca grp-h', ` data-g="md${gi}" style="--c:var(--blue);--ct:var(--navy3);--p:10%"`, `<span class="seta-g">▾</span><b>${esc(g.tot.rot)}</b>`, '');
    g.lista.forEach(o => { corpo += lin(o, 'malha', ` data-gp="md${gi}"`, '', esc(o.rot) + alerta(o)); });
  });
  porMarca.forEach((o, i) => { corpo += lin(o, 'tot-marca' + (i === 0 ? ' sep-top' : ''), '', `Total ${esc(o.rot)}`); });
  corpo += lin(T, 'total', '', 'Total');
  const rot1 = ROT_DIM[dims[0]], rot2 = dims.slice(1).map(d => ROT_DIM[d]).join(' · ');
  const tabela = `<div class="painel p-tabela dist-tab-wrap"><div class="t-head"><div><h2>Acompanhamento por ${esc(vRot.toLowerCase())} · ${MESES[m - 1]}/${a}</h2>
    <p class="desc">Toneladas. Semanas de domingo a sábado (S1 = semana do dia 1). % Sem = realizado da semana ${semAtual || '—'} ÷ previsto da semana inteira. Falta = meta − realizado (negativo = meta superada). <b>Pend</b> = pedidos em carteira ainda não faturados${mostraPend ? '' : ' (só no mês em aberto)'}: não entra no Real nem no %.${dois_ ? ` Clique no ${esc(rot1.toLowerCase())} para recolher as linhas e no cabeçalho para ordenar.` : ' Clique no cabeçalho para ordenar.'}</p></div>
    <div class="t-ctl"><button type="button" class="btn-sec" data-acao="mdSemanas">${ST.semanas ? 'Ocultar semanas' : 'Mostrar semanas'}</button><button type="button" class="btn-sec btn-xls" data-acao="excelTabela">${svg('XLS')}<span class="txt">Baixar em Excel</span></button></div></div>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab md-tab"><thead>
    <tr>${th('dist', rot1)}${dois_ ? `<th rowspan="2" class="c-l">${esc(rot2)}</th>` : ''}<th colspan="3" class="sep">Histórico</th><th class="sep">Meta</th>${semCols}<th colspan="3" class="sep tot">Total</th><th colspan="3" class="sep tot">Acompanhamento</th></tr>
    <tr><th></th><th class="sep">Mês ant.</th><th>Mês ant. ano ant.</th><th>Mesmo mês ano ant.</th>${th('meta','Mês')}${semSub}<th class="sep tot">Prev</th>${th('real','Real')}${th('pend','Pend', ` class="tot" ${tip(tipPend)}`)}${th('pMes','% Mês')}<th class="tot">% Sem</th>${th('falta','Falta (t)')}</tr></thead>
    <tbody>${corpo}</tbody></table></div>
    <p class="t-nota" style="margin-top:8px">Meta conforme planejamento por distribuidor, marca e malha (${tons(T.meta,1)} aqui; o Farol desconta a meta da Dry Confort). Até 30/11/2026, toda venda dos distribuidores Super Promo Santa Cruz e Caruaru entra na marca Super Promo. Cotton Light e Cotton Premium aparecem juntos como Cotton Prem.${mostraPend ? ` Carteira total: ${tons(T.pend,1)}.` : ''}</p></div>`;
  const cards = `<div class="dist-cards">${grupos.map(g => `<div class="painel no-exp" style="margin-top:0"><h2>${esc(g.tot.rot)}</h2><p class="desc">Meta ${nf(g.tot.meta,1)} t · Real ${nf(g.tot.real,1)} t${mostraPend ? ` · Pend ${nf(g.tot.pend,1)} t` : ''} · <b class="${g.tot.pMes >= .9 ? 'var-up' : 'var-dn'}">${isFinite(g.tot.pMes) ? pct(g.tot.pMes) : '—'}</b></p>
    ${g.lista.map(o => `<div class="qlin"><span>${esc(o.rot)}${o.semMetaSP ? ' ⚠' : ''}</span><span>${nf(o.real,1)} / ${nf(o.meta,1)} t · ${isFinite(o.pMes) ? pct(o.pMes) : 'sem meta'}</span></div>`).join('')}
    <p class="t-nota">Falta: ${nf(g.tot.falta,1)} t · % semana: ${isFinite(g.tot.pSem) ? pct(g.tot.pSem) : '—'}</p></div>`).join('')}<button type="button" class="btn-sec" data-acao="mdTabela" style="justify-content:center">Abrir a tabela completa</button></div>`;
  const opts = meses.map(x => `<option value="${x}"${x === ym ? ' selected' : ''}>${MESES[x % 100 - 1]}/${Math.floor(x / 100)}</option>`).join('');
  const optsV = VISOES.map(v => `<option value="${v[0]}"${v[0] === vCod ? ' selected' : ''}>${v[1]}</option>`).join('');
  const sit = !isFinite(T.pMes) ? 'estão sem meta' : fechado ? (T.pMes >= 1 ? 'bateram a meta' : `fecharam em ${pct(T.pMes)} da meta`) : `estão em ${pct(T.pMes)} da meta`;
  A.mostrarBaixar(true);
  A.conteudo(`<div id="telaCap">
  <div class="f-head"><div><div class="eyb">META × DISTRIBUIDORES</div><h1>${esc(`${MESES[m - 1]}/${a}: os distribuidores ${sit}${isFinite(T.pMes) ? ` (${tons(T.real,1)} de ${tons(T.meta,1)})` : ''}`)}</h1><p>Meta × realizado por cliente, marca, malha e semana</p></div>
    <div class="atual">${A.atualizado(FB)}Dados até <b>${A.dataTxt(FB.max)}</b></div></div>
  ${A.faixaAtraso(['vendas','metaDist'])}
  ${avisoSP.length ? `<div class="faixa-atraso">⚠ Venda fora da marca Super Promo nos distribuidores Super Promo (depois de 30/11/2026): ${esc(avisoSP.join(' · '))}. Linha separada, sem meta.</div>` : ''}
  <div class="filtros"><div class="filtros-top"><b>${svg('FILTRO')}Filtros</b></div><div class="t-ctl"><div><span class="lb">Mês</span><select id="mdMes" class="t-sel">${opts}</select></div>
    <div><span class="lb">Visualizar por</span><select id="mdVisao" class="t-sel">${optsV}</select></div>
    <p class="t-nota" style="margin:0 0 8px">Esta tela trabalha com um mês por vez (a meta é mensal e semanal). Os filtros do Farol não se aplicam aqui.</p></div></div>
  ${kpis}
  ${tabela}
  ${cards}
  </div>`);
  ESTADO = {a, m, fx, grupos, porMarca, T, dims, rot1, rot2, mostraPend, vRot};
}
let ESTADO = null;
function excel(){
  const E = ESTADO, d = new Date(), FB = A.fb(), N = '#,##0.0', P = '0.0%', dois_ = E.dims.length > 1;
  const sub = [`ARA Têxtil · Portal Comercial · Visão: ${E.vRot} · Dados até ${A.dataTxt(FB.max)} · Gerado em ${d.toLocaleDateString('pt-BR')} às ${dois(d.getHours())}:${dois(d.getMinutes())}`, 'Semanas de domingo a sábado. Até 30/11/2026 as vendas dos distribuidores Super Promo entram na marca Super Promo. Pend = carteira não faturada (só no mês em aberto).'];
  const row = (r1, r2, o, b, bg) => [{v:r1, b, bg}, ...(dois_ ? [{v:r2, b, bg}] : []), {v:+o.h.lm.toFixed(3), nf:N, bg}, {v:+o.h.lmly.toFixed(3), nf:N, bg}, {v:+o.h.ly.toFixed(3), nf:N, bg}, {v:+o.meta.toFixed(3), nf:N, b, bg},
    ...E.fx.flatMap((s, i) => [{v:+o.prev[i].toFixed(3), nf:N, bg}, {v:+o.rsem[i].toFixed(3), nf:N, bg}]), {v:+o.prevTot.toFixed(3), nf:N, bg}, {v:+o.real.toFixed(3), nf:N, b, bg}, {v:E.mostraPend ? +o.pend.toFixed(3) : null, nf:N, bg},
    {v:isFinite(o.pMes) ? +o.pMes.toFixed(5) : null, nf:P, bg}, {v:isFinite(o.pSem) ? +o.pSem.toFixed(5) : null, nf:P, bg}, {v:+o.falta.toFixed(3), nf:'#,##0.0;[Red]-#,##0.0', bg}];
  const linhas = [];
  E.grupos.forEach(g => { if (!dois_){ linhas.push(row(g.tot.rot, '', g.tot, 0)); return; } linhas.push(row(g.tot.rot, '', g.tot, 1, 'E9EEF4')); g.lista.forEach(o => linhas.push(row('', o.rot, o, 0))); });
  E.porMarca.forEach(o => linhas.push(row('Total ' + o.rot, '', o, 1, 'F3F6F9')));
  linhas.push(row('Total', '', E.T, 1, 'D3E0F8'));
  const cab = [E.rot1, ...(dois_ ? [E.rot2] : []), 'Mês ant.','Mês ant. ano ant.','Mesmo mês ano ant.','Meta do mês', ...E.fx.flatMap(s => [`S${s.sem} Prev`, `S${s.sem} Real`]), 'Total Prev','Total Real','Pend','% Mês','% Sem','Falta (t)'];
  return A.montarXlsx([{aba:'Meta x distribuidores', titulo:`Meta × distribuidores · ${MESES[E.m - 1]}/${E.a} (toneladas)`, sub, cab, larg:[28, ...(dois_ ? [24] : []), 10,12,12,11, ...E.fx.flatMap(() => [8,8]), 10,10,9,9,9,10], linhas}], `Meta_x_Distribuidores_${E.a}-${dois(E.m)}_${A.carimbo()}.xlsx`);
}
A.registrar(COD, {render, excel, excelRot:'Excel (acompanhamento por distribuidor)',
  acao(ac, el){ if (ac === 'mdTabela'){ const b = document.querySelector('.dist-tab-wrap .btn-exp'); if (b) b.click(); } else if (ac === 'mdSemanas'){ ST.semanas = !ST.semanas; render(); } else if (ac === 'mdOrd'){ const k = el.dataset.k; if (ST.ord === k) ST.dir = -ST.dir; else { ST.ord = k; ST.dir = k === 'dist' ? 1 : -1; } render(); } },
  change(ev){ if (ev.target.id === 'mdMes'){ ST.ym = +ev.target.value; render(); } else if (ev.target.id === 'mdVisao'){ ST.visao = ev.target.value; ST.ord = null; render(); } }});
})();
