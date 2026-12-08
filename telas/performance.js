/* Portal Comercial ARA Têxtil · tela Performance (v79) */
(function(){
'use strict';
const A = window.ARA; if (!A) return;
const COD = 'PERFORMANCE';
const {esc, nf, pct, tons, mi, reais, sinal, div, titulo, dois, svg, tip, iTip, corMarca, barrasH, varTxt, MESES, MES3, MES3c} = A;
const ORD_M = {NACIONAL:1, FASHION:2, 'SUPER PROMO':3};
let ST = {comp:'periodo', periodo:'ano'};

function linhas(f, a, meses, cut){
  const FB = A.fb(), out = [];
  meses.forEach(m => (FB.porYm.get(a*100 + m) || []).forEach(r => { if (cut && m === cut.m && r.d > cut.d) return; if (A.passaDim(r, f)) out.push(r); }));
  return out;
}
const S = arr => { let q = 0, v = 0; arr.forEach(r => { q += r.q; v += r.v; }); return {q, v, pm:q ? v / q / 1000 : NaN}; };
const vp = (x, y) => y ? x / y - 1 : NaN;
const pctS = v => isFinite(v) ? (v >= 0 ? '+' : '−') + nf(Math.abs(v) * 100, 1) + '%' : '—';

function render(){
  const FB = A.fb();
  if (!FB){ A.carregando('Carregando a base de vendas…'); A.garantirFB().then(() => { if (A.rotaAtual() === COD) render(); }, e => A.erro('Não foi possível carregar a base de vendas', e)); return; }
  const f = A.fs(), a = f.anos.size ? Math.max(...f.anos) : FB.max.a;
  const mUlt = a < FB.max.a ? 12 : a === FB.max.a ? FB.max.m : 0;
  let meses = [...Array(mUlt)].map((_, i) => i + 1);
  if (ST.periodo === 'filtro' && f.meses.size) meses = meses.filter(m => f.meses.has(m));
  const parcial = a === FB.max.a && meses.includes(FB.max.m), cut = parcial ? {m:FB.max.m, d:FB.max.d} : null;
  const cutP = ST.comp === 'periodo' ? cut : null;
  const mesesAnt = ST.comp === 'cheio' ? [...Array(12)].map((_, i) => i + 1).filter(m => ST.periodo !== 'filtro' || !f.meses.size || f.meses.has(m)) : meses;
  const cur = linhas(f, a, meses, null), ant = linhas(f, a - 1, mesesAnt, cutP);
  const C = S(cur), P = S(ant), dq = C.q - P.q;
  const perTxt = meses.length ? `${MES3c[meses[0] - 1]} a ${parcial ? dois(FB.max.d) + '/' + dois(FB.max.m) : MES3c[meses[meses.length - 1] - 1]}/${a}` : '—';
  const compTxt = ST.comp === 'cheio' ? `${a - 1} cheio` : `mesmo período de ${a - 1}`;
  const ser = meses.map(m => ({m, c:S(linhas(f, a, [m], null)), p:S(linhas(f, a - 1, [m], cutP && m === cutP.m ? cutP : null))}));
  const ult3 = meses.slice(-3), resto = meses.slice(0, -3);
  const tq = ms => vp(S(linhas(f, a, ms, null)).q, S(linhas(f, a - 1, ms, cutP)).q);
  const tRec = tq(ult3), tAnt = resto.length ? tq(resto) : NaN;
  let ac = 0, ap = 0; const acum = ser.map(x => { ac += x.c.q; ap += x.p.q; return vp(ac, ap); });
  const tri = [1,2,3,4].map(t => { const ms = meses.filter(m => Math.ceil(m / 3) === t); if (!ms.length) return null; const c = S(linhas(f, a, ms, null)), p = S(linhas(f, a - 1, ms, cutP)); return {t, ms, c, p, v:vp(c.q, p.q)}; });
  /* primeira venda de cada malha → "Sem base de comparação" */
  const prim = new Map(); FB.vendas.forEach(r => { const x = r.a*10000 + r.m*100 + r.d; if (!prim.has(r.k) || x < prim.get(r.k)) prim.set(r.k, x); });
  const iniComp = (a - 1) * 10000 + (meses[0] || 1) * 100 + 1, semBase = k => (prim.get(k) || 0) > iniComp;
  const fmtPrim = k => { const x = prim.get(k); return x ? `${dois(x % 100)}/${dois(Math.floor(x / 100) % 100)}/${Math.floor(x / 10000)}` : '—'; };
  const gc = new Map(), gp = new Map(); cur.forEach(r => { const o = gc.get(r.k) || {q:0, v:0}; o.q += r.q; o.v += r.v; gc.set(r.k, o); }); ant.forEach(r => { const o = gp.get(r.k) || {q:0, v:0}; o.q += r.q; o.v += r.v; gp.set(r.k, o); });
  const ks = [...new Set([...gc.keys(), ...gp.keys()])];
  const marcas = [...new Set(ks.map(k => k.split('|')[0]))].sort((x, y) => (ORD_M[x] || 9) - (ORD_M[y] || 9));
  const MT = marcas.map(mc => {
    const ml = ks.filter(k => k.startsWith(mc + '|')).map(k => { const c = gc.get(k) || {q:0, v:0}, p = gp.get(k) || {q:0, v:0}; return {k, ml:k.split('|')[1], c, p, sb:semBase(k), dif:c.q - p.q, var:vp(c.q, p.q)}; }).sort((x, y) => y.c.q - x.c.q);
    const c = ml.reduce((s, x) => ({q:s.q + x.c.q, v:s.v + x.c.v}), {q:0, v:0}), p = ml.reduce((s, x) => ({q:s.q + x.p.q, v:s.v + x.p.v}), {q:0, v:0});
    const sem = ml.filter(x => !x.sb), cS = sem.reduce((s, x) => s + x.c.q, 0), pS = sem.reduce((s, x) => s + x.p.q, 0);
    return {mc, ml, c, p, dif:c.q - p.q, var:vp(c.q, p.q), temNovo:ml.some(x => x.sb && x.c.q > 0), varSem:vp(cS, pS), difSem:cS - pS};
  });
  const cc = A.agrupa(cur, 'cli'), cp = A.agrupa(ant, 'cli');
  const ativos = [...cc.keys()], ativosA = [...cp.keys()], novos = ativos.filter(c => !cp.has(c)), sairam = ativosA.filter(c => !cc.has(c));
  const vNov = novos.reduce((s, c) => s + cc.get(c).q, 0), vSai = sairam.reduce((s, c) => s + cp.get(c).q, 0);
  const difC = [...new Set([...ativos, ...ativosA])].map(c => ({c, d:(cc.get(c) || {q:0}).q - (cp.get(c) || {q:0}).q})).sort((x, y) => x.d - y.d);
  const pr = A.agrupa(cur, 'praca'), prA = A.agrupa(ant, 'praca');
  const pracas = [...new Set([...pr.keys(), ...prA.keys()])].filter(k => !/PENDENTE|OUTROS/.test(k)).map(k => ({k, v:vp((pr.get(k) || {q:0}).q, (prA.get(k) || {q:0}).q)})).filter(x => isFinite(x.v)).sort((x, y) => x.v - y.v);

  const card = (cor, ic, rot, val, ks2, cls, ti) => `<div class="kpi" style="border-top-color:${cor}"><div class="kt">${svg(ic)}${rot}${ti ? iTip(ti) : ''}</div><div class="kv ${cls || ''}">${val}</div><div class="ks">${ks2}</div></div>`;
  const kpis = `<div class="kpis">
    ${card('var(--blue)','QTD',`Ano atual (t)`, nf(C.q,0) + ' t', `${mi(C.v)}<br>Preço médio ${reais(C.pm)}/kg`)}
    ${card('#9AA6B2','QTD',ST.comp === 'cheio' ? `${a - 1} cheio (t)` : `Mesmo período ${a - 1} (t)`, nf(P.q,0) + ' t', `${mi(P.v)}<br>Preço médio ${reais(P.pm)}/kg`)}
    ${card(dq < 0 ? 'var(--bad)' : 'var(--ok)','SUBIR','Variação (t)', sinal(dq,0) + ' t', varTxt(C.q, P.q), dq < 0 ? 'bad' : 'ok')}
    ${card(C.v < P.v ? 'var(--bad)' : 'var(--ok)','MOEDA','Variação (R$)', (C.v - P.v < 0 ? '−' : '+') + mi(Math.abs(C.v - P.v)), varTxt(C.v, P.v), C.v < P.v ? 'bad' : 'ok')}
    ${card('#7B61C9','PRECO','Preço médio', reais(C.pm) + '/kg', `${a - 1}: <b>${reais(P.pm)}</b> ${varTxt(C.pm, P.pm)}`, C.pm < P.pm ? 'bad' : 'ok')}
    ${card('var(--warn)','RELOGIO','Tendência recente', pctS(tRec), `Últimos ${ult3.length} meses (${ult3.map(m => MES3c[m - 1].toLowerCase()).join('–')})${resto.length ? `<br>${MES3c[resto[0] - 1]}–${MES3c[resto[resto.length - 1] - 1].toLowerCase()}: <b>${pctS(tAnt)}</b>` : ''}`, isFinite(tRec) ? (tRec >= 0 ? 'ok' : tRec > tAnt ? '' : 'bad') : '', 'Variação do volume nos últimos meses do período contra os mesmos meses do ano anterior.')}
  </div>`;
  const ultS = ser[ser.length - 1];
  const tit = !meses.length ? `Sem vendas em ${a}` : `Vendemos ${pct(Math.abs(vp(C.q, P.q)), 0)} ${dq < 0 ? 'menos' : 'mais'} que ${ST.comp === 'cheio' ? a - 1 + ' cheio' : 'em ' + (a - 1)}${isFinite(tRec) && isFinite(tAnt) && dq < 0 && tRec > tAnt ? ', mas o gap está fechando' : ''}${ultS ? `: ${MESES[ultS.m - 1].toLowerCase()} ${ultS.c.q >= ultS.p.q ? 'já está ' + pct(vp(ultS.c.q, ultS.p.q), 0) + ' acima' : 'está ' + pct(-vp(ultS.c.q, ultS.p.q), 0) + ' abaixo'} do ano passado` : ''}`;
  const evol = `<div class="painel"><h2>Evolução mês a mês · ${a} × ${a - 1}</h2><p class="desc">Toneladas por mês. Pastilhas = variação de ${a} contra ${a - 1}.${parcial && ST.comp === 'periodo' ? ` ${MESES[FB.max.m - 1]} de ${a - 1} comparado até o dia ${FB.max.d}, mesmo recorte de ${a}.` : ''}</p>
    ${A.graf.linhas({cats:ser.map(x => MES3[x.m - 1]), fmt:v => nf(v, 0), series:[{nome:'Ano anterior (' + (a - 1) + ')', cor:'#2F9BFF', vals:ser.map(x => x.p.q), rotulos:'acima'}, {nome:'Ano atual (' + a + ')', cor:'#1B2A8A', vals:ser.map(x => x.c.q), rotulos:'abaixo'}]})}
    ${A.graf.pastilhas(ser.map(x => MES3[x.m - 1]), ser.map(x => vp(x.c.q, x.p.q)), v => pctS(v), false)}</div>`;
  const pAcum = `<div class="painel"><h2>A diferença está ${acum.length > 1 && acum[acum.length - 1] > acum[0] ? 'diminuindo' : 'aumentando'}</h2><p class="desc">Variação acumulada do volume contra ${a - 1}, mês a mês</p>
    ${A.graf.linhas({cats:ser.map(x => MES3[x.m - 1]), largura:560, altura:280, fmt:v => pctS(v), fmtEixo:v => nf(v * 100, 0) + '%', series:[{nome:'Variação acumulada', cor:'#1B2A8A', vals:acum, rotulos:'acima'}], ref:{v:0, rot:'0%', cor:'#9AA6B2', nome:'Igual ao ano anterior'}})}
    ${isFinite(tRec) ? `<span class="destaque-txt ${tRec > tAnt ? 'ok' : 'warn'}">${resto.length ? `${MES3c[resto[0] - 1]}–${MES3c[resto[resto.length - 1] - 1].toLowerCase()}: ${pctS(tAnt)} · ` : ''}${ult3.map(m => MES3c[m - 1].toLowerCase()).join('–')}: ${pctS(tRec)}</span>` : ''}</div>`;
  const pTri = `<div class="painel"><h2>Trimestres</h2><p class="desc">${a} contra ${a - 1} (t)</p><div class="mini-cards" style="grid-template-columns:repeat(2,minmax(0,1fr))">${tri.map(x => !x ? '' : `<div style="border-top-color:${x.v >= 0 ? 'var(--ok)' : 'var(--bad)'}"><small>T${x.t}${x.ms.length < 3 || (parcial && x.ms.includes(FB.max.m)) ? ' (parcial)' : ''}</small><b>${nf(x.c.q,0)} t</b><em>${a - 1}: ${nf(x.p.q,0)} t · <span class="${x.v >= 0 ? 'var-up' : 'var-dn'}">${x.v >= 0 ? '▲' : '▼'} ${pct(Math.abs(x.v),1)}</span></em>
    <div class="qbar" style="height:6px;margin-top:6px"><i style="width:${(div(x.c.q, Math.max(x.c.q, x.p.q)) * 100).toFixed(0)}%;background:#1B2A8A"></i></div><div class="qbar" style="height:6px;margin-top:3px"><i style="width:${(div(x.p.q, Math.max(x.c.q, x.p.q)) * 100).toFixed(0)}%;background:#B9C2CF"></i></div></div>`).join('')}</div></div>`;
  const pMarca = `<div class="painel"><h2>Comparativo por marca</h2><p class="desc">Toneladas · ${a - 1} × ${a}</p>${A.graf.colunas({cats:MT.map(x => titulo(x.mc)), largura:560, altura:280, fmt:v => nf(v,0), series:[{nome:String(a - 1), cor:'#B9C2CF', vals:MT.map(x => x.p.q)}, {nome:String(a), cor:'#1B2A8A', vals:MT.map(x => x.c.q)}]})}
    <p class="t-nota">${MT.map(x => `${titulo(x.mc)} ${pctS(x.var)}`).join(' · ')}</p></div>`;
  const pc = MT.map(x => ({mc:x.mc, p:div(x.c.q, C.q)})), pp = MT.map(x => ({mc:x.mc, p:div(x.p.q, P.q)}));
  const barraP = (arr, rot) => `<div class="qlin"><span><b>${rot}</b></span><span></span></div><div class="qbar" style="height:26px;margin-bottom:12px">${arr.map(x => `<i style="width:${(x.p * 100).toFixed(1)}%;background:${corMarca(x.mc)[0]};color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center" ${tip(titulo(x.mc) + ': ' + pct(x.p,1))}>${x.p > .08 ? pct(x.p,1) : ''}</i>`).join('')}</div>`;
  const ganha = MT.map((x, i) => ({mc:x.mc, d:pc[i].p - pp[i].p})).sort((x, y) => y.d - x.d);
  const pPart = `<div class="painel"><h2>Participação das marcas no volume</h2><p class="desc">% do volume no período</p>${barraP(pp, a - 1)}${barraP(pc, a)}
    <div class="cht-leg">${MT.map(x => `<span><i class="lg-q" style="background:${corMarca(x.mc)[0]}"></i>${esc(titulo(x.mc))}</span>`).join('')}</div>
    ${ganha.length > 1 ? `<p class="t-nota" style="margin-top:8px">${titulo(ganha[0].mc)} ganha participação (${sinal(ganha[0].d * 100,1)} p.p.); ${titulo(ganha[ganha.length - 1].mc)} perde (${sinal(ganha[ganha.length - 1].d * 100,1)} p.p.).</p>` : ''}</div>`;
  const hm = MT.map(x => ({mc:x.mc, vals:meses.map(m => vp(S(cur.filter(r => r.marca === x.mc && r.m === m)).q, S(ant.filter(r => r.marca === x.mc && r.m === m)).q))}));
  const corHm = v => !isFinite(v) ? 'var(--track)' : v >= 0 ? `color-mix(in srgb,#1E8E5A ${Math.min(80, 15 + v * 120).toFixed(0)}%,var(--card))` : `color-mix(in srgb,#D0504A ${Math.min(80, 15 - v * 120).toFixed(0)}%,var(--card))`;
  const pHm = `<div class="painel p-tabela"><h2>Mapa de calor: variação por marca e mês contra ${a - 1} (%)</h2><p class="desc">Vermelho = queda · verde = alta</p><div class="tab-mes-wrap"><table class="tab-mes t-tab hm"><thead><tr><th class="c0">Marca</th>${meses.map(m => `<th>${MES3[m - 1]}</th>`).join('')}</tr></thead><tbody>
    ${hm.map(x => `<tr><td>${esc(titulo(x.mc))}</td>${x.vals.map(v => `<td style="background:${corHm(v)}">${isFinite(v) ? pctS(v) : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  const rkC = MT.flatMap(x => x.ml).filter(x => (x.c.q || x.p.q) && !x.sb).sort((x, y) => x.dif - y.dif), mxR = Math.max(1, ...rkC.map(x => Math.abs(x.dif)));
  const novosM = MT.flatMap(x => x.ml).filter(x => x.sb && x.c.q > 0);
  const pRk = `<div class="painel"><h2>Ranking de retração e crescimento por malha (t)</h2><p class="desc">Diferença de volume contra ${esc(compTxt)}</p>
    <div class="div-bars">${rkC.map(x => `<div class="dv-l"><span class="dv-n">${esc(titulo(x.ml))}</span><span class="dv-t" ${tip(`${titulo(x.ml)} (${titulo(x.k.split('|')[0])})\n${a}: ${tons(x.c.q,1)} · ${a - 1}: ${tons(x.p.q,1)}\nDiferença: ${sinal(x.dif,1)} t (${pctS(x.var)})`)}><span class="dv-neg">${x.dif < 0 ? `<i style="width:${(-x.dif / mxR * 100).toFixed(1)}%"></i>` : ''}</span><span class="dv-pos">${x.dif > 0 ? `<i style="width:${(x.dif / mxR * 100).toFixed(1)}%"></i>` : ''}</span></span><b class="${x.dif < 0 ? 'var-dn' : 'var-up'}">${sinal(x.dif,0)}</b></div>`).join('')}</div>
    ${novosM.length ? `<p class="t-nota" style="margin-top:8px">Sem base de comparação (primeira venda depois do início do período comparado): ${novosM.map(x => `${titulo(x.ml)} (${nf(x.c.q,1)} t; primeira venda ${fmtPrim(x.k)})`).join(', ')}.</p>` : ''}</div>`;
  let gi = 0;
  const corpo = MT.map(x => { gi++; const [c, ct, pp2] = corMarca(x.mc);
    let h = `<tr class="marca grp-h" data-g="pf${gi}" style="--c:${c};--ct:${ct};--p:${pp2}%"><td><span class="seta-g">▾</span>${esc(x.mc)}</td><td>${nf(x.c.q,1)}</td><td>${nf(x.p.q,1)}</td><td class="${x.dif < 0 ? 'neg' : 'pos'}">${sinal(x.dif,1)}</td><td class="${x.var < 0 ? 'neg' : 'pos'}">${pctS(x.var)}</td><td>${nf(x.c.v/1e6,2)}</td><td>${x.c.q ? reais(x.c.v / x.c.q / 1000) : '—'}</td></tr>`;
    if (x.temNovo) h += `<tr class="malha" data-gp="pf${gi}"><td><i>Variação sem produtos novos</i></td><td></td><td></td><td class="${x.difSem < 0 ? 'neg' : 'pos'}">${sinal(x.difSem,1)}</td><td class="${x.varSem < 0 ? 'neg' : 'pos'}">${pctS(x.varSem)}</td><td></td><td></td></tr>`;
    x.ml.forEach(o => { h += `<tr class="malha" data-gp="pf${gi}"><td>${esc(titulo(o.ml))}</td><td>${nf(o.c.q,1)}</td><td>${nf(o.p.q,1)}</td><td class="${o.sb ? '' : o.dif < 0 ? 'neg' : 'pos'}">${o.sb ? '—' : sinal(o.dif,1)}</td><td class="${o.sb ? '' : o.var < 0 ? 'neg' : 'pos'}" ${o.sb ? tip('Primeira venda em ' + fmtPrim(o.k)) : ''}>${o.sb ? '<span class="st-pill nd">Sem base de comparação</span>' : pctS(o.var)}</td><td>${nf(o.c.v/1e6,2)}</td><td>${o.c.q ? reais(o.c.v / o.c.q / 1000) : '—'}</td></tr>`; });
    return h; }).join('');
  const pTab = `<div class="painel p-tabela"><div class="t-head"><div><h2>Comparativo por marca e malha</h2><p class="desc">Toneladas · ${esc(perTxt)} contra ${esc(compTxt)} · clique na marca para recolher</p></div><div class="t-ctl"><button type="button" class="btn-sec btn-xls" data-acao="excelTabela">${svg('XLS')}<span class="txt">Baixar em Excel</span></button></div></div>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab"><thead><tr><th class="c0">Marca e malha</th><th>${a} (t)</th><th>${ST.comp === 'cheio' ? a - 1 + ' cheio' : a - 1} (t)</th><th>Var. (t)</th><th>Var. %</th><th>R$ ${a} (Mi)</th><th>Preço médio</th></tr></thead><tbody>${corpo}
    <tr class="total"><td>Total</td><td>${nf(C.q,1)}</td><td>${nf(P.q,1)}</td><td>${sinal(dq,1)}</td><td>${pctS(vp(C.q, P.q))}</td><td>${nf(C.v/1e6,2)}</td><td>${reais(C.pm)}</td></tr></tbody></table></div></div>`;
  const pCart = `<div class="painel"><h2>Carteira de clientes</h2><p class="desc">${esc(perTxt)} contra ${esc(compTxt)}</p>
    <div class="mini-cards" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div><small>Ativos</small><b>${ativos.length}</b><em>${ativosA.length} em ${a - 1}</em></div><div style="border-top-color:var(--bad)"><small>Deixaram de comprar</small><b>${sairam.length}</b><em>−${nf(vSai,1)} t</em></div><div style="border-top-color:var(--ok)"><small>Novos</small><b>${novos.length}</b><em>+${nf(vNov,1)} t</em></div></div>
    <p class="t-nota"><b>Maiores que saíram:</b> ${sairam.sort((x, y) => cp.get(y).q - cp.get(x).q).slice(0, 4).map(c => `${esc(titulo(c))} (${nf(cp.get(c).q,1)} t)`).join(' · ') || '—'}</p>
    <p class="t-nota"><b>Maiores novos:</b> ${novos.sort((x, y) => cc.get(y).q - cc.get(x).q).slice(0, 3).map(c => `${esc(titulo(c))} (${nf(cc.get(c).q,1)} t)`).join(' · ') || '—'}</p></div>`;
  const quedas = difC.filter(x => x.d < 0).slice(0, 6), altas = difC.filter(x => x.d > 0).slice(-4).reverse();
  const pCli = `<div class="painel"><h2>Maiores quedas e altas por cliente</h2><p class="desc">Diferença de volume (t)</p>${barrasH(quedas.map(x => ({l:titulo(x.c), v:-x.d, c:'#D0504A', txt:sinal(x.d,0) + ' t'})))}<div style="height:10px"></div>${barrasH(altas.map(x => ({l:titulo(x.c), v:x.d, c:'#1E8E5A', txt:sinal(x.d,0) + ' t'})))}</div>`;
  const pPr = `<div class="painel"><h2>Por praça</h2><p class="desc">Variação do volume</p>${barrasH(pracas.map(x => ({l:titulo(x.k), v:Math.abs(x.v), c:x.v < 0 ? '#D0504A' : '#1E8E5A', txt:pctS(x.v)})))}</div>`;
  const fech = ser.filter(x => !(parcial && x.m === FB.max.m)), acima = fech.filter(x => x.c.q > x.p.q).map(x => `${MESES[x.m - 1].toLowerCase()} (${pctS(vp(x.c.q, x.p.q))})`);
  const pior = MT.filter(x => isFinite(x.var)).sort((x, y) => x.var - y.var);
  const sinais = [`Acumulado: <b>${sinal(dq,0)} t (${pctS(vp(C.q, P.q))})</b> contra ${esc(compTxt)}; preço médio ${pctS(vp(C.pm, P.pm))}.`,
    `${acima.length} de ${fech.length} meses fechados acima de ${a - 1}${acima.length ? ': ' + acima.join(', ') : ''}${parcial && ultS ? `; ${MESES[FB.max.m - 1].toLowerCase()} está ${pctS(vp(ultS.c.q, ultS.p.q))} até o dia ${FB.max.d}` : ''}.`,
    isFinite(tRec) && isFinite(tAnt) ? `Nos últimos ${ult3.length} meses a variação é de ${pctS(tRec)}, contra ${pctS(tAnt)} no restante do período: a tendência está ${tRec > tAnt ? 'melhorando' : 'piorando'}.` : '',
    rkC.length ? `Maior queda por malha: <b>${titulo(rkC[0].ml)}</b> (${sinal(rkC[0].dif,0)} t); maior alta: <b>${titulo(rkC[rkC.length - 1].ml)}</b> (${sinal(rkC[rkC.length - 1].dif,0)} t).` : '',
    pior.length > 1 ? `${titulo(pior[0].mc)} é a marca que mais cai (${pctS(pior[0].var)}) e ${titulo(pior[pior.length - 1].mc)} a que ${pior[pior.length - 1].var < 0 ? 'menos cai' : 'mais cresce'} (${pctS(pior[pior.length - 1].var)}).` : ''].filter(Boolean);
  const pSin = `<div class="painel"><h2>Sinais do período</h2><p class="desc">Leitura executiva gerada a partir dos dados e dos filtros</p><ul class="lei">${sinais.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  const ctl = `<div class="faixa-info" style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end"><div><span style="display:block;font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--muted);margin-bottom:6px">COMPARAR COM</span><select id="pfComp" class="t-sel"><option value="periodo"${ST.comp === 'periodo' ? ' selected' : ''}>Mesmo período do ano anterior</option><option value="cheio"${ST.comp === 'cheio' ? ' selected' : ''}>Ano anterior cheio</option></select></div>
    <div><span style="display:block;font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--muted);margin-bottom:6px">PERÍODO</span><select id="pfPer" class="t-sel"><option value="ano"${ST.periodo === 'ano' ? ' selected' : ''}>Acumulado do ano (jan até hoje)</option><option value="filtro"${ST.periodo === 'filtro' ? ' selected' : ''}>Só os meses do filtro</option></select></div>
    <p class="t-nota" style="margin:0;flex:1;min-width:220px">Ano, marca, praça, classificação e tipo de cliente seguem os filtros do portal. Malha com primeira venda depois do início do período comparado aparece como "Sem base de comparação".</p></div>`;
  const perEf = ST.periodo === 'ano' && meses.length ? `<div class="faixa-info" style="margin-top:10px"><b>Período efetivo: ${esc(perTxt)}</b>${parcial ? ` · ${MESES[FB.max.m - 1].toLowerCase()} é parcial e ${ST.comp === 'periodo' ? `comparado até o mesmo dia (${dois(FB.max.d)}/${dois(FB.max.m)}/${a - 1})` : `comparado com ${a - 1} cheio`}` : ''} · No acumulado do ano o filtro de mês não se aplica.</div>` : '';
  A.mostrarBaixar(true);
  A.conteudo(`<div id="telaCap">
  <div class="f-head"><div><div class="eyb">PERFORMANCE</div><h1>${esc(tit)}</h1><p>Volume, preço e mix por marca e malha · ${esc(perTxt)} contra ${esc(compTxt)}</p></div><div class="atual">${A.atualizado(FB)}Dados até <b>${A.dataTxt(FB.max)}</b></div></div>
  ${A.faixaAtraso(['vendas'])}
  ${A.filtrosHTML(ST.periodo === 'ano' ? ['anos','prod','praca','cprod','ccli'] : ['anos','meses','prod','praca','cprod','ccli'], ST.periodo === 'ano' ? '<div class="aviso-filtro">Acumulado do ano: o filtro de mês está desativado nesta tela. Para escolher meses, troque o Período para "Só os meses do filtro".</div>' : '')}
  ${ctl}
  ${perEf}
  ${kpis}
  ${evol}
  <div class="t-grid2">${pAcum}${pTri}</div>
  <div class="t-grid2">${pMarca}${pPart}</div>
  ${pHm}
  <div class="t-grid2">${pRk}${pTab}</div>
  <div class="t-grid3">${pCart}${pCli}${pPr}</div>
  ${pSin}
  <p class="rodape-nota">Comparação ${ST.comp === 'cheio' ? 'com o ano anterior cheio' : 'pelo mesmo período dos dois anos'} · Variação = ${a} ÷ ${a - 1} − 1 · Preço médio = faturamento ÷ kg.</p></div>`);
  ESTADO = {a, MT, compTxt};
}
let ESTADO = null;
function excel(){
  const E = ESTADO, d = new Date(), N = '#,##0.0', P = '0.0%', L = [];
  E.MT.forEach(x => { L.push([{v:x.mc, b:1, bg:(A.XLS_MARCA[x.mc] || ['E9EEF4'])[0]}, {v:+x.c.q.toFixed(3), nf:N, b:1}, {v:+x.p.q.toFixed(3), nf:N, b:1}, {v:+x.dif.toFixed(3), nf:N, b:1}, {v:isFinite(x.var) ? +x.var.toFixed(5) : null, nf:P, b:1}, {v:+(x.c.v/1e6).toFixed(4), nf:'#,##0.00'}]);
    x.ml.forEach(o => L.push([{v:'   ' + titulo(o.ml)}, {v:+o.c.q.toFixed(3), nf:N}, {v:+o.p.q.toFixed(3), nf:N}, {v:o.sb ? null : +o.dif.toFixed(3), nf:N}, {v:o.sb ? 'Sem base de comparação' : isFinite(o.var) ? +o.var.toFixed(5) : null, nf:P}, {v:+(o.c.v/1e6).toFixed(4), nf:'#,##0.00'}])); });
  return A.montarXlsx([{aba:'Marca e malha', titulo:`Performance · ${E.a} contra ${E.compTxt} (toneladas)`, sub:[`Gerado em ${d.toLocaleDateString('pt-BR')}`], cab:['Marca e malha', String(E.a), 'Ano anterior', 'Var. (t)', 'Var. %', `R$ ${E.a} (Mi)`], larg:[30,12,12,12,22,14], linhas:L}], `Performance_${A.carimbo()}.xlsx`);
}
A.registrar(COD, {render, excel, excelRot:'Excel (comparativo por marca e malha)',
  change(ev){ if (ev.target.id === 'pfComp'){ ST.comp = ev.target.value; render(); } else if (ev.target.id === 'pfPer'){ ST.periodo = ev.target.value; render(); } }});
})();
