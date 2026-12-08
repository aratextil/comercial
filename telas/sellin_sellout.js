/* Portal Comercial ARA Têxtil · tela Sell-in × Sell-out (v79) */
(function(){
'use strict';
const A = window.ARA; if (!A) return;
const COD = 'SELLIN_SELLOUT';
const {esc, nf, pct, tons, sinal, div, titulo, dois, svg, tip, iTip, MESES, MES3c} = A;
const rs = v => 'R$ ' + nf(v, 2), rsMi = v => 'R$ ' + nf(v / 1e6, 2) + ' Mi', rsMil = v => 'R$ ' + nf(v / 1e3, 1) + ' mil';
let EV = {dist:'__T', visao:'mensal', off:0};
const JAN = 13;

function render(){
  const FB = A.fb(), SO = A.baseCarregada('sellout');
  if (!FB || !SO){
    A.carregando('Carregando as bases de vendas e de sell-out…');
    Promise.all([A.garantirFB(), A.base('sellout')]).then(() => { if (A.rotaAtual() === COD) render(); }, e => { if (A.rotaAtual() === COD) A.erro('Não foi possível carregar as bases', e); });
    return;
  }
  const f = A.fs(), P = A.paresSel(f), Pset = new Set(P.map(p => p.ym));
  const dists = [...new Set(SO.rows.map(r => r.dist))].sort();
  /* sell-in por distribuidor e semana (segunda a domingo, cortada no mês) */
  const si = new Map(), siR = new Map();
  P.forEach(p => (FB.porYm.get(p.ym) || []).forEach(r => {
    if (!r.cmd || !dists.includes(r.cmd) || !A.passaDim(r, f)) return;
    const k = r.cmd + '|' + (p.ym * 100 + A.semanaDoDia(p.a, p.m, r.d)); si.set(k, (si.get(k) || 0) + r.q); siR.set(k, (siR.get(k) || 0) + r.v);
  }));
  const rows = SO.rows.filter(r => Pset.has(r.ym));
  const semanas = [...new Set(rows.map(r => r.key))].sort((x, y) => x - y);
  const semAtiva = new Set(rows.filter(r => r.ativo).map(r => r.key));
  const ultAtiva = semanas.filter(k => semAtiva.has(k)).pop() || 0;
  const hj = new Date(), keyHoje = (hj.getFullYear()*100 + hj.getMonth() + 1) * 100 + A.semanaDoDia(hj.getFullYear(), hj.getMonth() + 1, hj.getDate());
  const semPeriodo = semanas.filter(k => k <= Math.max(ultAtiva, keyHoje));
  const D = dists.map(d => {
    const rr = rows.filter(r => r.dist === d), lanc = rr.filter(r => r.ativo && r.key <= ultAtiva);
    let siL = 0, siT = 0, siV = 0; lanc.forEach(r => { siL += si.get(d + '|' + r.key) || 0; });
    semanas.filter(k => k <= ultAtiva).forEach(k => { siT += si.get(d + '|' + k) || 0; siV += siR.get(d + '|' + k) || 0; });
    const soT = lanc.reduce((s, r) => s + r.so_t, 0), soV = lanc.reduce((s, r) => s + r.so_r, 0), rec = rr.filter(r => r.key <= ultAtiva).reduce((s, r) => s + r.rec, 0);
    const faltam = rr.filter(r => !r.ativo && r.key <= ultAtiva).map(r => `${dois(r.ini)}–${dois(r.fim)}/${dois(r.m)}`);
    return {d, siT, siL, siV, soT, soV, rec, conv:div(soT, siL), pRec:div(rec, siV), saldo:siV - rec, faltam};
  }).filter(o => o.siT || o.soT || o.rec);
  const T = D.reduce((t, o) => { ['siT','siL','siV','soT','soV','rec'].forEach(k => t[k] += o[k]); return t; }, {siT:0, siL:0, siV:0, soT:0, soV:0, rec:0});
  T.conv = div(T.soT, T.siL); T.pRec = div(T.rec, T.siV); T.saldo = T.siV - T.rec;
  const ultTxt = ultAtiva ? (() => { const r = rows.find(x => x.key === ultAtiva); return `${dois(r.fim)}/${dois(r.m)}/${r.a}`; })() : '—';
  const semDados = semPeriodo.filter(k => !semAtiva.has(k)).map(k => { const r = rows.find(x => x.key === k); return r ? `${dois(r.ini)}–${dois(r.fim)}/${dois(r.m)}` : ''; }).filter(Boolean);
  const parciais = D.filter(o => o.faltam.length);

  const card = (cor, ic, rot, val, ks, cls, ti) => `<div class="kpi" style="border-top-color:${cor}"><div class="kt">${svg(ic)}${rot}${ti ? iTip(ti) : ''}</div><div class="kv ${cls || ''}">${val}</div><div class="ks">${ks}</div></div>`;
  const kpis = `<div class="kpis k7">
    ${card('#1F5FD1','QTD','Sell-in (t)', tons(T.siT,2), `Compras dos distribuidores até ${ultTxt.slice(0,5)}<br>Nas semanas com sell-out: <b>${nf(T.siL,2)}</b>`, '', 'Vendas da fat_Vendas (coluna DistribuidorAbrev) até a última semana com sell-out lançado. A conversão usa só as semanas em que o sell-out de cada distribuidor foi lançado (status Ativo).')}
    ${card('var(--ok)','SUBIR','Sell-out (t)', tons(T.soT,2), 'Vendas das lojas<br>Semanas lançadas')}
    ${card('#7B61C9','PCT','Conversão', isFinite(T.conv) ? pct(T.conv,1) : '—', `sell-out ÷ sell-in das semanas lançadas<br>${nf(T.soT,1)} ÷ ${nf(T.siL,1)} t`, isFinite(T.conv) ? (T.conv >= 1 ? 'ok' : T.conv >= .9 ? '' : 'bad') : '')}
    ${card('#1F5FD1','MOEDA','Sell-in (R$)', rsMi(T.siV), rs(T.siV))}
    ${card('var(--ok)','MOEDA','Sell-out (R$)', rsMi(T.soV), rs(T.soV))}
    ${card('var(--warn)','CARTEIRA','Recebimento', rsMi(T.rec), rs(T.rec), '', 'Recebimento conta sempre, mesmo em semana Inativa.')}
    ${card('var(--blue)','BARRAS','% Recebido', isFinite(T.pRec) ? pct(T.pRec,1) : '—', T.saldo > 0 ? `Falta receber: <b class="var-dn">${rsMil(T.saldo)}</b>` : `Recebido acima do sell-in: <b class="var-up">${rsMil(-T.saldo)}</b>`, isFinite(T.pRec) ? (T.pRec >= 1 ? 'ok' : '') : '')}
  </div>`;

  const status = o => !o.siV ? '<span class="st-pill nd">Sem faturamento</span>' : o.saldo > 0 ? `<span class="st-pill bad">A receber: R$ ${nf(o.saldo,0)}</span>` : '<span class="st-pill ok">Adiantado/Quitado</span>';
  const tab = `<div class="painel p-tabela"><div class="t-head"><div><h2>Sell-in × Sell-out por distribuidor</h2><p class="desc">Toneladas e reais · semanas lançadas de cada distribuidor (até ${ultTxt})</p></div>
    <div class="t-ctl"><button type="button" class="btn-sec btn-xls" data-acao="excelTabela">${svg('XLS')}<span class="txt">Baixar em Excel</span></button></div></div>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab"><thead><tr><th class="c0">Distribuidor</th><th>Sell-in (t)</th><th>Sell-out (t)</th><th>Conversão</th><th>Sell-in (R$)</th><th>Sell-out (R$)</th><th>Recebido (R$)</th><th>% Receb. × Sell-in</th><th>Saldo a receber (R$)</th><th class="c-l">Status</th></tr></thead><tbody>
    ${D.map(o => `<tr class="${!o.siV ? '' : o.saldo > 0 ? 'pp-bad' : 'pp-ok'}"><td>${esc(titulo(o.d))}${o.faltam.length ? ` <span class="st-pill warn" ${tip('Sell-out não lançado (Inativo) em: ' + o.faltam.join(', ') + '\nA conversão considera só as semanas lançadas; o recebimento conta sempre.')}>⚠ parcial</span>` : ''}</td>
      <td>${nf(o.siT,2)}</td><td>${nf(o.soT,2)}</td><td ${tip(`Sell-out ${tons(o.soT,2)} ÷ sell-in das semanas lançadas ${tons(o.siL,2)}`)}>${isFinite(o.conv) ? pct(o.conv) : '—'}</td><td>${nf(o.siV,2)}</td><td>${nf(o.soV,2)}</td><td>${nf(o.rec,2)}</td><td>${isFinite(o.pRec) ? pct(o.pRec,1) : '—'}</td><td class="${o.saldo > 0 ? 'neg' : 'pos'}">${nf(o.saldo,2)}</td><td class="c-l">${status(o)}</td></tr>`).join('')}
    <tr class="total"><td>Total</td><td>${nf(T.siT,2)}</td><td>${nf(T.soT,2)}</td><td>${isFinite(T.conv) ? pct(T.conv) : '—'}</td><td>${nf(T.siV,2)}</td><td>${nf(T.soV,2)}</td><td>${nf(T.rec,2)}</td><td>${isFinite(T.pRec) ? pct(T.pRec,1) : '—'}</td><td>${nf(T.saldo,2)}</td><td class="c-l">${status(T)}</td></tr></tbody></table></div>
    <p class="t-nota" style="margin-top:8px">Saldo a receber = sell-in − recebimentos do período; não equivale à inadimplência sem conciliação de títulos. Sell-in e saldo: todas as semanas até a última lançada. Conversão: só as semanas em que o sell-out do distribuidor foi lançado (⚠ = alguma semana Inativa). Recebimento conta sempre.</p></div>`;

  const ord = D.filter(o => isFinite(o.conv)).sort((x, y) => y.conv - x.conv), mx = Math.max(2, ...ord.map(o => o.conv));
  const conv = `<div class="painel"><h2>Conversão sell-out ÷ sell-in por distribuidor</h2><p class="desc">Semanas lançadas · linha laranja = 100% (vendeu o que comprou)</p>
    <div class="hb">${ord.map(o => `<span class="l">${esc(titulo(o.d))}</span><span class="tr" ${tip(`${titulo(o.d)}\nSell-out ${tons(o.soT,2)} ÷ sell-in das semanas lançadas ${tons(o.siL,2)} = ${pct(o.conv,1)}`)}><span class="bx" style="position:relative"><i class="fi" style="width:${(Math.min(o.conv, mx) / mx * 100).toFixed(1)}%;background:${o.conv >= 1 ? '#1B2A8A' : '#7FA7E8'};${o.faltam.length ? 'background-image:repeating-linear-gradient(135deg,rgba(255,255,255,.45) 0 4px,transparent 4px 8px)' : ''}"></i><i style="position:absolute;top:-4px;bottom:-4px;left:${(100 / mx).toFixed(1)}%;border-left:2px dashed #E07A1F"></i></span><span class="v">${pct(o.conv)}${o.faltam.length ? ' ⚠' : ''}</span></span>`).join('')}</div></div>`;

  /* posição de estoque: em cada distribuidor vale o ÚLTIMO estoque informado dentro do período filtrado (até a semana de hoje).
     Estoque é posição, não se soma entre semanas. Zero informado vale; célula vazia = sem medição. */
  const estD = dists.map(d => {
    const rr = SO.rows.filter(r => r.dist === d && Pset.has(r.ym) && r.ativo && r.est != null && r.key <= keyHoje).sort((x, y) => x.key - y.key), r = rr[rr.length - 1]; if (!r) return null;
    const ant = A.parAnt({a:r.a, m:r.m, ym:r.ym}), vendAnt = SO.rows.filter(x => x.dist === d && x.ym === ant.ym && x.ativo).reduce((s, x) => s + x.so_t, 0);
    const metaCol = r.metaEst != null, meta = metaCol ? r.metaEst : vendAnt * 1.5;
    return {d, est:r.est, data:`${dois(r.fim)}/${dois(r.m)}`, key:r.key, vendAnt, meta, pMeta:div(r.est, meta), cob:div(r.est, vendAnt), metaCol};
  }).filter(Boolean);
  const ET = estD.reduce((t, o) => { t.est += o.est; t.vendAnt += o.vendAnt; t.meta += o.meta; return t; }, {est:0, vendAnt:0, meta:0}); ET.pMeta = div(ET.est, ET.meta); ET.cob = div(ET.est, ET.vendAnt);
  const keyMax = Math.max(0, ...estD.map(o => o.key));
  const ppM = p => !isFinite(p) ? '' : p <= 1.2 ? 'pp-ok' : p <= 2 ? 'pp-warn' : 'pp-bad';
  const pos = `<div class="painel p-tabela"><h2>Posição de estoque dos distribuidores</h2><p class="desc">Último estoque informado de cada distribuidor no período filtrado (estoque é posição: não soma as semanas) · meta = META ESTOQUE da mesma semana ou 1,5 × vendas do mês anterior</p>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab"><thead><tr><th class="c0">Distribuidor</th><th>Vendas mês ant. (t)</th><th>Estoque atual (t)</th><th>Meta de estoque (t)</th><th>% da meta</th><th>Cobertura (meses)</th></tr></thead><tbody>
    ${estD.map(o => `<tr><td>${esc(titulo(o.d))}</td><td>${nf(o.vendAnt,2)}</td><td>${nf(o.est,2)}${o.key < keyMax ? ` <span class="st-pill nd">${o.data}</span>` : ''}</td><td ${tip(o.metaCol ? 'Meta da coluna META ESTOQUE' : `1,5 × ${tons(o.vendAnt,2)}`)}>${nf(o.meta,2)}</td><td class="${ppM(o.pMeta)}">${isFinite(o.pMeta) ? pct(o.pMeta) : '—'}</td><td class="${o.cob > 3 ? 'pp-bad' : ''}">${isFinite(o.cob) ? nf(o.cob,1) : '—'}</td></tr>`).join('')}
    <tr class="total"><td>Total</td><td>${nf(ET.vendAnt,2)}</td><td>${nf(ET.est,2)}</td><td>${nf(ET.meta,2)}</td><td>${isFinite(ET.pMeta) ? pct(ET.pMeta) : '—'}</td><td>${isFinite(ET.cob) ? nf(ET.cob,1) : '—'}</td></tr></tbody></table></div></div>`;

  const sw = semPeriodo.map(k => { const r = rows.find(x => x.key === k), at = rows.filter(x => x.key === k && x.ativo);
    let siW = 0; dists.forEach(d => siW += si.get(d + '|' + k) || 0);
    const soW = at.length ? at.reduce((s, x) => s + x.so_t, 0) : null; let siA = 0; at.forEach(x => siA += si.get(x.dist + '|' + k) || 0);
    return {rot:`${dois(r.ini)}–${dois(r.fim)}/${dois(r.m)}`, si:siW, so:soW, conv:soW != null ? div(soW, siA) : null}; });
  const semanal = `<div class="painel"><h2>Sell-in × Sell-out por semana (t)</h2><p class="desc">Semanas de segunda a domingo, cortadas na virada do mês · sem barra de sell-out = aguardando lançamento</p>
    ${A.graf.colunas({cats:sw.map(x => x.rot), largura:640, altura:290, fmt:v => nf(v,1), series:[{nome:'Sell-in', cor:'#1B2A8A', vals:sw.map(x => x.si)}, {nome:'Sell-out', cor:'#7FB3F0', vals:sw.map(x => x.so)}],
      linhas:[{nome:'Conversão', cor:'#E07A1F', vals:sw.map(x => x.conv), fmt:v => pct(v)}]})}
    ${semDados.length ? `<p class="t-nota">Aguardando lançamento: ${esc(semDados.join(', '))}</p>` : ''}</div>`;

  const L = [];
  L.push(`Nas semanas lançadas, as lojas venderam <b>${tons(T.soT,1)}</b> e compraram <b>${tons(T.siL,1)}</b>: conversão de <b>${isFinite(T.conv) ? pct(T.conv) : '—'}</b>.`);
  const convAlta = ord.filter(o => o.conv > 1.2), altoEst = d => estD.find(e => e.d === d && e.cob > 3);
  if (convAlta.length) L.push(`${convAlta.map(o => `${titulo(o.d)} (${pct(o.conv)})`).join(', ')} vendem mais do que compram${convAlta.some(o => altoEst(o.d)) ? `, mas têm ${convAlta.filter(o => altoEst(o.d)).map(o => `${titulo(o.d)} ${nf(altoEst(o.d).cob,1)} meses`).join(' e ')} de estoque` : ''}.`);
  const baixa = ord.filter(o => o.conv < .8); if (baixa.length) L.push(`${baixa.map(o => `${titulo(o.d)} vendeu ${pct(o.conv)} do que comprou${estD.find(e => e.d === o.d) ? ` e está com ${nf(estD.find(e => e.d === o.d).cob,1)} meses de estoque` : ''}`).join('; ')}.`);
  if (parciais.length) L.push(`${parciais.map(o => titulo(o.d)).join(', ')} ${parciais.length > 1 ? 'estão' : 'está'} com sell-out não lançado em alguma semana: confirme o lançamento antes de ler a conversão.`);
  const aRec = D.filter(o => o.saldo > 0).sort((x, y) => y.saldo - x.saldo);
  if (T.saldo > 0) L.push(`Falta receber <b>${rsMil(T.saldo)}</b> no saldo líquido${aRec.length ? `, concentrado em ${aRec.slice(0, 3).map(o => `${titulo(o.d)} (${rsMil(o.saldo)})`).join(', ')}` : ''}; os adiantados de outros distribuidores não compensam a cobrança.`);
  const leit = `<div class="painel"><h2>Leitura executiva</h2><p class="desc">Gerada a partir dos dados e dos filtros</p><ul class="lei" style="columns:1">${L.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  const legenda = `<div class="painel no-exp" style="padding:10px 16px"><div class="cht-leg" style="margin:0"><b style="color:var(--ink)">Legenda do status:</b><span><span class="st-pill bad">A receber</span> existe saldo pendente de recebimento</span><span><span class="st-pill ok">Adiantado/Quitado</span> recebido igual ou superior ao sell-in</span><span><span class="st-pill nd">Sem faturamento</span> não houve sell-in no período</span><span><span class="st-pill warn">⚠ parcial</span> sell-out não lançado (Inativo) em alguma semana</span></div></div>`;

  const per = A.rotuloPeriodo(P);
  const tit = isFinite(T.conv) ? `Nas semanas lançadas, as lojas giraram ${pct(T.conv)} do que compraram${T.saldo > 0 ? ` e o saldo a receber é de ${rsMil(T.saldo)}` : ' e o recebimento cobre o sell-in'}` : `${per}: sem sell-out lançado`;
  const avisos = [];
  if (semDados.length || parciais.length) avisos.push(`Sell-out lançado até ${ultTxt}.${semDados.length ? ` Sem dados (aguardando lançamento): ${semDados.join(', ')}.` : ''}${parciais.length ? ` ${parciais.map(o => `${titulo(o.d)} sem sell-out em ${o.faltam.join(', ')}`).join('; ')}: a conversão considera só as semanas lançadas.` : ''}`);
  if (SO.avisos.length) avisos.push('Status vazio ou diferente de Ativo/Inativo, tratado como Inativo: ' + SO.avisos.slice(0, 6).join('; ') + (SO.avisos.length > 6 ? ` e mais ${SO.avisos.length - 6}` : '') + '.');
  A.mostrarBaixar(true);
  A.conteudo(`<div id="telaCap">
  <div class="f-head"><div><div class="eyb">SELL-IN × SELL-OUT</div><h1>${esc(tit)}</h1><p>Compras dos distribuidores, vendas das lojas e recebimentos · ${esc(per)}</p></div>
    <div class="atual">${A.atualizado(SO)}Sell-out lançado até <b>${ultTxt}</b></div></div>
  ${A.faixaAtraso(['vendas','sellout'])}
  ${avisos.map(t => `<div class="faixa-atraso">⚠ ${esc(t)}</div>`).join('')}
  ${A.filtrosHTML(['anos','meses','prod','praca','cprod','ccli'], '<div class="aviso-filtro">Marca, praça, classificação e tipo de cliente valem só para o sell-in. Sell-out, recebimento e estoque não têm esses campos. O sell-out é semanal: o filtro de dia não se aplica.</div>')}
  ${kpis}
  ${tab}
  <div class="t-grid2">${conv}${pos}</div>
  <div class="t-grid2">${semanal}${leit}</div>
  ${legenda}
  ${painelEvolucao(SO)}
  <p class="rodape-nota">Conversão = sell-out ÷ sell-in · Cobertura = estoque atual ÷ vendas do mês anterior · Estoque: último lançamento Ativo de cada distribuidor · Status Ativo com sell-out 0 = loja não vendeu; Inativo ou vazio = dado não recebido. Sell-out, estoque e meta de estoque já vêm em toneladas na planilha. Estoque e meta de estoque são posição: com várias semanas ou o mês inteiro filtrado, vale o último valor informado de cada distribuidor (não se somam as semanas).</p></div>`);
  ESTADO = {D, T, estD, per};
}
let ESTADO = null;

/* ---------- evolução do estoque (filtros próprios: distribuidor e visão) ---------- */
function serieEstoque(SO){
  const dists = [...new Set(SO.rows.map(r => r.dist))].sort();
  const semanas = [...new Set(SO.rows.filter(r => r.ativo && r.est != null).map(r => r.key))].sort((x, y) => x - y);
  const val = new Map(); SO.rows.forEach(r => { if (r.ativo && r.est != null) val.set(r.dist + '|' + r.key, r); });
  const metaMes = (d, ym) => { const c = SO.rows.filter(r => r.dist === d && r.ym === ym && r.metaEst != null).sort((x, y) => x.key - y.key).pop(); if (c) return c.metaEst; const ant = A.parAnt({a:Math.floor(ym/100), m:ym%100, ym}); const v = SO.rows.filter(r => r.dist === d && r.ym === ant.ym && r.ativo).reduce((s, r) => s + r.so_t, 0); return v ? v * 1.5 : null; };
  return {dists, semanas, val, metaMes};
}
function suspeito(vals, i){ const v = vals[i], p = vals[i - 1], n = vals[i + 1]; if (v == null) return false; const j = (x, b) => x != null && b > 0 && Math.abs(x - b) / b > .5; return (p != null ? j(v, p) : false) && (n != null ? j(v, n) : p != null); }
function painelEvolucao(SO){
  const S = serieEstoque(SO), dSel = EV.dist === '__T' || S.dists.includes(EV.dist) ? EV.dist : '__T';
  const lbl = k => { const ym = Math.floor(k / 100), a = Math.floor(ym / 100), m = ym % 100, s = A.semanasMes(a, m).find(x => x.sem === k % 100) || {ini:1, fim:1}; return {rot:`${dois(s.ini)}${s.fim !== s.ini ? '–' + dois(s.fim) : ''}/${dois(m)}`, ym}; };
  const valD = (d, k) => { const r = S.val.get(d + '|' + k); return r ? r.est : null; };
  let pts = [], msg = '';
  if (EV.visao === 'semanal'){
    pts = S.semanas.map(k => { const L = lbl(k); let v = null, falt = [];
      if (dSel === '__T'){ let s = 0, n = 0; S.dists.forEach(d => { const x = valD(d, k); if (x != null){ s += x; n++; } else falt.push(d); }); v = n ? s : null; }
      else v = valD(dSel, k);
      return {k, rot:L.rot, ym:L.ym, v, parcial: dSel === '__T' && falt.length && v != null, falt}; });
  } else {
    const yms = [...new Set(S.semanas.map(k => Math.floor(k / 100)))].sort((x, y) => x - y);
    pts = yms.map(ym => { const ks = S.semanas.filter(k => Math.floor(k / 100) === ym); let v = null, falt = [], ref = '';
      const ultD = d => { for (let i = ks.length - 1; i >= 0; i--){ const x = valD(d, ks[i]); if (x != null) return {x, k:ks[i]}; } return null; };
      if (dSel === '__T'){ let s = 0, n = 0; S.dists.forEach(d => { const u = ultD(d); if (u){ s += u.x; n++; } else falt.push(d); }); v = n ? s : null; ref = 'último lançamento de cada distribuidor no mês'; }
      else { const u = ultD(dSel); if (u){ v = u.x; ref = 'semana ' + lbl(u.k).rot; } }
      return {k:ym, rot:`${MES3c[ym % 100 - 1]}/${String(Math.floor(ym / 100)).slice(2)}`, ym, v, parcial: dSel === '__T' && falt.length && v != null, falt, ref}; });
  }
  const hj = new Date(), a0 = hj.getFullYear(), m0 = hj.getMonth() + 1, s0 = A.semanasMes(a0, m0).find(x => hj.getDate() >= x.ini && hj.getDate() <= x.fim);
  const k0 = (a0*100 + m0)*100 + (s0 ? s0.sem : 1), tem0 = dSel === '__T' ? S.dists.some(d => valD(d, k0) != null) : valD(dSel, k0) != null;
  const ultPt = [...pts].reverse().find(p => p.v != null);
  if (!tem0 && s0 && ultPt) msg = `Semana de ${dois(s0.ini)} a ${dois(s0.fim)}/${dois(m0)} ainda sem lançamento · mostrando ${ultPt.rot}`;
  const n = pts.length, win = EV.visao === 'semanal' ? JAN : 12, maxOff = Math.max(0, n - win);
  EV.off = Math.min(Math.max(0, EV.off), maxOff); const ini = Math.max(0, n - win - EV.off), vis = pts.slice(ini, ini + win);
  const vals = vis.map(p => p.v), flags = vis.map((p, i) => dSel !== '__T' && EV.visao === 'semanal' && suspeito(vals, i));
  const meta = vis.map(p => { if (dSel === '__T'){ let s = 0, ok = false; S.dists.forEach(d => { const x = S.metaMes(d, p.ym); if (x != null){ s += x; ok = true; } }); return ok ? s : null; } return S.metaMes(dSel, p.ym); });
  const todos = [...vals, ...meta].filter(v => v != null);
  const sel = vis.filter(p => p.v != null), ult = sel[sel.length - 1], pri = sel[0];
  const det = ult ? {atual:ult.v, var:pri ? ult.v - pri.v : NaN, varP:pri ? div(ult.v - pri.v, pri.v) : NaN, meta:meta[vis.indexOf(ult)]} : null;
  const opts = `<option value="__T"${dSel === '__T' ? ' selected' : ''}>Total dos distribuidores</option>${S.dists.map(d => `<option value="${esc(d)}"${d === dSel ? ' selected' : ''}>${esc(titulo(d))}</option>`).join('')}`;
  const graf = !todos.length ? '<p class="desc">Sem estoque lançado.</p>' : A.graf.linhas({cats:vis.map(p => p.rot), largura:1100, altura:320, fmt:v => nf(v,1), escala:A.graf.escala(Math.min(...todos), Math.max(...todos), false),
    series:[{nome:'Estoque' + (dSel === '__T' ? ' (total)' : ''), cor:'#1B2A8A', vals, rotulos:'acima', larg:2.8}, {nome:'Meta de estoque', cor:'#E07A1F', vals:meta, tracejada:true, marcador:false}],
    tip:(i, j) => { const p = vis[i]; return j === 0 ? `${p.rot}${p.ref ? ' · ' + p.ref : ''}\nEstoque: ${tons(p.v,1)}${meta[i] != null ? `\nMeta: ${tons(meta[i],1)}` : ''}${p.parcial ? `\n⚠ parcial: sem lançamento de ${p.falt.map(titulo).join(', ')}` : ''}${flags[i] ? '\n⚠ variação maior que 50% em relação às semanas vizinhas: confira o valor' : ''}` : `${p.rot}\nMeta de estoque: ${tons(meta[i],1)}`; }});
  const alertas = vis.map((p, i) => flags[i] ? `${p.rot}: ${tons(p.v,1)}` : null).filter(Boolean), parc = vis.filter(p => p.parcial).map(p => p.rot);
  return `<div class="painel" id="evEst"><div class="t-head"><div><h2>Evolução do estoque ${dSel === '__T' ? 'dos distribuidores' : 'do distribuidor'} (t)</h2><p class="desc">${EV.visao === 'semanal' ? 'Estoque semanal' : 'Última semana lançada de cada mês'} · linha tracejada laranja = meta de estoque · semanas Inativas ficam sem ponto</p></div>
    <div class="t-ctl"><div><span class="lb">Distribuidor (só este gráfico)</span><select id="evDist" class="t-sel">${opts}</select></div>
    <div><span class="lb">Visão</span><div class="seg"><button type="button" data-acao="evVisao" data-v="mensal" class="${EV.visao === 'mensal' ? 'on' : ''}">Mensal</button><button type="button" data-acao="evVisao" data-v="semanal" class="${EV.visao === 'semanal' ? 'on' : ''}">Semanal</button></div></div></div></div>
    <p class="t-nota" style="margin:0 0 8px">Estes filtros não alteram os outros painéis.</p>
    ${det ? `<div class="mini-cards"><div><small>Estoque atual</small><b>${tons(det.atual,1)}</b><em>${esc(ult.rot)}</em></div><div style="border-top-color:${det.var <= 0 ? 'var(--ok)' : 'var(--warn)'}"><small>Variação no período</small><b>${isFinite(det.var) ? sinal(det.var,1) + ' t' : '—'}</b><em>${isFinite(det.varP) ? (det.varP <= 0 ? '▼ ' : '▲ ') + pct(Math.abs(det.varP),1) : ''} desde ${esc(pri.rot)}</em></div><div><small>Meta de estoque</small><b>${det.meta != null ? tons(det.meta,1) : '—'}</b><em>${esc(ult.rot)}</em></div><div style="border-top-color:${det.meta && det.atual / det.meta > 2 ? 'var(--bad)' : 'var(--blue)'}"><small>% da meta</small><b>${det.meta ? pct(det.atual / det.meta) : '—'}</b><em>estoque ÷ meta</em></div><div><small>${dSel === '__T' ? 'Distribuidores' : 'Lançamentos'}</small><b>${dSel === '__T' ? S.dists.length : sel.length}</b><em>${EV.visao === 'semanal' ? 'semanas na janela' : 'meses na janela'}</em></div></div>` : ''}
    ${graf}
    ${n > win ? `<div class="t-ctl" style="margin-top:6px;align-items:center"><button type="button" class="btn-sec" data-acao="evNav" data-d="1" ${EV.off >= maxOff ? 'disabled' : ''}>◀ Anteriores</button><input type="range" id="evOff" min="0" max="${maxOff}" value="${maxOff - EV.off}" style="flex:1;min-width:120px" aria-label="Posição no histórico"><button type="button" class="btn-sec" data-acao="evNav" data-d="-1" ${EV.off <= 0 ? 'disabled' : ''}>Mais recentes ▶</button></div>` : ''}
    ${msg ? `<p class="t-nota" style="margin-top:6px">ⓘ ${esc(msg)}</p>` : ''}
    ${parc.length ? `<p class="t-nota">⚠ Total parcial (algum distribuidor sem lançamento) em: ${esc(parc.join(', '))}.</p>` : ''}
    ${alertas.length ? `<div class="faixa-atraso">⚠ Variação maior que 50% em relação às semanas vizinhas: ${esc(alertas.join(' · '))}. Confira se não foi erro de digitação.</div>` : ''}</div>`;
}
function atualizarEv(){ const el = document.getElementById('evEst'), SO = A.baseCarregada('sellout'); if (!el || !SO) return; const t = document.createElement('div'); t.innerHTML = painelEvolucao(SO); el.replaceWith(t.firstElementChild); }
function excel(){
  const E = ESTADO, d = new Date(), N = '#,##0.00', P = '0.0%';
  const sub = [`ARA Têxtil · Portal Comercial · ${E.per} · Gerado em ${d.toLocaleDateString('pt-BR')} às ${dois(d.getHours())}:${dois(d.getMinutes())}`, 'Semanas lançadas (status Ativo). Recebimento conta sempre.'];
  const L = E.D.map(o => [{v:titulo(o.d)}, {v:+o.siT.toFixed(4), nf:N}, {v:+o.soT.toFixed(4), nf:N}, {v:isFinite(o.conv) ? +o.conv.toFixed(5) : null, nf:P}, {v:+o.siV.toFixed(2), nf:N}, {v:+o.soV.toFixed(2), nf:N}, {v:+o.rec.toFixed(2), nf:N}, {v:isFinite(o.pRec) ? +o.pRec.toFixed(5) : null, nf:P}, {v:+o.saldo.toFixed(2), nf:N}, {v:o.faltam.length ? 'Parcial: ' + o.faltam.join(', ') : ''}]);
  const t = 'E9EEF4';
  L.push([{v:'Total', b:1, bg:t}, {v:+E.T.siT.toFixed(4), nf:N, b:1, bg:t}, {v:+E.T.soT.toFixed(4), nf:N, b:1, bg:t}, {v:isFinite(E.T.conv) ? +E.T.conv.toFixed(5) : null, nf:P, b:1, bg:t}, {v:+E.T.siV.toFixed(2), nf:N, b:1, bg:t}, {v:+E.T.soV.toFixed(2), nf:N, b:1, bg:t}, {v:+E.T.rec.toFixed(2), nf:N, b:1, bg:t}, {v:isFinite(E.T.pRec) ? +E.T.pRec.toFixed(5) : null, nf:P, b:1, bg:t}, {v:+E.T.saldo.toFixed(2), nf:N, b:1, bg:t}, {v:''}]);
  const EL = E.estD.map(o => [{v:titulo(o.d)}, {v:+o.vendAnt.toFixed(4), nf:N}, {v:+o.est.toFixed(4), nf:N}, {v:o.data}, {v:+o.meta.toFixed(4), nf:N}, {v:isFinite(o.pMeta) ? +o.pMeta.toFixed(5) : null, nf:P}, {v:isFinite(o.cob) ? +o.cob.toFixed(3) : null, nf:'0.0'}]);
  return A.montarXlsx([{aba:'Sell-in x Sell-out', titulo:'Sell-in × Sell-out por distribuidor', sub, cab:['Distribuidor','Sell-in (t)','Sell-out (t)','Conversão','Sell-in (R$)','Sell-out (R$)','Recebido (R$)','% Receb.','Saldo a receber (R$)','Observação'], larg:[28,12,12,11,15,15,15,10,16,30], linhas:L},
    {aba:'Estoque', titulo:'Posição de estoque dos distribuidores', sub, cab:['Distribuidor','Vendas mês ant. (t)','Estoque atual (t)','Data do estoque','Meta de estoque (t)','% da meta','Cobertura (meses)'], larg:[28,16,16,14,16,11,14], linhas:EL}], `Sellin_x_Sellout_${A.carimbo()}.xlsx`);
}
A.registrar(COD, {render, excel, excelRot:'Excel (distribuidores e estoque)',
  acao(ac, el){ if (ac === 'evVisao'){ EV.visao = el.dataset.v; EV.off = 0; atualizarEv(); } else if (ac === 'evNav'){ EV.off += +el.dataset.d * (EV.visao === 'semanal' ? 4 : 3); atualizarEv(); } },
  change(ev){ if (ev.target.id === 'evDist'){ EV.dist = ev.target.value; EV.off = 0; atualizarEv(); } else if (ev.target.id === 'evOff'){ EV.off = +ev.target.max - +ev.target.value; atualizarEv(); } }});
})();
