/* Portal Comercial ARA Têxtil · tela Faturamento (v78) */
(function(){
'use strict';
const A = window.ARA; if (!A) return;
const COD = 'FATURAMENTO';
const {esc, nf, pct, tons, reais, mi, sinal, div, titulo, dois, svg, tip, iTip, corMarca, barrasH, donut, varTxt, varDias, MESES, MES3, MES3c} = A;
const COR = {ano:'#1B2A8A', ant:'#B9C2CF', preco:'#E07A1F', meta:'#F2A65A'};

function filtrar(f, pares, diaMaxUlt){
  const FB = A.fb(), ult = pares.length ? pares[pares.length - 1].ym : 0, out = [];
  pares.forEach(p => (FB.porYm.get(p.ym) || []).forEach(r => {
    if (f.dias.size && !f.dias.has(r.d)) return; if (diaMaxUlt && r.ym === ult && r.d > diaMaxUlt) return; if (!A.passaDim(r, f)) return; out.push(r);
  }));
  return out;
}
const S = arr => { let q = 0, v = 0; arr.forEach(r => { q += r.q; v += r.v; }); return {q, v, pm: q ? v / q / 1000 : NaN}; };
function anoRef(f){ const FB = A.fb(); return f.anos.size ? Math.max(...f.anos) : FB.max.a; }
function ytdPares(a){ const FB = A.fb(), mUlt = a < FB.max.a ? 12 : a === FB.max.a ? FB.max.m : 0, o = []; for (let m = 1; m <= mUlt; m++) o.push({a, m, ym:a*100 + m}); return o; }
function decompor(cur, ant){
  const g = arr => { const mp = new Map(); arr.forEach(r => { const o = mp.get(r.malha) || {q:0, v:0}; o.q += r.q; o.v += r.v; mp.set(r.malha, o); }); return mp; };
  const c = g(cur), a = g(ant); let Q1 = 0, Q0 = 0, R1 = 0, R0 = 0; c.forEach(o => { Q1 += o.q; R1 += o.v; }); a.forEach(o => { Q0 += o.q; R0 += o.v; });
  if (!Q0 || !Q1) return null;
  const P0 = R0 / Q0; let mix = 0, preco = 0;
  new Set([...c.keys(), ...a.keys()]).forEach(k => {
    const x1 = c.get(k) || {q:0, v:0}, x0 = a.get(k) || {q:0, v:0}, p1 = x1.q ? x1.v / x1.q : 0, p0 = x0.q ? x0.v / x0.q : p1, s0 = x0.q / Q0;
    mix += (x1.q - Q1 * s0) * p0; if (x0.q) preco += (p1 - p0) * x1.q;
  });
  return {dFat:R1 - R0, vol:(Q1 - Q0) * P0, mix, preco};
}
const prazoMes = (B, a, m, diaMax) => A.prazoPeriodo(B, [{a, m, ym:a*100 + m}], null, diaMax);

function render(){
  const FB = A.fb();
  if (!FB){ A.carregando('Carregando a base de vendas…'); A.garantirFB().then(() => { if (A.rotaAtual() === COD) render(); }, e => A.erro('Não foi possível carregar a base de vendas', e)); return; }
  A.pedirBase('prazo', () => { if (A.rotaAtual() === COD) render(); });
  const f = A.fs(), BP = A.baseCarregada('prazo'), P = A.paresSel(f), uni = P.length === 1 ? P[0] : null;
  const cutUlt = P.length && P[P.length - 1].ym === FB.max.ym ? FB.max.d : 0;
  const cur = filtrar(f, P, 0), K = S(cur), LY = S(filtrar(f, P.map(A.parAnoAnt), cutUlt)), LM = S(filtrar(f, P.map(A.parAnt), uni ? cutUlt : 0));
  const a = anoRef(f), YP = ytdPares(a), yCut = a === FB.max.a ? FB.max.d : 0, fy = {...f, dias:new Set()};
  const YC = S(filtrar(fy, YP, 0)), YA = S(filtrar(fy, YP.map(A.parAnoAnt), yCut));
  const mPM = P.map(p => FB.metaValor['PRECO MEDIO|' + p.ym]).filter(isFinite), metaPM = mPM.length ? mPM.reduce((s, x) => s + x, 0) / mPM.length : NaN;
  const per = A.rotuloPeriodo(P), cutTxt = cutUlt ? ` (até ${dois(cutUlt)}/${dois(FB.max.m)})` : '';
  const pz = BP ? A.prazoPeriodo(BP, P, f.dias, cutUlt) : null, pzLY = BP ? A.prazoPeriodo(BP, P.map(A.parAnoAnt), f.dias, cutUlt) : null, pzLM = BP ? A.prazoPeriodo(BP, P.map(A.parAnt), f.dias, uni ? cutUlt : 0) : null;
  const pzA = BP ? A.prazoPeriodo(BP, YP, null, yCut) : null, pzAA = BP ? A.prazoPeriodo(BP, YP.map(A.parAnoAnt), null, yCut) : null;
  const dimAtivo = f.prod.size || A.filtrosCliente(f);
  const vPz = x => x && isFinite(x.prazo) ? nf(x.prazo, 1) + ' dias' : (BP ? '—' : 'Carregando…');

  const vq = div(K.q, LY.q) - 1, vp = div(K.pm, LY.pm) - 1, vv = div(K.v, LY.v) - 1;
  const titulo_ = !K.q ? `${per}: sem faturamento para os filtros` : isFinite(vv)
    ? `${per} fatura ${mi(K.v)}, ${Math.abs(vv) < .005 ? 'igual a' : vv > 0 ? pct(vv, 0) + ' acima de' : pct(-vv, 0) + ' abaixo de'} ${a - 1}${isFinite(vq) ? `: vendemos ${pct(Math.abs(vq),0)} ${vq >= 0 ? 'mais' : 'menos'} toneladas` : ''}${isFinite(vp) ? `, a ${pct(Math.abs(vp),0)} ${vp >= 0 ? 'mais' : 'menos'} por kg` : ''}`
    : `${per} fatura ${mi(K.v)}`;

  const card = (cor, ic, rot, val, ks, cls, ti) => `<div class="kpi" style="border-top-color:${cor}"><div class="kt">${svg(ic)}${rot}${ti ? iTip(ti) : ''}</div><div class="kv ${cls || ''}">${val}</div><div class="ks">${ks}</div></div>`;
  const pmCls = isFinite(metaPM) && isFinite(K.pm) ? (K.pm >= metaPM ? 'ok' : 'bad') : '';
  const kpis = `<div class="kpis k8">
    ${card('var(--blue)','FAT','Faturamento', mi(K.v), `Mesmo período ${a-1}: <b>${mi(LY.v)}</b> ${varTxt(K.v, LY.v)}<br>Mês anterior${cutTxt}: <b>${mi(LM.v)}</b> ${varTxt(K.v, LM.v)}`, '', `Soma do valor total vendido (base_vendas) em ${per}${cutTxt}.\nComparações no mesmo recorte de dias.`)}
    ${card('var(--ok)','QTD','Volume', tons(K.q,1), `Mesmo período ${a-1}: <b>${tons(LY.q,1)}</b> ${varTxt(K.q, LY.q)}<br>Mês anterior${cutTxt}: <b>${tons(LM.q,1)}</b> ${varTxt(K.q, LM.q)}`)}
    ${card('var(--bad)','PRECO','Preço médio', isFinite(K.pm) ? reais(K.pm) + '/kg' : '—', `Meta${dimAtivo ? ' (empresa)' : ''}: <b>${isFinite(metaPM) ? reais(metaPM) : '—'}</b> ${isFinite(metaPM) && isFinite(K.pm) ? `<b class="${K.pm >= metaPM ? 'var-up' : 'var-dn'}">${sinal(K.pm - metaPM, 2)}</b>` : ''}<br>Mesmo período ${a-1}: <b>${isFinite(LY.pm) ? reais(LY.pm) : '—'}</b> ${varTxt(K.pm, LY.pm)}`, pmCls, 'Preço médio = faturamento ÷ kg.\nMeta: dim_MetaValor "Preço médio" (média dos meses).')}
    ${card('#7B61C9','PRAZO','Prazo médio de recebimento', vPz(pz), `Mesmo período ${a-1}: <b>${pzLY && isFinite(pzLY.prazo) ? nf(pzLY.prazo,1) : '—'}</b> ${pz && pzLY ? varDias(pz.prazo, pzLY.prazo) : ''}<br>Mês anterior${cutTxt}: <b>${pzLM && isFinite(pzLM.prazo) ? nf(pzLM.prazo,1) : '—'}</b> ${pz && pzLM ? varDias(pz.prazo, pzLM.prazo) : ''}`, '', 'Prazo da condição de pagamento de cada nota (saídas 501, 518, 519 e 601), ponderado pelo valor. À vista = 0 dia.\nResponde só a Ano, Mês e Dia.')}
    ${card('var(--blue)','FAT','Faturamento no ano', mi(YC.v), `${a-1} até ${dois(FB.max.d)}/${dois(FB.max.m)}: <b>${mi(YA.v)}</b> ${varTxt(YC.v, YA.v)}`)}
    ${card('var(--ok)','QTD','Volume no ano', tons(YC.q,0), `${a-1} até ${dois(FB.max.d)}/${dois(FB.max.m)}: <b>${tons(YA.q,0)}</b> ${varTxt(YC.q, YA.q)}`)}
    ${card('var(--bad)','PRECO','Preço médio no ano', isFinite(YC.pm) ? reais(YC.pm) + '/kg' : '—', `${a-1}: <b>${isFinite(YA.pm) ? reais(YA.pm) : '—'}</b> ${varTxt(YC.pm, YA.pm)}`, isFinite(YC.pm) && isFinite(YA.pm) ? (YC.pm >= YA.pm ? 'ok' : 'bad') : '')}
    ${card('#7B61C9','PRAZO','Prazo médio de recebimento no ano', vPz(pzA), `${a-1} até ${dois(FB.max.d)}/${dois(FB.max.m)}: <b>${pzAA && isFinite(pzAA.prazo) ? nf(pzAA.prazo,1) : '—'}</b> ${pzA && pzAA ? varDias(pzA.prazo, pzAA.prazo) : ''}`)}
  </div>`;

  const mes = [...Array(12)].map((_, i) => i + 1);
  const porMes = aa => mes.map(m => { const cut = aa === a - 1 && a === FB.max.a && m === FB.max.m ? FB.max.d : 0; const arr = filtrar(fy, [{a:aa, m, ym:aa*100 + m}], cut); return arr.length ? S(arr) : null; });
  const mA = porMes(a), mB = porMes(a - 1), dest = P.filter(p => p.a === a).map(p => p.m - 1);
  const metaPMm = mes.map(m => { const v = FB.metaValor['PRECO MEDIO|' + (a*100 + m)]; return isFinite(v) ? v : null; });
  const evol = `<div class="painel"><h2>Evolução do faturamento · ${a}</h2><p class="desc">R$ Mi por mês, ${a} contra ${a - 1}; linha laranja = preço médio (R$/kg) e tracejada = meta de preço. Mês filtrado em destaque.</p>
    ${A.graf.colunas({cats:MES3, destaque:dest, fmt:v => nf(v/1e6, 2), fmtEixo:v => nf(v/1e6, 0),
      series:[{nome:String(a - 1), cor:COR.ant, vals:mB.map(x => x ? x.v : null), rot:false}, {nome:String(a), cor:COR.ano, vals:mA.map(x => x ? x.v : null)}],
      linhas:[{nome:'Preço médio ' + a, cor:COR.preco, vals:mA.map(x => x ? x.pm : null), fmt:v => nf(v, 2)}, {nome:'Meta de preço', cor:COR.meta, vals:metaPMm, tracejada:true, fmt:v => nf(v, 2)}],
      tip:(i, j) => { const x = j ? mA[i] : mB[i]; return x ? `${MESES[i]}/${j ? a : a - 1}\nFaturamento: ${mi(x.v)}\nVolume: ${tons(x.q,1)}\nPreço médio: ${reais(x.pm)}/kg` : ''; }})}
    <div class="t-nota">Volume ${a} (t): ${mA.map((x, i) => x ? `${MES3c[i]} ${nf(x.q,1)}` : null).filter(Boolean).join(' · ')}</div></div>`;

  const pmA = mA.map(x => x ? x.pm : null), pmB = mB.map(x => x ? x.pm : null), ultM = a === FB.max.a ? FB.max.m : 12;
  const difP = mes.map((m, i) => pmA[i] != null && pmB[i] != null ? pmA[i] - pmB[i] : null);
  const abaixo = []; for (let i = ultM - 1; i >= 0 && difP[i] != null && difP[i] < 0; i--) abaixo.push(i);
  const pPreco = `<div class="painel"><h2>Preço médio, mês a mês · ${a} × ${a - 1}</h2><p class="desc">R$/kg. Pastilhas = diferença de ${a} contra ${a - 1} (verde = preço maior).</p>
    ${A.graf.linhas({cats:MES3, largura:580, altura:300, fmt:v => nf(v, 2), series:[{nome:String(a - 1), cor:'#4EA8F0', vals:pmB, rotulos:'acima'}, {nome:String(a), cor:COR.ano, vals:pmA, rotulos:'abaixo'}]})}
    ${A.graf.pastilhas(MES3, difP, d => sinal(d, 2), false)}
    ${abaixo.length >= 2 ? `<span class="destaque-txt bad">Preço abaixo de ${a - 1} nos últimos ${abaixo.length} meses (${MES3c[abaixo[abaixo.length - 1]].toLowerCase()}–${MES3c[abaixo[0]].toLowerCase()})</span>` : ''}
    <p class="t-nota" style="margin-top:6px">A meta de preço aparece na linha tracejada do gráfico de evolução do faturamento.</p></div>`;
  let pPrazo;
  if (!BP) pPrazo = `<div class="painel"><h2>Prazo médio de recebimento, mês a mês</h2><p class="desc">Carregando a base de prazo…</p></div>`;
  else {
    const pzM = aa => mes.map(m => { if (aa === FB.max.a && m > FB.max.m) return null; const cut = (aa*100 + m === FB.max.ym) || (aa === a - 1 && a === FB.max.a && m === FB.max.m) ? FB.max.d : 0; const r = prazoMes(BP, aa, m, cut); return isFinite(r.prazo) ? r.prazo : null; });
    const zA = pzM(a), zB = pzM(a - 1), dz = mes.map((m, i) => zA[i] != null && zB[i] != null ? zA[i] - zB[i] : null), menores = dz.filter(d => d != null && d < 0).length, comp = dz.filter(d => d != null).length;
    pPrazo = `<div class="painel"><h2>Prazo médio de recebimento, mês a mês · ${a} × ${a - 1}</h2><p class="desc">Dias. Pastilhas = diferença de ${a} contra ${a - 1} (verde = prazo menor, dinheiro entra antes).</p>
      ${A.graf.linhas({cats:MES3, largura:580, altura:300, fmt:v => nf(v, 1), fmtEixo:v => nf(v, 0), series:[{nome:String(a - 1), cor:'#4EA8F0', vals:zB, rotulos:'acima'}, {nome:String(a), cor:COR.ano, vals:zA, rotulos:'abaixo'}]})}
      ${A.graf.pastilhas(MES3, dz, d => sinal(d, 1), true)}
      ${comp ? `<span class="destaque-txt ${menores * 2 >= comp ? 'ok' : 'bad'}">Prazo menor que ${a - 1} em ${menores} de ${comp} meses</span>` : ''}
      <p class="t-nota" style="margin-top:6px">Prazo da condição de pagamento das notas, ponderado pelo valor. Responde só a Ano, Mês e Dia.</p></div>`;
  }

  const totV = K.v || 1, porMarca = [...A.agrupa(cur, 'marca')].sort((x, y) => y[1].v - x[1].v);
  const pMarca = `<div class="painel"><h2>Faturamento por marca</h2><p class="desc">${esc(per)} · R$ Mi, participação e preço médio</p>${barrasH(porMarca.map(([k, o]) => ({l:titulo(k), v:o.v, c:corMarca(k)[0], txt:`${nf(o.v/1e6,2)} · ${pct(o.v/totV)} · ${reais(o.v/o.q/1000)}`, tip:`${titulo(k)}\n${mi(o.v)} (${pct(o.v/totV,1)} do faturamento)\n${tons(o.q,1)} (${pct(o.q/K.q,1)} do volume)\nPreço médio: ${reais(o.v/o.q/1000)}/kg`})))}
    ${(() => { const fz = porMarca.find(([k]) => k === 'FASHION'); return fz && K.q ? `<p class="t-nota" style="margin-top:8px">Fashion: ${pct(fz[1].v/totV)} do faturamento com ${pct(fz[1].q/K.q)} do volume.</p>` : ''; })()}</div>`;
  const cp = A.agrupa(cur, 'cprod'), cc = A.agrupa(cur, 'ccli');
  const dv = itens => donut(itens, v => nf(v / 1e6, 2) + ' Mi');
  const pTipo = `<div class="painel"><h2>Tipo de malha</h2><p class="desc">Primeira qualidade × BG · R$ Mi</p>${dv([{l:'PRIMEIRA QUALIDADE', v:(cp.get('PQ') || {v:0}).v, c:'#4EA8F0'}, {l:'BG', v:(cp.get('BG') || {v:0}).v, c:'#1F5FD1'}, ...[...cp].filter(([k]) => k !== 'PQ' && k !== 'BG').map(([k, o]) => ({l:k, v:o.v, c:'#8A99AB'}))])}</div>`;
  const pClass = `<div class="painel"><h2>Classificação do cliente</h2><p class="desc">Distribuidor × Outros · R$ Mi</p>${dv([{l:'DISTRIBUIDOR', v:(cc.get('DISTRIBUIDOR') || {v:0}).v, c:'#1F5FD1'}, {l:'OUTROS', v:(cc.get('OUTROS') || {v:0}).v, c:'#4EA8F0'}, ...[...cc].filter(([k]) => k !== 'DISTRIBUIDOR' && k !== 'OUTROS').map(([k, o]) => ({l:k, v:o.v, c:'#8A99AB'}))])}</div>`;

  const porMalha = [...A.agrupa(cur, 'malha')].sort((x, y) => y[1].v - x[1].v);
  const tMalha = `<div class="painel p-tabela"><h2>Faturamento por malha</h2><p class="desc">${esc(per)} · média geral ${isFinite(K.pm) ? reais(K.pm) : '—'}/kg</p>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab"><thead><tr><th class="c0">Malha</th><th>R$ Mi</th><th>%</th><th>t</th><th>Preço médio</th></tr></thead><tbody>
    ${porMalha.map(([k, o]) => { const pm = o.v / o.q / 1000; return `<tr><td>${esc(titulo(k))}</td><td>${nf(o.v/1e6,2)}</td><td>${pct(o.v/totV)}</td><td>${nf(o.q,1)}</td><td>${reais(pm)} ${pm > K.pm * 1.02 ? '<span class="var-up">▲</span>' : pm < K.pm * .98 ? '<span class="var-dn">▼</span>' : ''}</td></tr>`; }).join('')}
    <tr class="total"><td>Total</td><td>${nf(K.v/1e6,2)}</td><td>100%</td><td>${nf(K.q,1)}</td><td>${isFinite(K.pm) ? reais(K.pm) : '—'}</td></tr></tbody></table></div></div>`;
  const cli = [...A.agrupa(cur, 'cli')].sort((x, y) => y[1].v - x[1].v), top = cli.slice(0, 10), t10 = top.reduce((s, [, o]) => s + o.v, 0);
  let acum = 0, n80 = 0; for (const [, o] of cli){ acum += o.v; n80++; if (acum >= .8 * K.v) break; }
  const pTop = `<div class="painel"><h2>Top 10 clientes por faturamento</h2><p class="desc">${esc(per)} · R$ Mi e preço médio (R$/kg)</p>${barrasH(top.map(([k, o]) => ({l:titulo(k), v:o.v, txt:`${nf(o.v/1e6,2)} · ${nf(o.v/o.q/1000,2)}`, tip:`${k}\n${mi(o.v)} · ${tons(o.q,1)}\nPreço médio: ${reais(o.v/o.q/1000)}/kg`})))}
    ${K.v ? `<span class="destaque-txt warn">Top 10 = ${pct(t10/K.v)} do faturamento · ${n80} clientes = 80% (curva ABC)</span>` : ''}</div>`;

  const mMal = new Map(); cur.forEach(r => { const o = mMal.get(r.malha) || {q:0, v:0}; o.q += r.q; o.v += r.v; mMal.set(r.malha, o); });
  const cm = new Map(); cur.forEach(r => { const k = r.cli + '|' + r.malha, o = cm.get(k) || {cli:r.cli, malha:r.malha, q:0, v:0}; o.q += r.q; o.v += r.v; cm.set(k, o); });
  const opC = new Map(); cm.forEach(o => { const m = mMal.get(o.malha), pMed = m.v / m.q, pCli = o.v / o.q, gap = (pMed - pCli) * o.q; if (gap > 0 && o.q >= .5){ const x = opC.get(o.cli) || {cli:o.cli, gap:0, q:0, v:0, det:[]}; x.gap += gap; x.q += o.q; x.v += o.v; x.det.push(`${titulo(o.malha)}: ${reais(pCli/1000)} contra média ${reais(pMed/1000)}`); opC.set(o.cli, x); } });
  const ops = [...opC.values()].sort((x, y) => y.gap - x.gap), opsTot = ops.reduce((s, x) => s + x.gap, 0);
  const pOp = `<div class="painel"><h2>Oportunidade de preço · ${esc(per)}</h2><p class="desc">Clientes que pagaram abaixo da média da mesma malha no período. Diferença = (preço médio da malha − preço do cliente) × kg.</p>
    ${ops.length ? `<div class="tab-mes-wrap"><table class="tab-mes t-tab"><thead><tr><th class="c0">Cliente</th><th>Preço médio do cliente</th><th>t</th><th>Diferença (R$ Mi)</th></tr></thead><tbody>${ops.slice(0, 8).map(x => `<tr><td ${tip(x.det.join('\n'))}>${esc(titulo(x.cli))}</td><td>${reais(x.v/x.q/1000)}</td><td>${nf(x.q,1)}</td><td>${nf(x.gap/1e6,2)}</td></tr>`).join('')}
    <tr class="total"><td>Total (${ops.length} clientes)</td><td></td><td></td><td>${nf(opsTot/1e6,2)}</td></tr></tbody></table></div>` : '<p class="desc">Nenhum cliente abaixo da média da malha no período.</p>'}
    <p class="t-nota" style="margin-top:6px">Referência para negociação, não é meta. Passe o mouse no nome para ver as malhas.</p></div>`;

  let pRitmo = '<div></div>';
  if (uni){
    const n = A.diasNoMes(uni.a, uni.m), ac = (aa, lim) => { const v = new Array(n).fill(0); (FB.porYm.get(aa*100 + uni.m) || []).forEach(r => { if (A.passaDim(r, f) && r.d <= n) v[r.d - 1] += r.v; }); let s = 0; return v.map((x, i) => { s += x; return i + 1 <= lim ? s : null; }); };
    const lim = uni.ym === FB.max.ym ? FB.max.d : uni.ym < FB.max.ym ? n : 0;
    pRitmo = `<div class="painel"><h2>Ritmo do mês · faturamento acumulado</h2><p class="desc">${MESES[uni.m - 1]}: ${uni.a} contra ${uni.a - 1}, por dia (R$ Mi)</p>
      ${A.graf.linhas({cats:[...Array(n)].map((_, i) => String(i + 1)), largura:580, altura:300, catPeq:true, zero:true, fmt:v => nf(v/1e6, 2), fmtEixo:v => nf(v/1e6, 1), series:[{nome:String(uni.a - 1), cor:'#9AA6B2', vals:ac(uni.a - 1, n), marcador:false}, {nome:String(uni.a), cor:COR.ano, vals:ac(uni.a, lim), r:2.4}]})}</div>`;
  }

  const linhasR = mes.filter(m => a < FB.max.a || m <= FB.max.m).map(m => {
    const x = mA[m - 1], cut = a === FB.max.a && m === FB.max.m ? FB.max.d : 0;
    return {m, x, yC:mB[m - 1], mp:metaPMm[m - 1], z: BP ? prazoMes(BP, a, m, cut) : null};
  });
  const tResumo = `<div class="painel p-tabela"><h2>Resumo mensal · ${a}</h2><p class="desc">Fat. vs ${a - 1} compara o mesmo recorte de dias no mês em andamento. Vermelho = preço abaixo da meta.</p>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab"><thead><tr><th class="c0">Mês</th><th>Faturamento (R$ Mi)</th><th>Volume (t)</th><th>Preço médio (R$/kg)</th><th>Meta de preço (R$/kg)</th><th>Diferença (R$/kg)</th><th>Fat. vs ${a - 1}</th><th>Prazo médio de recebimento (dias)</th></tr></thead><tbody>
    ${linhasR.map(o => { const x = o.x || {q:0, v:0, pm:NaN}, dif = o.mp != null && isFinite(x.pm) ? x.pm - o.mp : NaN, cl = isFinite(dif) ? (dif >= 0 ? 'pp-ok' : 'pp-bad') : '';
      return `<tr><td>${MESES[o.m - 1]}${a === FB.max.a && o.m === FB.max.m ? ' (parcial)' : ''}</td><td>${nf(x.v/1e6,2)}</td><td>${nf(x.q,1)}</td><td class="${cl}">${isFinite(x.pm) ? nf(x.pm,2) : '—'}</td><td>${o.mp != null ? nf(o.mp,2) : '—'}</td><td class="${cl}">${isFinite(dif) ? sinal(dif,2) : '—'}</td><td>${o.yC && o.yC.v ? varTxt(x.v, o.yC.v) : '—'}</td><td>${o.z && isFinite(o.z.prazo) ? nf(o.z.prazo,1) : '—'}</td></tr>`; }).join('')}
    <tr class="total"><td>Total ${a}</td><td>${nf(YC.v/1e6,2)}</td><td>${nf(YC.q,0)}</td><td>${isFinite(YC.pm) ? nf(YC.pm,2) : '—'}</td><td></td><td></td><td>${varTxt(YC.v, YA.v)}</td><td>${pzA && isFinite(pzA.prazo) ? nf(pzA.prazo,1) : '—'}</td></tr></tbody></table></div>
    <div class="t-head" style="padding:0;margin-top:10px;justify-content:flex-end"><button type="button" class="btn-sec btn-xls" data-acao="excelTabela">${svg('XLS')}<span class="txt">Baixar em Excel</span></button></div></div>`;

  A.mostrarBaixar(true);
  A.conteudo(`<div id="telaCap">
  <div class="f-head"><div><div class="eyb">FATURAMENTO</div><h1>${esc(titulo_)}</h1><p>Faturamento, volume, preço médio e prazo médio de recebimento · ${esc(per)}${f.dias.size ? ' · ' + esc(A.resumoFiltro('dias')) : ''}</p></div>
    <div class="atual">${A.atualizado(FB)}Dados até <b>${A.dataTxt(FB.max)}</b></div></div>
  ${A.faixaAtraso(['vendas','prazo'])}
  ${A.filtrosHTML(['anos','meses','dias','prod','praca','cprod','ccli'], '<div class="aviso-filtro">O prazo médio de recebimento considera todas as vendas da empresa e responde só aos filtros de Ano, Mês e Dia.</div>')}
  ${kpis}
  <button type="button" class="btn-analise" data-acao="fatAnalise">${svg('DOC')}<span>Ler a análise escrita<small>O que aconteceu, o que explica, onde agir e como agir</small></span><span aria-hidden="true">→</span></button>
  ${evol}
  <div class="t-grid2">${pPreco}${pPrazo}</div>
  <div class="t-grid3">${pMarca}${pTipo}${pClass}</div>
  <div class="t-grid2">${tMalha}${pTop}</div>
  <div class="t-grid2">${pOp}${pRitmo}</div>
  ${tResumo}
  <p class="rodape-nota">Faturamento = valor total das notas (base_vendas) · Preço médio = faturamento ÷ kg · Prazo médio de recebimento = prazo da condição de pagamento de cada nota, ponderado pelo valor; à vista = 0 dia · Comparação sempre com o ano anterior.</p></div>`);
  ESTADO = {f, a, K, YC, YA, linhasR, porMalha, top, ops, pzA, pzAA, YP, yCut};
}
let ESTADO = null;

function analise(){
  const FB = A.fb(), E = ESTADO; if (!E) return;
  const a = E.a, fy = {...E.f, dias:new Set()};
  const d = decompor(filtrar(fy, E.YP, 0), filtrar(fy, E.YP.map(A.parAnoAnt), E.yCut));
  const abaixo = E.linhasR.filter(o => o.x && o.mp != null && o.x.pm < o.mp).length, comMeta = E.linhasR.filter(o => o.x && o.mp != null).length;
  const difPreco = E.linhasR.reduce((s, o) => s + (o.x && o.mp != null ? (o.mp - o.x.pm) * o.x.q * 1000 : 0), 0);
  const b = (t, arr) => `<div class="bl"><h3>${t}</h3><ul>${arr.filter(Boolean).map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  const ac = [`Até ${A.dataTxt(FB.max)}, ${a} soma <b>${mi(E.YC.v)}</b> e <b>${tons(E.YC.q,0)}</b>, contra ${mi(E.YA.v)} e ${tons(E.YA.q,0)} no mesmo período de ${a - 1} (${varTxt(E.YC.v, E.YA.v)} no faturamento).`,
    isFinite(E.YC.pm) && isFinite(E.YA.pm) ? `Preço médio do ano: <b>${reais(E.YC.pm)}/kg</b>, contra ${reais(E.YA.pm)} em ${a - 1}.` : '',
    E.pzA && isFinite(E.pzA.prazo) && E.pzAA && isFinite(E.pzAA.prazo) ? `Prazo médio de recebimento do ano: <b>${nf(E.pzA.prazo,1)} dias</b>, contra ${nf(E.pzAA.prazo,1)} em ${a - 1}.` : ''];
  const ex = d ? [`A variação de ${mi(d.dFat)} contra ${a - 1} se divide em: volume <b>${mi(d.vol)}</b>, mix de malhas <b>${mi(d.mix)}</b> e preço <b>${mi(d.preco)}</b>.`,
    `Maior efeito: <b>${[['volume', d.vol], ['mix', d.mix], ['preço', d.preco]].sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))[0][0]}</b>.`] : ['Sem base no ano anterior para decompor a variação.'];
  const onde = [comMeta ? `Preço abaixo da meta em <b>${abaixo} de ${comMeta} meses</b>; a diferença de preço no ano equivale a cerca de <b>${mi(difPreco)}</b> (volume realizado × diferença para a meta de preço).` : '',
    E.ops.length ? `Oportunidade de preço no período: ${E.ops.slice(0, 3).map(x => `${titulo(x.cli)} (${mi(x.gap)})`).join(', ')}.` : ''];
  const como = ['Rever as condições dos clientes listados na oportunidade de preço, comparando com a média da mesma malha.', 'Acompanhar o mix: malhas de maior preço médio sustentam o faturamento mesmo com volume menor.'];
  A.abrirModal(`<div class="cx"><button type="button" class="btn-sec fechar" data-acao="fecharModal">Fechar ✕</button><div class="eyb">ANÁLISE ESCRITA · FATURAMENTO</div><h2 id="modalTit">${a} contra ${a - 1}</h2>
    ${b('<span>1</span>O que aconteceu', ac)}${b('<span>2</span>O que explica', ex)}${b('<span>3</span>Onde agir', onde)}${b('<span>4</span>Como agir', como)}</div>`);
}
function excel(){
  const E = ESTADO, FB = A.fb(), d = new Date();
  const sub = [`ARA Têxtil · Portal Comercial · Dados até ${A.dataTxt(FB.max)} · Gerado em ${d.toLocaleDateString('pt-BR')} às ${dois(d.getHours())}:${dois(d.getMinutes())}`];
  const N = '#,##0.00', N1 = '#,##0.0', P = '0.0%';
  const res = E.linhasR.map(o => { const x = o.x || {q:0, v:0, pm:NaN}; return [{v:MESES[o.m - 1]}, {v:+(x.v/1e6).toFixed(4), nf:N}, {v:+x.q.toFixed(3), nf:N1}, {v:isFinite(x.pm) ? +x.pm.toFixed(4) : null, nf:N}, {v:o.mp != null ? o.mp : null, nf:N}, {v:isFinite(x.pm) && o.mp != null ? +(x.pm - o.mp).toFixed(4) : null, nf:N}, {v:o.z && isFinite(o.z.prazo) ? +o.z.prazo.toFixed(2) : null, nf:N1}]; });
  const mal = E.porMalha.map(([k, o]) => [{v:titulo(k)}, {v:+(o.v/1e6).toFixed(4), nf:N}, {v:+(o.v/E.K.v).toFixed(5), nf:P}, {v:+o.q.toFixed(3), nf:N1}, {v:+(o.v/o.q/1000).toFixed(4), nf:N}]);
  const tp = E.top.map(([k, o]) => [{v:k}, {v:+(o.v/1e6).toFixed(4), nf:N}, {v:+o.q.toFixed(3), nf:N1}, {v:+(o.v/o.q/1000).toFixed(4), nf:N}]);
  return A.montarXlsx([
    {aba:'Resumo mensal', titulo:`Resumo mensal · ${E.a}`, sub, cab:['Mês','Faturamento (R$ Mi)','Volume (t)','Preço médio (R$/kg)','Meta de preço','Diferença','Prazo médio de recebimento (dias)'], larg:[14,18,12,16,14,12,22], linhas:res},
    {aba:'Por malha', titulo:'Faturamento por malha (período filtrado)', sub, cab:['Malha','R$ Mi','%','t','Preço médio'], larg:[24,12,10,12,14], linhas:mal},
    {aba:'Top 10 clientes', titulo:'Top 10 clientes (período filtrado)', sub, cab:['Cliente','R$ Mi','t','Preço médio'], larg:[40,12,12,14], linhas:tp}
  ], `Faturamento_${A.carimbo()}.xlsx`);
}
A.registrar(COD, {render, excel, excelRot:'Excel (resumo mensal, malhas e top 10)', acao(ac){ if (ac === 'fatAnalise') analise(); }});
})();
