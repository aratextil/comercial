/* Portal Comercial ARA Têxtil · tela Meta × distribuidores (v78) */
(function(){
'use strict';
const A = window.ARA; if (!A) return;
const COD = 'META_DISTRI';
const {esc, nf, pct, tons, sinal, div, titulo, dois, svg, tip, iTip, MESES} = A;
/* regra Super Promo: até esta data, toda venda dos distribuidores Super Promo entra na marca Super Promo */
const CORTE_SP = 20261130, DIST_SP = new Set(['SUPER PROMO STA CRUZ', 'SUPER PROMO CARUARU', 'SUPER PROMO SANTA CRUZ']);
const ORD_M = {FASHION:1, NACIONAL:2, 'SUPER PROMO':3};
let ST = {ym:null, semanas:true, ord:null, dir:1};

/* semanas de domingo a sábado; S1 = semana do dia 1 */
const semDS = (a, m, d) => Math.floor((d - 1 + new Date(a, m - 1, 1).getDay()) / 7) + 1;
function faixasDS(a, m){ const n = A.diasNoMes(a, m), o = []; for (let d = 1; d <= n; d++){ const s = semDS(a, m, d); if (!o[s - 1]) o[s - 1] = {sem:s, ini:d, fim:d}; o[s - 1].fim = d; } return o; }
function marcaDe(r){ if (DIST_SP.has(r.cmd) && (r.a*10000 + r.m*100 + r.d) <= CORTE_SP) return 'SUPER PROMO'; return r.marca; }
function realPor(ym){
  const FB = A.fb(), mp = new Map(), a = Math.floor(ym / 100), m = ym % 100;
  (FB.porYm.get(ym) || []).forEach(r => { if (!r.cmd) return; const k = r.cmd + '|' + marcaDe(r), o = mp.get(k) || {tot:0, sem:[0,0,0,0,0,0,0]}; o.tot += r.q; o.sem[semDS(a, m, r.d) - 1] += r.q; mp.set(k, o); });
  return mp;
}
const nomeDist = s => titulo(s);

function render(){
  const FB = A.fb(), MB = A.baseCarregada('metaDist');
  if (!FB || !MB){
    A.carregando('Carregando as bases de vendas e de metas dos distribuidores…');
    Promise.all([A.garantirFB(), A.base('metaDist')]).then(() => { if (A.rotaAtual() === COD) render(); }, e => { if (A.rotaAtual() === COD) A.erro('Não foi possível carregar as bases', e); });
    return;
  }
  const meses = [...new Set(MB.rows.map(r => r.ym))].sort((x, y) => y - x);
  if (!ST.ym || !meses.includes(ST.ym)) ST.ym = meses.includes(FB.max.ym) ? FB.max.ym : meses.find(x => x <= FB.max.ym) || meses[0];
  const ym = ST.ym, a = Math.floor(ym / 100), m = ym % 100, fx = faixasDS(a, m), nS = fx.length;
  const fechado = ym < FB.max.ym, corrente = ym === FB.max.ym, diaDados = fechado ? A.diasNoMes(a, m) : corrente ? FB.max.d : 0;
  const semAtual = diaDados ? semDS(a, m, diaDados) : 0;
  const metas = new Map();
  MB.rows.filter(r => r.ym === ym).forEach(r => {
    const k = r.cli + '|' + r.marca, o = metas.get(k) || {meta:0, prev:new Array(nS).fill(0), metaSet:false};
    if (!o.metaSet && isFinite(r.metaMes)){ o.meta = r.metaMes; o.metaSet = true; }
    if (r.nsem >= 1 && r.nsem <= nS && isFinite(r.prev)) o.prev[r.nsem - 1] += r.prev;
    metas.set(k, o);
  });
  const real = realPor(ym), pA = A.parAnt({a, m, ym}), hist = {lm:realPor(pA.ym), lmly:realPor(pA.ym - 100), ly:realPor(ym - 100)};
  const chaves = new Set([...metas.keys(), ...real.keys()]);
  const dists = {}, avisoSP = [];
  chaves.forEach(k => {
    const [dist, marca] = k.split('|'), mt = metas.get(k), rl = real.get(k) || {tot:0, sem:new Array(7).fill(0)};
    const o = {dist, marca, meta:mt ? mt.meta : 0, prev:mt ? mt.prev : new Array(nS).fill(0), real:rl.tot, rsem:rl.sem.slice(0, nS), semMeta:!mt,
      h:{lm:(hist.lm.get(k) || {tot:0}).tot, lmly:(hist.lmly.get(k) || {tot:0}).tot, ly:(hist.ly.get(k) || {tot:0}).tot}};
    if (!mt && DIST_SP.has(dist) && marca !== 'SUPER PROMO' && o.real > 0) avisoSP.push(`${nomeDist(dist)} · ${titulo(marca)}: ${tons(o.real, 2)}`);
    (dists[dist] = dists[dist] || []).push(o);
  });
  const calc = o => { o.prevTot = o.prev.reduce((s, x) => s + x, 0); o.pMes = div(o.real, o.meta); o.pSem = semAtual ? div(o.rsem[semAtual - 1], o.prev[semAtual - 1]) : NaN; o.falta = o.meta - o.real; return o; };
  const somaL = (rot, arr) => calc({rot, meta:arr.reduce((s, x) => s + x.meta, 0), real:arr.reduce((s, x) => s + x.real, 0), prev:[...Array(nS)].map((_, i) => arr.reduce((s, x) => s + x.prev[i], 0)), rsem:[...Array(nS)].map((_, i) => arr.reduce((s, x) => s + x.rsem[i], 0)),
    h:{lm:arr.reduce((s, x) => s + x.h.lm, 0), lmly:arr.reduce((s, x) => s + x.h.lmly, 0), ly:arr.reduce((s, x) => s + x.h.ly, 0)}});
  const grupos = Object.keys(dists).map(d => { const ms = dists[d].map(calc).sort((x, y) => (ORD_M[x.marca] || 9) - (ORD_M[y.marca] || 9)); return {dist:d, marcas:ms, tot:somaL(nomeDist(d), ms)}; });
  const ordPadrao = (x, y) => (x.dist === 'OUTROS') - (y.dist === 'OUTROS') || y.tot.meta - x.tot.meta;
  grupos.sort(ST.ord ? (x, y) => { const k = ST.ord, va = k === 'dist' ? x.dist : x.tot[k], vb = k === 'dist' ? y.dist : y.tot[k]; return (va > vb ? 1 : va < vb ? -1 : 0) * ST.dir || ordPadrao(x, y); } : ordPadrao);
  const todas = grupos.flatMap(g => g.marcas), T = somaL('Total', todas);
  const porMarca = Object.keys(ORD_M).map(mc => somaL(titulo(mc), todas.filter(o => o.marca === mc))).filter(o => o.meta || o.real);

  const pS = semAtual ? div(T.rsem[semAtual - 1], T.prev[semAtual - 1]) : NaN, fs = fx[semAtual - 1];
  const card = (cor, ic, rot, val, ks, ti, cls) => `<div class="kpi" style="border-top-color:${cor}"><div class="kt">${svg(ic)}${rot}${ti ? iTip(ti) : ''}</div><div class="kv ${cls || ''}">${val}</div><div class="ks">${ks}</div></div>`;
  const mM = r => (porMarca.find(x => x.rot === r) || {meta:0}).meta;
  const kpis = `<div class="kpis k5">
    ${card('var(--blue)','ALVO','Meta do mês', tons(T.meta,1), `Fashion ${nf(mM('Fashion'),1)} · Nacional ${nf(mM('Nacional'),1)} · Super Promo ${nf(mM('Super Promo'),1)}`, 'Soma da Meta_Mes_Cliente_Marca_t (meta_distribuidores.xlsx). Inclui a meta da Dry Confort, por isso difere da meta do Farol.')}
    ${card('var(--ok)','QTD','Realizado', tons(T.real,1), `Mês anterior: <b>${tons(T.h.lm,1)}</b> · Ano anterior: <b>${tons(T.h.ly,1)}</b><br>Dados até ${dois(diaDados || 1)}/${dois(m)}`, 'Vendas da base_vendas pela coluna ClienteMetaDist.')}
    ${card('#7B61C9','PCT','Atingimento do mês', isFinite(T.pMes) ? pct(T.pMes,1) : '—', `Previsto até a semana ${semAtual || '—'}: <b>${tons(T.prev.slice(0, semAtual).reduce((s, x) => s + x, 0),1)}</b>`, null, !isFinite(T.pMes) ? '' : T.pMes >= .9 ? 'ok' : T.pMes < .7 ? 'bad' : '')}
    ${card('var(--warn)','CARTEIRA','Falta para a meta', tons(Math.max(0, T.falta),1), T.falta < 0 ? `<b class="var-up">Meta superada em ${tons(-T.falta,1)}</b>` : `${pct(div(T.falta, T.meta),1)} da meta`)}
    ${card('var(--blue)','BARRAS','Atingimento semanal', isFinite(pS) ? pct(pS,1) : '—', fs ? `Semana ${semAtual} (${dois(fs.ini)} a ${dois(fs.fim)}/${dois(m)}): <b>${tons(T.rsem[semAtual - 1],1)}</b> de <b>${tons(T.prev[semAtual - 1],1)}</b>` : 'Mês sem vendas', '% Sem = realizado da semana atual ÷ previsto da semana inteira.')}
  </div>`;

  const ppc = p => !isFinite(p) ? '' : p >= .9 ? 'pp-ok' : p >= .7 ? 'pp-warn' : 'pp-bad';
  const semCols = ST.semanas ? fx.map(s => `<th colspan="2" class="sep">S${s.sem}<br><small>${dois(s.ini)}–${dois(s.fim)}</small></th>`).join('') : '';
  const semSub = ST.semanas ? fx.map(() => '<th class="sep">Prev</th><th>Real</th>').join('') : '';
  const th = (k, t) => `<th data-acao="mdOrd" data-k="${k}" style="cursor:pointer" title="Ordenar">${t}${ST.ord === k ? (ST.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`;
  const lin = (o, cls, attrs, rot) => `<tr class="${cls}"${attrs}><td>${rot}</td><td class="c-l">${o.marca ? esc(titulo(o.marca)) + (o.semMeta ? ` <span class="st-pill warn" ${tip('Venda fora da marca Super Promo depois de 30/11/2026: sem meta. Analise a venda.')}>⚠ sem meta</span>` : '') : ''}</td>
      <td class="sep">${nf(o.h.lm,1)}</td><td>${nf(o.h.lmly,1)}</td><td>${nf(o.h.ly,1)}</td><td class="sep"><b>${nf(o.meta,1)}</b></td>
      ${ST.semanas ? fx.map((s, i) => `<td class="sep">${nf(o.prev[i],1)}</td><td class="${i + 1 > semAtual && !fechado ? 'fut' : ''}">${i + 1 > semAtual && !fechado ? '–' : nf(o.rsem[i],1)}</td>`).join('') : ''}
      <td class="sep">${nf(o.prevTot,1)}</td><td><b>${nf(o.real,1)}</b></td>
      <td class="sep ${ppc(o.pMes)}">${isFinite(o.pMes) ? pct(o.pMes) : 'Sem meta'}</td><td class="${ppc(o.pSem)}">${isFinite(o.pSem) ? pct(o.pSem) : '—'}</td><td class="${o.falta <= 0 ? 'pos' : 'neg'}">${nf(o.falta,1)}</td></tr>`;
  let corpo = '';
  grupos.forEach((g, gi) => {
    corpo += lin({...g.tot, marca:''}, 'marca grp-h', ` data-g="md${gi}" style="--c:var(--blue);--ct:var(--navy3);--p:10%"`, `<span class="seta-g">▾</span><b>${esc(g.tot.rot)}</b>`);
    g.marcas.forEach(o => { corpo += lin(o, 'malha', ` data-gp="md${gi}"`, ''); });
  });
  porMarca.forEach((o, i) => { corpo += lin({...o, marca:''}, 'tot-marca' + (i === 0 ? ' sep-top' : ''), '', `Total ${esc(o.rot)}`); });
  corpo += lin({...T, marca:''}, 'total', '', 'Total');
  const tabela = `<div class="painel p-tabela dist-tab-wrap"><div class="t-head"><div><h2>Acompanhamento por distribuidor · ${MESES[m - 1]}/${a}</h2>
    <p class="desc">Toneladas. Semanas de domingo a sábado (S1 = semana do dia 1). % Sem = realizado da semana ${semAtual || '—'} ÷ previsto da semana inteira. Falta = meta − realizado (negativo = meta superada). Clique no distribuidor para recolher as marcas e no cabeçalho para ordenar.</p></div>
    <div class="t-ctl"><button type="button" class="btn-sec" data-acao="mdSemanas">${ST.semanas ? 'Ocultar semanas' : 'Mostrar semanas'}</button><button type="button" class="btn-sec btn-xls" data-acao="excelTabela">${svg('XLS')}<span class="txt">Baixar em Excel</span></button></div></div>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab md-tab"><thead>
    <tr>${th('dist','Distribuidor')}<th rowspan="2" class="c-l">Marca</th><th colspan="3" class="sep">Histórico</th><th class="sep">Meta</th>${semCols}<th colspan="2" class="sep tot">Total</th><th colspan="3" class="sep tot">Acompanhamento</th></tr>
    <tr><th></th><th class="sep">Mês ant.</th><th>Mês ant. ano ant.</th><th>Mesmo mês ano ant.</th>${th('meta','Mês')}${semSub}<th class="sep tot">Prev</th>${th('real','Real')}${th('pMes','% Mês')}<th class="tot">% Sem</th>${th('falta','Falta (t)')}</tr></thead>
    <tbody>${corpo}</tbody></table></div>
    <p class="t-nota" style="margin-top:8px">Meta conforme planejamento por distribuidor (${tons(T.meta,1)} aqui; o Farol desconta a meta da Dry Confort). Até 30/11/2026, toda venda dos distribuidores Super Promo Santa Cruz e Caruaru entra na marca Super Promo.</p></div>`;
  const cards = `<div class="dist-cards">${grupos.map(g => `<div class="painel no-exp" style="margin-top:0"><h2>${esc(g.tot.rot)}</h2><p class="desc">Meta ${nf(g.tot.meta,1)} t · Real ${nf(g.tot.real,1)} t · <b class="${g.tot.pMes >= .9 ? 'var-up' : 'var-dn'}">${isFinite(g.tot.pMes) ? pct(g.tot.pMes) : '—'}</b></p>
    ${g.marcas.map(o => `<div class="qlin"><span>${esc(titulo(o.marca))}${o.semMeta ? ' ⚠' : ''}</span><span>${nf(o.real,1)} / ${nf(o.meta,1)} t · ${isFinite(o.pMes) ? pct(o.pMes) : 'sem meta'}</span></div>`).join('')}
    <p class="t-nota">Falta: ${nf(g.tot.falta,1)} t · % semana: ${isFinite(g.tot.pSem) ? pct(g.tot.pSem) : '—'}</p></div>`).join('')}<button type="button" class="btn-sec" data-acao="mdTabela" style="justify-content:center">Abrir a tabela completa</button></div>`;
  const opts = meses.map(x => `<option value="${x}"${x === ym ? ' selected' : ''}>${MESES[x % 100 - 1]}/${Math.floor(x / 100)}</option>`).join('');
  const sit = !isFinite(T.pMes) ? 'estão sem meta' : fechado ? (T.pMes >= 1 ? 'bateram a meta' : `fecharam em ${pct(T.pMes)} da meta`) : `estão em ${pct(T.pMes)} da meta`;
  A.mostrarBaixar(true);
  A.conteudo(`<div id="telaCap">
  <div class="f-head"><div><div class="eyb">META × DISTRIBUIDORES</div><h1>${esc(`${MESES[m - 1]}/${a}: os distribuidores ${sit}${isFinite(T.pMes) ? ` (${tons(T.real,1)} de ${tons(T.meta,1)})` : ''}`)}</h1><p>Meta × realizado por distribuidor, marca e semana</p></div>
    <div class="atual">${A.atualizado(FB)}Dados até <b>${A.dataTxt(FB.max)}</b></div></div>
  ${A.faixaAtraso(['vendas','metaDist'])}
  ${avisoSP.length ? `<div class="faixa-atraso">⚠ Venda fora da marca Super Promo nos distribuidores Super Promo (depois de 30/11/2026): ${esc(avisoSP.join(' · '))}. Linha separada, sem meta.</div>` : ''}
  <div class="filtros"><div class="filtros-top"><b>${svg('FILTRO')}Filtros</b></div><div class="t-ctl"><div><span class="lb">Mês</span><select id="mdMes" class="t-sel">${opts}</select></div>
    <p class="t-nota" style="margin:0 0 8px">Esta tela trabalha com um mês por vez (a meta é mensal e semanal). Os demais filtros não se aplicam: a meta é por distribuidor e marca.</p></div></div>
  ${kpis}
  ${tabela}
  ${cards}
  </div>`);
  ESTADO = {a, m, fx, grupos, porMarca, T};
}
let ESTADO = null;
function excel(){
  const E = ESTADO, d = new Date(), FB = A.fb(), N = '#,##0.0', P = '0.0%';
  const sub = [`ARA Têxtil · Portal Comercial · Dados até ${A.dataTxt(FB.max)} · Gerado em ${d.toLocaleDateString('pt-BR')} às ${dois(d.getHours())}:${dois(d.getMinutes())}`, 'Semanas de domingo a sábado. Até 30/11/2026 as vendas dos distribuidores Super Promo entram na marca Super Promo.'];
  const row = (rot, o, b, bg) => [{v:rot, b, bg}, {v:o.marca ? titulo(o.marca) : '', b, bg}, {v:+o.h.lm.toFixed(3), nf:N, bg}, {v:+o.h.lmly.toFixed(3), nf:N, bg}, {v:+o.h.ly.toFixed(3), nf:N, bg}, {v:+o.meta.toFixed(3), nf:N, b, bg},
    ...E.fx.flatMap((s, i) => [{v:+o.prev[i].toFixed(3), nf:N, bg}, {v:+o.rsem[i].toFixed(3), nf:N, bg}]), {v:+o.prevTot.toFixed(3), nf:N, bg}, {v:+o.real.toFixed(3), nf:N, b, bg},
    {v:isFinite(o.pMes) ? +o.pMes.toFixed(5) : null, nf:P, bg}, {v:isFinite(o.pSem) ? +o.pSem.toFixed(5) : null, nf:P, bg}, {v:+o.falta.toFixed(3), nf:'#,##0.0;[Red]-#,##0.0', bg}];
  const linhas = [];
  E.grupos.forEach(g => { linhas.push(row(g.tot.rot, {...g.tot, marca:''}, 1, 'E9EEF4')); g.marcas.forEach(o => linhas.push(row('', o, 0))); });
  E.porMarca.forEach(o => linhas.push(row('Total ' + o.rot, {...o, marca:''}, 1, 'F3F6F9')));
  linhas.push(row('Total', {...E.T, marca:''}, 1, 'D3E0F8'));
  const cab = ['Distribuidor','Marca','Mês ant.','Mês ant. ano ant.','Mesmo mês ano ant.','Meta do mês', ...E.fx.flatMap(s => [`S${s.sem} Prev`, `S${s.sem} Real`]), 'Total Prev','Total Real','% Mês','% Sem','Falta (t)'];
  return A.montarXlsx([{aba:'Meta x distribuidores', titulo:`Meta × distribuidores · ${MESES[E.m - 1]}/${E.a} (toneladas)`, sub, cab, larg:[28,13,10,12,12,11, ...E.fx.flatMap(() => [8,8]), 10,10,9,9,10], linhas}], `Meta_x_Distribuidores_${E.a}-${dois(E.m)}_${A.carimbo()}.xlsx`);
}
A.registrar(COD, {render, excel, excelRot:'Excel (acompanhamento por distribuidor)',
  acao(ac, el){ if (ac === 'mdTabela'){ const b = document.querySelector('.dist-tab-wrap .btn-exp'); if (b) b.click(); } else if (ac === 'mdSemanas'){ ST.semanas = !ST.semanas; render(); } else if (ac === 'mdOrd'){ const k = el.dataset.k; if (ST.ord === k) ST.dir = -ST.dir; else { ST.ord = k; ST.dir = k === 'dist' ? 1 : -1; } render(); } },
  change(ev){ if (ev.target.id === 'mdMes'){ ST.ym = +ev.target.value; render(); } }});
})();
