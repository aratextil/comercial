/* Portal Comercial ARA Têxtil · tela Plano de ação (v78) */
(function(){
'use strict';
const A = window.ARA; if (!A) return;
const COD = 'PLANO_ACAO';
const {esc, nf, pct, tons, sinal, div, titulo, dois, svg, tip, iTip, norm, MESES, MES3, MES3c} = A;
const MESN = {JAN:1,FEV:2,MAR:3,ABR:4,MAI:5,JUN:6,JUL:7,AGO:8,SET:9,OUT:10,NOV:11,DEZ:12,JANEIRO:1,FEVEREIRO:2,MARCO:3,ABRIL:4,MAIO:5,JUNHO:6,JULHO:7,AGOSTO:8,SETEMBRO:9,OUTUBRO:10,NOVEMBRO:11,DEZEMBRO:12};
const LIM_PARADA = 7;
let FIL = {tipo:'', marca:'', frente:'', resp:'', status:'', ano:'', mes:'', busca:''};

/* prazo: data, serial do Excel, "nov/26", "setembro/2026" ou "out-nov/26" (vale o último mês); o prazo mensal vence no último dia do mês */
function lerPrazo(v){
  const s = String(v ?? '').trim(); if (!s) return null;
  const n = Number(s);
  if (isFinite(n) && n > 20000 && n < 80000){ const d = new Date(Math.round((n - 25569) * 864e5)); return {a:d.getUTCFullYear(), m:d.getUTCMonth() + 1, d:d.getUTCDate(), dia:true}; }
  let x = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (x) return {a:+x[1], m:+x[2], d:+x[3], dia:true};
  x = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); if (x){ let a = +x[3]; if (a < 100) a += 2000; return {a, m:+x[2], d:+x[1], dia:true}; }
  const t = norm(s), anos = t.match(/(\d{4}|\d{2})\s*$/), nomes = t.match(/[A-Z]+/g) || [];
  const mm = nomes.map(w => MESN[w] || MESN[w.slice(0, 3)]).filter(Boolean);
  if (!mm.length || !anos) return null;
  let a = +anos[1]; if (a < 100) a += 2000; const m = mm[mm.length - 1];
  return {a, m, d:A.diasNoMes(a, m), dia:false};
}
const hoje = () => { const h = new Date(); return {a:h.getFullYear(), m:h.getMonth() + 1, d:h.getDate()}; };
const dnum = o => o ? o.a*10000 + o.m*100 + o.d : 0;
const difDias = (x, y) => Math.round((new Date(x.a, x.m - 1, x.d) - new Date(y.a, y.m - 1, y.d)) / 864e5);
const fmtP = o => !o ? '—' : o.dia ? `${dois(o.d)}/${dois(o.m)}/${o.a}` : `${MES3c[o.m - 1].toLowerCase()}/${String(o.a).slice(2)}`;

function preparar(B){
  const H = hoje();
  return B.rows.map(({o, id}) => {
    const prazo = lerPrazo(o.DATAPREVISTA_ORIGINAL), real = lerPrazo(o.DATAREAL_ORIGINAL), stB = norm(o.STATUS);
    const concl = stB.startsWith('CONCLU'), resp = String(o.RESPONSAVEL || '').trim();
    let st = concl ? 'Concluído' : stB === 'ATRASADO' ? 'Atrasado' : prazo && dnum(prazo) < dnum(H) ? 'Atrasado' : stB.startsWith('EM ANDAMENTO') ? 'Em andamento' : 'Não iniciado';
    const dias = concl || !prazo ? null : difDias(H, prazo);
    const upd = lerPrazo(o.ULTIMAATUALIZACAO);
    return {id, o, tipo:String(o.TIPOPLANO || '').trim(), marca:String(o.MARCA || '').trim(), frente:String(o.FRENTE || '').trim(), causa:String(o.CAUSA || '').trim(), idCausa:String(o.ID_CAUSA || '').trim(),
      acao:String(o.ACAO || o.ENTREGA || '').trim(), entrega:String(o.ENTREGA || '').trim(), objetivo:String(o.OBJETIVO || '').trim(), resp, prazo, real, st, stBase:String(o.STATUS || '').trim(), dias,
      ind:String(o.INDICADOR || '').trim(), com:String(o.COMENTARIO || '').trim(), upd, malha:String(o.MALHAACOMPANHADA || '').trim().toUpperCase(), ordem:+o.ORDEM || 0};
  });
}
const COR_ST = {'Concluído':'#1E8E5A', 'Atrasado':'#D0504A', 'Em andamento':'#E0A100', 'Não iniciado':'#9AA6B2'};
const pill = s => `<span class="st-pill ${s === 'Concluído' ? 'ok' : s === 'Atrasado' ? 'bad' : s === 'Em andamento' ? 'warn' : 'nd'}">${esc(s)}</span>`;

function render(){
  const B = A.baseCarregada('plano');
  if (!B){ A.carregando('Carregando o plano de ação…'); A.base('plano').then(() => { if (A.rotaAtual() === COD) render(); }, e => { if (A.rotaAtual() === COD) A.erro('Não foi possível carregar o plano de ação', e); }); return; }
  const FB = A.fb(); if (!FB) A.garantirFB().then(() => { if (A.rotaAtual() === COD) render(); }, () => {});
  const todos = preparar(B), H = hoje();
  const usaUpd = todos.some(x => x.upd), usaMalha = todos.some(x => x.malha);
  const opcs = k => [...new Set(todos.map(x => k === 'ano' ? (x.prazo ? String(x.prazo.a) : '') : k === 'mes' ? (x.prazo ? String(x.prazo.m) : '') : x[k]).filter(Boolean))].sort((p, q) => k === 'mes' ? p - q : String(p).localeCompare(String(q)));
  const L = todos.filter(x => (!FIL.tipo || x.tipo === FIL.tipo) && (!FIL.marca || x.marca === FIL.marca) && (!FIL.frente || x.frente === FIL.frente) && (!FIL.resp || (FIL.resp === '__SEM' ? !x.resp : x.resp === FIL.resp))
    && (!FIL.status || x.st === FIL.status) && (!FIL.ano || (x.prazo && String(x.prazo.a) === FIL.ano)) && (!FIL.mes || (x.prazo && String(x.prazo.m) === FIL.mes)));
  const n = L.length, cnt = s => L.filter(x => x.st === s).length;
  const nC = cnt('Concluído'), nA = cnt('Atrasado'), nE = cnt('Em andamento'), nN = cnt('Não iniciado');
  const atras = L.filter(x => x.st === 'Atrasado').sort((p, q) => q.dias - p.dias), mediaAtr = atras.length ? atras.reduce((s, x) => s + x.dias, 0) / atras.length : 0;
  const venceMes = L.filter(x => x.st !== 'Concluído' && x.st !== 'Atrasado' && x.prazo && x.prazo.a === H.a && x.prazo.m === H.m);
  const prox = L.filter(x => x.st !== 'Concluído' && x.st !== 'Atrasado' && x.prazo && dnum(x.prazo) >= dnum(H)).sort((p, q) => dnum(p.prazo) - dnum(q.prazo));
  const atePassado = L.filter(x => x.prazo && (x.prazo.a < H.a || (x.prazo.a === H.a && x.prazo.m < H.m - 1)));
  const concluAte = atePassado.length && atePassado.every(x => x.st === 'Concluído');
  /* cadastro */
  const semResp = L.filter(x => !x.resp), semInd = L.filter(x => !x.ind), conclSemReal = L.filter(x => x.st === 'Concluído' && !x.real), comUpd = L.filter(x => x.upd);
  const incoer = L.filter(x => x.prazo && x.real && x.real.a > x.prazo.a && x.st === 'Concluído' && (x.real.a - x.prazo.a) >= 1 && difDias(x.real, x.prazo) > 300);
  const parados = usaUpd ? L.filter(x => x.st !== 'Concluído' && x.upd && difDias(H, x.upd) > LIM_PARADA) : [];
  const cad = [];
  const vmSemResp = [...venceMes, ...atras].filter(x => !x.resp);
  if (vmSemResp.length) cad.push([`${vmSemResp.length} ${vmSemResp.length > 1 ? 'ações atrasadas ou do mês estão' : 'ação atrasada ou do mês está'} sem responsável`, vmSemResp.map(x => x.id).join(', ')]);
  incoer.forEach(x => cad.push([`${x.id}: prazo ${fmtP(x.prazo)} e conclusão ${fmtP(x.real)}`, 'Confirmar o ano do prazo']));
  if (usaUpd && parados.length) cad.push([`${parados.length} ação(ões) sem atualização há mais de ${LIM_PARADA} dias`, parados.map(x => x.id).join(', ')]);
  if (usaUpd && !comUpd.length) cad.push(['Nenhuma ação tem data de última atualização', 'Preencha UltimaAtualizacao para ver as ações paradas']);
  /* cards */
  const card = (cor, ic, rot, val, ks, cls) => `<div class="kpi" style="border-top-color:${cor}"><div class="kt">${svg(ic)}${rot}</div><div class="kv ${cls || ''}">${val}</div><div class="ks">${ks}</div></div>`;
  const tipos = opcs('tipo');
  const kpis = `<div class="kpis">
    ${card('var(--blue)','LISTA','Total de ações', n, tipos.map(t => `${esc(t)}: <b>${L.filter(x => x.tipo === t).length}</b>`).join('<br>'))}
    ${card('var(--ok)','CHECK','Concluídas', nC, `${pct(div(nC, n),1)} do plano<br>${L.filter(x => x.st === 'Concluído' && x.real).length} com data real registrada`, 'ok')}
    ${card('var(--warn)','RELOGIO','Em andamento', nE, `no prazo<br>${atras.filter(x => /ANDAMENTO/.test(norm(x.stBase))).length} passaram do prazo e estão em Atrasadas`)}
    ${card('#9AA6B2','CALEND','Não iniciadas', nN, `${pct(div(nN, n),1)} do plano${venceMes.filter(x => x.st === 'Não iniciado').length ? `<br>${venceMes.filter(x => x.st === 'Não iniciado').length} vencem em ${MES3c[H.m - 1].toLowerCase()}/${String(H.a).slice(2)}` : ''}`)}
    ${card('var(--bad)','ALERTA','Atrasadas', nA, `${pct(div(nA, n),1)} do plano<br>Média: ${nf(mediaAtr,0)} dias de atraso`, nA ? 'bad' : '')}
    ${card('#7B61C9','PCT','% Concluídas', pct(div(nC, n),1), concluAte ? `Prazos até ${MES3c[((H.m - 3) % 12 + 12) % 12].toLowerCase()}/${String(H.m <= 2 ? H.a - 1 : H.a).slice(2)}: 100% concluídas` : 'Atrasadas e pendentes abaixo')}
  </div>`;
  const tit = n ? `${pct(div(nC, n),0)} do plano está concluído${nA ? `, mas ${nA} ${nA > 1 ? 'ações estão atrasadas' : 'ação está atrasada'}` : ''}${venceMes.length ? ` e ${venceMes.length} ${venceMes.length > 1 ? 'vencem' : 'vence'} em ${MESES[H.m - 1].toLowerCase()}${venceMes.filter(x => !x.resp).length ? ` (${venceMes.filter(x => !x.resp).length} sem responsável)` : ''}` : ''}` : 'Nenhuma ação para os filtros';
  const item = (x, cor, extra) => `<li style="--c:${cor}"><b>${esc(x.id)}</b> · ${esc(x.acao || x.entrega || x.objetivo)}<small>${x.resp ? esc(x.resp) : '<span class="neg">sem responsável</span>'} · prazo ${fmtP(x.prazo)}${extra ? ' · ' + extra : ''}</small></li>`;
  const atencao = `<div class="painel"><h2>${svg('SINO').replace('<svg', '<svg style="width:18px;height:18px;vertical-align:-3px;stroke:var(--blue);fill:none;stroke-width:1.8;margin-right:6px"')}Atenção hoje</h2><p class="desc">${A.dataTxt(H)} · atraso = ação não concluída cujo prazo (último dia do mês indicado) já passou</p>
    <div class="t-grid3"><div><p><span class="st-pill bad">Atrasadas (${atras.length})</span></p><ul class="al-list">${atras.map(x => item(x, '#D0504A', `${x.dias} dia${x.dias > 1 ? 's' : ''} de atraso`)).join('') || '<li>Nenhuma ação atrasada.</li>'}</ul></div>
    <div><p><span class="st-pill warn">${venceMes.length ? `Vencem em ${MESES[H.m - 1].toLowerCase()} (${venceMes.length})` : `Próximos prazos (${Math.min(5, prox.length)})`}</span></p><ul class="al-list">${(venceMes.length ? venceMes : prox.slice(0, 5)).map(x => item(x, '#E0A100', `vence em ${-x.dias} dia${-x.dias === 1 ? '' : 's'}`)).join('') || '<li>Nenhuma ação a vencer.</li>'}</ul></div>
    <div><p><span class="st-pill nd">Atenção no cadastro (${cad.length})</span></p><ul class="al-list">${cad.map(([t, s]) => `<li style="--c:#9AA6B2">${esc(t)}<small>${esc(s)}</small></li>`).join('') || '<li>Nada a apontar.</li>'}</ul></div></div></div>`;
  /* tabela agrupada por causa (Plano por marca) ou frente (Gestão comercial) */
  const busca = norm(FIL.busca);
  const ordSt = {'Atrasado':0, 'Em andamento':1, 'Não iniciado':2, 'Concluído':3};
  const grpKey = x => x.idCausa || x.frente || x.tipo || 'Outros', grpRot = x => x.causa ? `${x.idCausa} · ${x.causa}` : x.frente || x.tipo;
  const vis = L.filter(x => !busca || norm([x.id, x.acao, x.entrega, x.objetivo, x.resp, x.causa, x.frente].join(' ')).includes(busca));
  const grupos = {}; vis.forEach(x => (grupos[grpKey(x)] = grupos[grpKey(x)] || []).push(x));
  const gOrd = Object.keys(grupos).sort((p, q) => Math.min(...grupos[p].map(x => ordSt[x.st])) - Math.min(...grupos[q].map(x => ordSt[x.st])) || p.localeCompare(q));
  let gi = 0;
  const corpo = gOrd.map(k => { gi++; const g = grupos[k].sort((p, q) => ordSt[p.st] - ordSt[q.st] || (q.dias || -999) - (p.dias || -999)), nc = g.filter(x => x.st === 'Concluído').length;
    return `<tr class="marca grp-h" data-g="pa${gi}" style="--c:var(--blue);--ct:var(--navy3);--p:8%"><td colspan="${usaUpd ? 12 : 11}"><span class="seta-g">▾</span>${esc(grpRot(g[0]))} <span class="t-nota">· ${nc} de ${g.length} concluídas</span></td></tr>` +
    g.map(x => `<tr class="malha" data-gp="pa${gi}"><td>${esc(x.id)}</td><td class="c-l">${esc(x.tipo)}</td><td class="c-l">${esc(x.marca || x.frente || '—')}</td><td class="wrap">${esc(x.causa || x.objetivo || '—')}</td><td class="wrap">${esc(x.acao || x.entrega)}${x.com ? ` <span ${tip(x.com)} style="cursor:help">💬</span>` : ''}</td>
      <td class="c-l">${x.resp ? esc(x.resp) : '<span class="st-pill warn">Sem responsável</span>'}</td><td class="c-c">${fmtP(x.prazo)}</td><td class="c-c">${fmtP(x.real)}</td><td class="c-c">${pill(x.st)}</td>
      <td class="c-c ${x.st === 'Atrasado' ? 'neg' : ''}">${x.dias == null ? '—' : x.dias > 0 ? x.dias + ' d' : (-x.dias) + ' d'}</td><td class="wrap">${x.ind ? esc(x.ind) : '<span class="st-pill warn">Sem indicador</span>'}</td>${usaUpd ? `<td class="c-c">${x.upd ? fmtP(x.upd) : '—'}</td>` : ''}</tr>`).join(''); }).join('');
  const tabela = `<div class="painel p-tabela"><div class="t-head"><div><h2>Detalhamento das ações e entregas</h2><p class="desc">Agrupado por causa (Plano por marca) ou frente (Gestão comercial) · atrasadas primeiro · clique no grupo para recolher · Dias = atraso ou dias até o prazo</p></div>
    <div class="t-ctl"><input type="search" id="paBusca" class="t-sel" placeholder="Pesquisar ação, entrega ou responsável…" value="${esc(FIL.busca)}" style="min-width:260px"><button type="button" class="btn-sec btn-xls" data-acao="excelTabela">${svg('XLS')}<span class="txt">Baixar em Excel</span></button></div></div>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab"><thead><tr><th class="c0">ID</th><th class="c-l">Plano</th><th class="c-l">Marca / Frente</th><th class="c-l">Causa / Objetivo</th><th class="c-l">Ação / Entrega</th><th class="c-l">Responsável</th><th>Prazo</th><th>Prazo real</th><th>Status</th><th>Dias</th><th class="c-l">Indicador</th>${usaUpd ? '<th>Atualizada</th>' : ''}</tr></thead><tbody>${corpo}</tbody></table></div>
    <p class="t-nota" style="margin-top:6px">Mostrando ${vis.length} de ${n} ações.</p></div>`;
  /* status, entregas por mês, responsáveis, qualidade */
  const pSt = `<div class="painel"><h2>Ações por status</h2><p class="desc">${n} ações</p>${A.donut ? '' : ''}${(() => { const it = ['Concluído','Atrasado','Não iniciado','Em andamento'].map(s => ({l:s.toUpperCase(), v:cnt(s), c:COR_ST[s]})); return window.ARA && A.donut ? A.donut(it, v => nf(v, 0)) : ''; })()}</div>`;
  const anoG = H.a, porMes = MES3.map((_, i) => L.filter(x => x.prazo && x.prazo.a === anoG && x.prazo.m === i + 1));
  const pMes = `<div class="painel"><h2>Entregas por mês de prazo · ${anoG}</h2><p class="desc">Verde = concluídas · vermelho = atrasadas · cinza = a vencer</p>
    ${A.graf.colunas({cats:MES3, largura:600, altura:270, destaque:[H.m - 1], fmt:v => nf(v,0), series:[{nome:'Concluídas', cor:'#1E8E5A', vals:porMes.map(g => g.filter(x => x.st === 'Concluído').length || null)}, {nome:'Atrasadas', cor:'#D0504A', vals:porMes.map(g => g.filter(x => x.st === 'Atrasado').length || null)}, {nome:'A vencer', cor:'#9AA6B2', vals:porMes.map(g => g.filter(x => x.st === 'Em andamento' || x.st === 'Não iniciado').length || null)}]})}
    ${L.filter(x => x.prazo && x.prazo.a !== anoG).length ? `<p class="t-nota">${L.filter(x => x.prazo && x.prazo.a !== anoG).length} ação(ões) com prazo em outro ano fora do gráfico.</p>` : ''}</div>`;
  const resps = [...new Set(L.map(x => x.resp || '__SEM'))].map(r => ({r, g:L.filter(x => (x.resp || '__SEM') === r)})).sort((p, q) => q.g.length - p.g.length), mxR = Math.max(1, ...resps.map(x => x.g.length));
  const pResp = `<div class="painel"><h2>Carga por responsável</h2><p class="desc">Ações por status</p>${resps.map(x => `<div class="qlin" style="grid-template-columns:minmax(0,1fr) 34px"><span>${x.r === '__SEM' ? '<i>Sem responsável</i>' : esc(x.r)}</span><b style="text-align:right">${x.g.length}</b></div>
    <div class="qbar" style="margin:-4px 0 10px;width:${(x.g.length / mxR * 100).toFixed(0)}%">${['Concluído','Atrasado','Em andamento','Não iniciado'].map(s => { const c = x.g.filter(y => y.st === s).length; return c ? `<i style="width:${(c / x.g.length * 100).toFixed(1)}%;background:${COR_ST[s]}" ${tip(`${s}: ${c}`)}></i>` : ''; }).join('')}</div>`).join('')}
    ${(() => { const cr = L.filter(x => x.resp), top = resps.find(x => x.r !== '__SEM'); return top && cr.length ? `<p class="t-nota">${esc(top.r)} tem ${pct(top.g.length / cr.length)} das ações com responsável.</p>` : ''; })()}</div>`;
  const ql = (rot, a, tot) => `<div class="qlin"><span>${rot}</span><span>${a} de ${tot} (${pct(div(a, tot))})</span></div><div class="qbar" style="margin:-4px 0 10px"><i style="width:${(div(a, tot) * 100 || 0).toFixed(1)}%;background:var(--blue)"></i></div>`;
  const nConc = L.filter(x => x.st === 'Concluído').length;
  const pQual = `<div class="painel"><h2>Qualidade do cadastro</h2><p class="desc">Campos preenchidos</p>${ql('Com responsável', n - semResp.length, n)}${ql('Com indicador', n - semInd.length, n)}${ql('Concluídas com data real', nConc - conclSemReal.length, nConc)}${usaUpd ? ql('Com data de atualização', comUpd.length, n) : ''}${usaMalha ? ql('Plano por marca com malha acompanhada', L.filter(x => x.malha).length, L.filter(x => x.causa).length) : ''}</div>`;
  /* progresso por causa e resultado nas vendas */
  const causas = [...new Set(L.filter(x => x.idCausa).map(x => x.idCausa))].sort();
  const resultado = (malhaTxt) => {
    if (!FB || !malhaTxt) return null;
    const alvos = malhaTxt.split(/[;,]/).map(s => s.trim()).filter(Boolean), a = FB.max.a, lim = FB.max;
    const ehMarca = alvos.every(s => Object.keys(FB.arvore).includes(norm(s)));
    const ok = r => alvos.some(s => ehMarca ? r.marca === norm(s) : r.malha === s.toUpperCase());
    let c = 0, p = 0, prim = null;
    FB.vendas.forEach(r => { if (!ok(r)) return; const x = r.a*10000 + r.m*100 + r.d; if (!prim || x < prim) prim = x;
      const dentro = r.m < lim.m || (r.m === lim.m && r.d <= lim.d); if (r.a === a && dentro) c += r.q; if (r.a === a - 1 && dentro) p += r.q; });
    const semBase = prim && prim > (a - 1) * 10000 + 101;
    return {c, p, var:semBase ? NaN : div(c, p) - 1, semBase, rot:alvos.map(s => titulo(s)).join(' + ')};
  };
  const linC = causas.map(k => { const g = L.filter(x => x.idCausa === k), nc = g.filter(x => x.st === 'Concluído').length, R = usaMalha ? resultado(g.find(x => x.malha)?.malha) : null; return {k, causa:g[0].causa, marca:g[0].marca, n:g.length, nc, R}; });
  const contra = linC.filter(x => x.nc === x.n && x.R && isFinite(x.R.var) && x.R.var < -.05);
  const pCausa = `<div class="painel p-tabela"><h2>${usaMalha ? 'Causas do Plano por marca e resultado nas vendas' : 'Progresso por causa'}</h2><p class="desc">${usaMalha && FB ? `Volume de 01/01 a ${dois(FB.max.d)}/${dois(FB.max.m)} contra o mesmo período de ${FB.max.a - 1} · coluna MalhaAcompanhada da base` : 'Ações concluídas por causa do Plano por marca'}</p>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab"><thead><tr><th class="c0">Causa</th><th class="c-l">Marca</th><th>Ações concluídas</th><th class="c-l">Progresso</th>${usaMalha ? `<th class="c-l">Malha acompanhada</th><th>${FB ? FB.max.a : ''} (t)</th><th>${FB ? FB.max.a - 1 : ''} (t)</th><th>Variação</th>` : ''}</tr></thead><tbody>
    ${linC.map(x => `<tr><td class="wrap"><b>${esc(x.k)}</b> ${esc(x.causa)}</td><td class="c-l">${esc(x.marca)}</td><td class="c-c">${x.nc} de ${x.n}</td><td class="c-l"><div class="qbar" style="width:120px;height:10px"><i style="width:${(x.nc / x.n * 100).toFixed(0)}%;background:${x.nc === x.n ? '#1E8E5A' : '#E0A100'}"></i></div></td>
      ${usaMalha ? (x.R ? `<td class="c-l">${esc(x.R.rot)}</td><td>${nf(x.R.c,1)}</td><td>${x.R.semBase ? '—' : nf(x.R.p,1)}</td><td class="${x.R.semBase ? '' : x.R.var < 0 ? 'neg' : 'pos'}">${x.R.semBase ? '<span class="st-pill nd">Sem base de comparação</span>' : (x.R.var >= 0 ? '+' : '−') + nf(Math.abs(x.R.var * 100),1) + '%'}</td>` : '<td class="c-l">—</td><td></td><td></td><td></td>') : ''}</tr>`).join('')}</tbody></table></div>
    ${contra.length ? `<div class="faixa-atraso">⚠ ${contra.map(x => `${x.k} está 100% concluída, mas ${x.R.rot} ainda cai ${nf(-x.R.var * 100,1)}% no ano`).join('; ')}. Conclusão de ações não significa resultado: vale revisar o plano da causa.</div>` : ''}</div>`;
  const sinais = [`<b>${nC} de ${n}</b> ações (${pct(div(nC, n))}) estão concluídas${concluAte ? '; todas as que tinham prazo até o mês retrasado foram entregues' : ''}.`,
    atras.length ? `<b>${atras.length}</b> ${atras.length > 1 ? 'ações estão atrasadas' : 'ação está atrasada'} (média de ${nf(mediaAtr,0)} dias): ${atras.slice(0, 4).map(x => x.id).join(', ')}.` : 'Nenhuma ação atrasada.',
    venceMes.length ? `${venceMes.length} ${venceMes.length > 1 ? 'ações vencem' : 'ação vence'} em ${MESES[H.m - 1].toLowerCase()}${venceMes.filter(x => !x.resp).length ? `; ${venceMes.filter(x => !x.resp).length} sem responsável (${venceMes.filter(x => !x.resp).map(x => x.id).join(', ')})` : ''}.` : '',
    resps.find(x => x.r !== '__SEM') ? `${esc(resps.find(x => x.r !== '__SEM').r)} concentra ${resps.find(x => x.r !== '__SEM').g.length} das ${L.filter(x => x.resp).length} ações com responsável e ${atras.filter(x => x.resp === resps.find(y => y.r !== '__SEM').r).length} das ${atras.length} atrasadas.` : '',
    semResp.length ? `${pct(div(semResp.length, n))} das ações não têm responsável${usaUpd && !comUpd.length ? ' e nenhuma tem data de atualização' : ''}.` : ''].filter(Boolean);
  const pSin = `<div class="painel"><h2>Leitura executiva</h2><p class="desc">Gerada a partir da base e dos filtros</p><ul class="lei">${sinais.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
  const sel = (id, rot, k, lista, fmt) => `<div class="fl"><span class="lb">${rot}</span><select id="${id}" class="t-sel" style="width:100%;min-width:0" data-k="${k}"><option value="">Todos</option>${lista.map(v => `<option value="${esc(v)}"${String(FIL[k]) === String(v) ? ' selected' : ''}>${esc(fmt ? fmt(v) : v)}</option>`).join('')}</select></div>`;
  const filtros = `<div class="filtros"><div class="filtros-top"><b>${svg('FILTRO')}Filtros</b><button type="button" class="f-limpar" data-acao="paLimpar">${svg('X')}Limpar todos os filtros</button></div>
    <div class="filtros-grid" style="grid-template-columns:repeat(7,minmax(0,1fr))">${sel('paF1','Tipo de plano','tipo',opcs('tipo'))}${sel('paF2','Marca','marca',opcs('marca'))}${sel('paF3','Frente','frente',opcs('frente'))}
    ${sel('paF4','Responsável','resp',[...opcs('resp'), ...(todos.some(x => !x.resp) ? ['__SEM'] : [])], v => v === '__SEM' ? 'Sem responsável' : v)}${sel('paF5','Status','status',['Atrasado','Em andamento','Não iniciado','Concluído'])}${sel('paF6','Prazo (ano)','ano',opcs('ano'))}${sel('paF7','Prazo (mês)','mes',opcs('mes'), v => MESES[v - 1])}</div>
    <p class="t-nota" style="margin-top:8px">Filtros só desta tela (o plano não tem as dimensões de vendas).</p></div>`;
  A.mostrarBaixar(true);
  A.conteudo(`<div id="telaCap">
  <div class="f-head"><div><div class="eyb">PLANO DE AÇÃO</div><h1>${esc(tit)}</h1><p>Acompanhamento diário · ${n} ações · ${tipos.map(t => `${esc(t)} (${L.filter(x => x.tipo === t).length})`).join(' e ')}</p></div><div class="atual">${A.atualizado(B)}Hoje: <b>${A.dataTxt(H)}</b></div></div>
  ${filtros}
  ${kpis}
  ${atencao}
  ${tabela}
  <div class="t-grid2">${pSt}${pMes}</div>
  <div class="t-grid2">${pResp}${pQual}</div>
  ${pCausa}
  ${pSin}
  <p class="rodape-nota">Atrasada = ação não concluída cujo prazo (último dia do mês indicado; em prazos como "out-nov/26" vale o último mês) já passou · Status Concluído vem da base · Base: ${esc('Base_Plano_Acao_PowerBI.xlsx')}, aba fat_PlanoAcao.</p></div>`);
  ESTADO = {L, usaUpd};
}
let ESTADO = null;
function excel(){
  const E = ESTADO, d = new Date();
  const L = E.L.map(x => [{v:x.id}, {v:x.tipo}, {v:x.marca || x.frente}, {v:x.causa || x.objetivo}, {v:x.acao || x.entrega}, {v:x.resp || 'Sem responsável'}, {v:fmtP(x.prazo)}, {v:fmtP(x.real)}, {v:x.st, bg:x.st === 'Atrasado' ? 'FBEAEA' : x.st === 'Concluído' ? 'E7F5EE' : undefined}, {v:x.dias}, {v:x.ind}, {v:x.com}]);
  return A.montarXlsx([{aba:'Plano de ação', titulo:'Plano de ação', sub:[`Gerado em ${d.toLocaleDateString('pt-BR')} · atraso calculado com a data de hoje`], cab:['ID','Plano','Marca / Frente','Causa / Objetivo','Ação / Entrega','Responsável','Prazo','Prazo real','Status','Dias','Indicador','Comentário'], larg:[10,16,18,36,44,18,10,10,13,7,24,40], linhas:L}], `Plano_de_acao_${A.carimbo()}.xlsx`);
}
let tBusca = null;
A.registrar(COD, {render, excel, excelRot:'Excel (ações e entregas)',
  acao(ac){ if (ac === 'paLimpar'){ FIL = {tipo:'', marca:'', frente:'', resp:'', status:'', ano:'', mes:'', busca:''}; render(); } },
  change(ev){ const k = ev.target.dataset && ev.target.dataset.k; if (k){ FIL[k] = ev.target.value; render(); } },
  input(ev){ if (ev.target.id === 'paBusca'){ FIL.busca = ev.target.value; clearTimeout(tBusca); tBusca = setTimeout(() => { const pos = ev.target.selectionStart; render(); const i = document.getElementById('paBusca'); if (i){ i.focus(); try{ i.setSelectionRange(pos, pos); }catch(e){} } }, 300); } }});
})();
