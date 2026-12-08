/* Portal Comercial ARA Têxtil · tela Apresentação Conselho (v79) */
(function(){
'use strict';
const A = window.ARA; if (!A) return;
const COD = 'CONSELHO';
const {esc, nf, pct, tons, mi, sinal, div, titulo, dois, svg, tip, iTip, corMarca, MESES, MES3, MES3c} = A;
const ORD_M = {FASHION:1, NACIONAL:2, 'SUPER PROMO':3};
const COR = {ant:'#B9C2CF', ano:'#0B3A6E', plan:'#6EB6F2'};
let ST = {aT:null, mT:null, anosP:null, aG:null, apres:false, sec:0};

function render(){
  const FB = A.fb();
  if (!FB){ A.carregando('Carregando a base de vendas…'); A.garantirFB().then(() => { if (A.rotaAtual() === COD) render(); }, e => A.erro('Não foi possível carregar a base de vendas', e)); return; }
  const H = new Date(), ymH = H.getFullYear()*100 + H.getMonth() + 1;
  const anos = [...new Set([...FB.vendas.map(r => r.a), ...FB.metas.map(x => x.a)])].sort((x, y) => y - x);
  /* último mês fechado */
  const fechado = ymH - 1 - (ymH % 100 === 1 ? 88 : 0);
  if (!ST.aT){ ST.aT = Math.floor(Math.min(fechado, FB.max.ym) / 100); ST.mT = Math.min(fechado, FB.max.ym) % 100; }
  if (!ST.aG) ST.aG = FB.max.a;
  if (!ST.anosP) ST.anosP = new Set(anos.filter(a => a >= 2023));
  const secoes = [tabelaMetas(FB, anos), participacao(FB, anos), graficos(FB, anos)];
  A.mostrarBaixar(true);
  const tituloPag = textoTitulo(FB);
  A.conteudo(`<div id="telaCap">
  <div class="f-head"><div><div class="eyb">APRESENTAÇÃO CONSELHO</div><h1>${esc(tituloPag)}</h1><p>Meta e realizado por marca e malha, participação e vendas mensais</p></div>
    <div class="atual">${A.atualizado(FB)}Dados até <b>${A.dataTxt(FB.max)}</b><div class="t-ctl no-cap" style="justify-content:flex-end;margin-top:8px"><button type="button" class="btn-sec dest" data-acao="csApres">${svg('TELA')}<span class="txt">Modo apresentação</span></button><button type="button" class="btn-sec" data-acao="baixar">${svg('PDF')}<span class="txt">Baixar PDF</span></button></div></div></div>
  ${A.faixaAtraso(['vendas'])}
  ${secoes.map((s, i) => `<section class="apres-sec${i === ST.sec ? ' atual' : ''}" data-sec="${i}">${s}</section>`).join('')}
  <p class="rodape-nota">YTD META = meta do ano inteiro · A meta da Dry Confort não entra, como no Farol · Plan de faturamento: dim_MetaValor "Faturamento total" · Semáforo: verde = meta atingida, amarelo = até 10% abaixo, vermelho = mais de 10% abaixo.</p>
  <div class="apres-nav no-cap"><button type="button" data-acao="csSec" data-d="-1" aria-label="Seção anterior">◀</button><span id="csPos">${ST.sec + 1} / ${secoes.length}</span><button type="button" data-acao="csSec" data-d="1" aria-label="Próxima seção">▶</button><button type="button" data-acao="csApres">Sair ✕</button></div></div>`);
  document.body.classList.toggle('apres-on', ST.apres);
}
function textoTitulo(FB){
  const a = ST.aG, G = dadosGraf(FB, a);
  if (!isFinite(G.t.pYtd)) return `Vendas de ${a}`;
  return `Até ${MESES[G.ult - 1].toLowerCase()}, o volume de ${a} está ${pct(Math.abs(G.t.pYtd - 1),1)} ${G.t.pYtd < 1 ? 'abaixo' : 'acima'} do orçado: ${nf(G.t.yR,0)} t contra ${nf(G.t.yP,0)} t`;
}
/* ---------- seção 1: meta × realizado por mês e malha ---------- */
function tabelaMetas(FB, anos){
  const a = ST.aT, mT = ST.mT, ymMax = FB.max.ym;
  const meta = new Map(), real = new Map(), metaAno = new Map();
  FB.metas.forEach(x => { if (x.a !== a) return; metaAno.set(x.k, (metaAno.get(x.k) || 0) + x.meta); if (x.m <= mT) meta.set(x.k + '|' + x.m, (meta.get(x.k + '|' + x.m) || 0) + x.meta); });
  FB.vendas.forEach(r => { if (r.a !== a || r.m > mT) return; real.set(r.k + '|' + r.m, (real.get(r.k + '|' + r.m) || 0) + r.q); });
  const ks = [...new Set([...metaAno.keys(), ...[...real.keys()].map(k => k.split('|').slice(0, 2).join('|'))])];
  const marcas = [...new Set(ks.map(k => k.split('|')[0]))].sort((x, y) => (ORD_M[x] || 9) - (ORD_M[y] || 9));
  const meses = [...Array(mT)].map((_, i) => i + 1);
  const lin = (pred) => { const me = meses.map(m => ks.filter(pred).reduce((s, k) => s + (meta.get(k + '|' + m) || 0), 0)), re = meses.map(m => ks.filter(pred).reduce((s, k) => s + (real.get(k + '|' + m) || 0), 0));
    const yM = ks.filter(pred).reduce((s, k) => s + (metaAno.get(k) || 0), 0), yR = re.reduce((s, x) => s + x, 0); return {me, re, yM, yR, dif:yR - yM, p:div(yR, yM)}; };
  let gi = 0;
  const row = (rot, o, cls, attrs, st) => `<tr class="${cls}"${attrs}${st}><td>${rot}</td>${meses.map((m, i) => `<td class="sep">${nf(o.me[i],0)}</td><td>${nf(o.re[i],0)}</td>`).join('')}<td class="sep">${o.yM ? nf(o.yM,0) : '—'}</td><td>${nf(o.yR,0)}</td><td class="${o.dif < 0 ? 'neg' : 'pos'}">${o.yM ? sinal(o.dif,0) : (o.yR ? '+' + nf(o.yR,0) : '—')}</td><td>${o.yM ? pct(o.p) : '<span class="st-pill nd">Sem meta</span>'}</td></tr>`;
  let corpo = '';
  marcas.forEach(mc => { gi++; const [c, ct, pp] = corMarca(mc);
    corpo += row(`<span class="seta-g">▾</span>${esc(mc)}`, lin(k => k.startsWith(mc + '|')), 'marca grp-h cs-marca', ` data-g="cs${gi}"`, ` style="--c:${c};--ct:${ct};--p:${pp}%"`);
    ks.filter(k => k.startsWith(mc + '|')).sort().forEach(k => { corpo += row(esc(titulo(k.split('|')[1])), lin(x => x === k), 'malha', ` data-gp="cs${gi}"`, ''); }); });
  corpo += row('Total', lin(() => true), 'total', '', '');
  const optA = anos.map(x => `<option value="${x}"${x === a ? ' selected' : ''}>${x}</option>`).join(''), optM = MESES.map((n, i) => `<option value="${i + 1}"${i + 1 === mT ? ' selected' : ''}>${n}</option>`).join('');
  return `<div class="painel p-tabela"><div class="t-head"><div><h2>Meta × realizado por mês e malha · ${a}</h2><p class="desc">Toneladas · de janeiro até o mês escolhido${a*100 + mT >= ymMax ? ` (dados até ${A.dataTxt(FB.max)})` : ''} · ⓘ YTD META = meta do ano inteiro; YTD REAL = realizado até o mês escolhido · clique na marca para recolher</p></div>
    <div class="t-ctl"><div><span class="lb">Ano</span><select id="csAT" class="t-sel" style="min-width:90px">${optA}</select></div><div><span class="lb">Mês (só esta tabela)</span><select id="csMT" class="t-sel">${optM}</select></div><button type="button" class="btn-sec btn-xls" data-acao="excelTabela">${svg('XLS')}<span class="txt">Baixar em Excel</span></button></div></div>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab cs-tab"><thead><tr><th rowspan="2" class="c0">Marcas e malhas</th>${meses.map(m => `<th colspan="2" class="sep">${MES3[m - 1]}</th>`).join('')}<th colspan="4" class="sep tot">TOTAL GERAL</th></tr>
    <tr>${meses.map(() => '<th class="sep">Meta</th><th>Real</th>').join('')}<th class="sep tot">YTD META</th><th class="tot">YTD REAL</th><th class="tot">DIF</th><th class="tot">%</th></tr></thead><tbody>${corpo}</tbody></table></div></div>`;
}
/* ---------- seção 2: participação ---------- */
function participacao(FB, anos){
  const sel = anos.filter(a => ST.anosP.has(a)).sort((x, y) => x - y);
  const q = new Map(); FB.vendas.forEach(r => { if (!ST.anosP.has(r.a)) return; q.set(r.a + '|' + r.k, (q.get(r.a + '|' + r.k) || 0) + r.q); });
  const tot = a => [...q].filter(([k]) => k.startsWith(a + '|')).reduce((s, [, v]) => s + v, 0), totAll = sel.reduce((s, a) => s + tot(a), 0);
  const ks = [...new Set([...q.keys()].map(k => k.split('|').slice(1).join('|')))];
  const marcas = [...new Set(ks.map(k => k.split('|')[0]))].sort((x, y) => (ORD_M[x] || 9) - (ORD_M[y] || 9));
  const v = (a, pred) => ks.filter(pred).reduce((s, k) => s + (q.get(a + '|' + k) || 0), 0);
  const cel = pred => sel.map(a => `<td>${pct(div(v(a, pred), tot(a)),1)}</td>`).join('') + `<td><b>${pct(div(sel.reduce((s, a) => s + v(a, pred), 0), totAll),1)}</b></td>`;
  let gi = 0, corpo = '';
  marcas.forEach(mc => { gi++; const [c] = corMarca(mc);
    corpo += `<tr class="grp-h cs-pm" data-g="cp${gi}" style="--c:${c}"><td><span class="seta-g">▾</span>${esc(mc)}</td>${cel(k => k.startsWith(mc + '|'))}</tr>`;
    ks.filter(k => k.startsWith(mc + '|')).sort().forEach(k => { corpo += `<tr class="malha" data-gp="cp${gi}"><td>${esc(titulo(k.split('|')[1]))}</td>${cel(x => x === k)}</tr>`; }); });
  corpo += `<tr class="total"><td>Total</td>${sel.map(() => '<td>100,0%</td>').join('')}<td>100,0%</td></tr>`;
  return `<div class="painel p-tabela"><div class="t-head"><div><h2>Participação das marcas e malhas no volume de vendas</h2><p class="desc">% do volume (t) de cada ano${sel.includes(FB.max.a) ? ` · ${FB.max.a} parcial, até ${A.dataTxt(FB.max)}` : ''} · Total = soma dos anos marcados</p></div>
    <div class="t-ctl"><div><span class="lb">Ano (só esta tabela · seleção múltipla)</span><div class="anos-ck">${anos.filter(a => a >= 2023).sort((x, y) => x - y).map(a => `<button type="button" class="chip${ST.anosP.has(a) ? ' on' : ''}" style="--c:var(--blue);--ct:var(--blue)" data-acao="csAno" data-a="${a}">${a}</button>`).join('')}</div></div></div></div>
    <div class="tab-mes-wrap"><table class="tab-mes t-tab"><thead><tr><th class="c0">Marcas e malhas</th>${sel.map(a => `<th>${a}</th>`).join('')}<th class="tot">Total</th></tr></thead><tbody>${corpo}</tbody></table></div></div>`;
}
/* ---------- seção 3: gráficos ---------- */
function dadosGraf(FB, a){
  const ult = a < FB.max.a ? 12 : a === FB.max.a ? FB.max.m : 0;
  const mk = (filtro, campo, planFn) => {
    const r = y => MES3.map((_, i) => { if (y === a && i + 1 > ult) return 0; return FB.vendas.filter(x => x.a === y && x.m === i + 1 && filtro(x)).reduce((s, x) => s + x[campo], 0); });
    const ant = r(a - 1), atu = r(a), plan = MES3.map((_, i) => planFn(i + 1));
    const yR = atu.slice(0, ult).reduce((s, x) => s + x, 0), yA = ant.slice(0, ult).reduce((s, x) => s + x, 0), yP = plan.slice(0, ult).reduce((s, x) => s + (x || 0), 0);
    return {ant, atu, plan, yR, yA, yP, pYtd:div(yR, yP), pMes:ult ? div(atu[ult - 1], plan[ult - 1]) : NaN};
  };
  const metaT = (pred) => m => { const s = FB.metas.filter(x => x.a === a && x.m === m && pred(x)).reduce((t, x) => t + x.meta, 0); return s || null; };
  return {ult, t:mk(() => true, 'q', metaT(() => true)), v:mk(() => true, 'v', m => { const v = FB.metaValor['FATURAMENTO TOTAL|' + (a*100 + m)]; return isFinite(v) ? v : null; }), sp:mk(x => x.marca === 'SUPER PROMO', 'q', metaT(x => x.marca === 'SUPER PROMO'))};
}
const sem = p => !isFinite(p) ? 'nd' : p >= 1 ? 'ok' : p >= .9 ? 'warn' : 'bad';
function bloco(titulo_, d, a, fmt, fmtY, ult, extra){
  const nomeMes = ult ? MESES[ult - 1].toLowerCase() : '';
  const txt = isFinite(d.pMes) && isFinite(d.pYtd) ? `${titulo_.split(' ')[0] === 'Venda' ? 'Realizado' : 'Realizado'} ${pct(Math.abs(d.pMes - 1),2)} ${d.pMes < 1 ? 'inferior' : 'superior'} ao orçado para ${nomeMes} e ${pct(Math.abs(d.pYtd - 1),2)} ${d.pYtd < 1 ? 'inferior' : 'superior'} ao orçado acumulado.` : 'Sem orçamento para o período.';
  return `<div class="t-grid21"><div class="painel"><h2><span class="sem ${sem(d.pYtd)}"></span>${esc(titulo_)}</h2><p class="desc">Real ${a - 1}, real ${a} e plano ${a}${extra || ''}</p>
    ${A.graf.colunas({cats:MES3, largura:900, altura:290, fmt, fmtEixo:fmtY, series:[{nome:'Real ' + String(a - 1).slice(2), cor:COR.ant, vals:d.ant}, {nome:'Real ' + String(a).slice(2), cor:COR.ano, vals:d.atu}, {nome:'Plan ' + String(a).slice(2), cor:COR.plan, vals:d.plan}]})}
    <div class="caixa-txt">${esc(txt)}</div></div>
    <div class="painel"><h2><span class="sem ${sem(d.pYtd)}"></span>Acumulada YTD</h2><p class="desc">Janeiro a ${nomeMes}${a === A.fb().max.a ? ` (até ${A.dataTxt(A.fb().max)})` : ''}</p>
    ${A.graf.colunas({cats:['YTD'], largura:300, altura:290, fmt, fmtEixo:fmtY, series:[{nome:'Real ' + String(a - 1).slice(2), cor:COR.ant, vals:[d.yA]}, {nome:'Real ' + String(a).slice(2), cor:COR.ano, vals:[d.yR]}, {nome:'Plan ' + String(a).slice(2), cor:COR.plan, vals:[d.yP]}]})}
    <p class="t-nota">${isFinite(d.pYtd) ? `${pct(d.pYtd,1)} do plano acumulado` : ''}</p></div></div>`;
}
function graficos(FB, anos){
  const a = ST.aG, G = dadosGraf(FB, a), f0 = v => nf(v, 0), f2 = v => nf(v / 1e6, 2), fM = v => nf(v / 1e6, 0);
  const optA = anos.map(x => `<option value="${x}"${x === a ? ' selected' : ''}>${x}</option>`).join('');
  return `<div class="painel no-exp" style="padding:12px 18px"><div class="t-head" style="padding-right:0"><div><h2>Vendas mensais e acumuladas</h2><p class="desc" style="margin:0">Comparação sempre com o ano anterior · mês sem venda aparece como 0</p></div>
    <div class="t-ctl"><div><span class="lb">Ano (só os gráficos)</span><select id="csAG" class="t-sel" style="min-width:90px">${optA}</select></div></div></div></div>
    ${bloco('Venda mensal (t)', G.t, a, f0, f0, G.ult)}
    ${bloco('Venda mensal (R$ Mi)', G.v, a, f2, fM, G.ult, ` · ${iTip('Plan de faturamento: dim_MetaValor "Faturamento total". A conta meta em toneladas × meta de preço pode dar valor diferente.')}`)}
    ${bloco('Venda mensal Baixo Giro · Super Promo (t)', G.sp, a, f0, f0, G.ult)}
    <div class="cht-leg" style="justify-content:center"><span><span class="sem ok"></span>Meta atingida ou superada</span><span><span class="sem warn"></span>Até 10% abaixo da meta</span><span><span class="sem bad"></span>Mais de 10% abaixo da meta</span></div>`;
}
function excel(){
  const FB = A.fb(), a = ST.aT, mT = ST.mT, d = new Date(), N = '#,##0';
  const meses = [...Array(mT)].map((_, i) => i + 1), metaAno = new Map(), meta = new Map(), real = new Map();
  FB.metas.forEach(x => { if (x.a !== a) return; metaAno.set(x.k, (metaAno.get(x.k) || 0) + x.meta); meta.set(x.k + '|' + x.m, (meta.get(x.k + '|' + x.m) || 0) + x.meta); });
  FB.vendas.forEach(r => { if (r.a === a && r.m <= mT) real.set(r.k + '|' + r.m, (real.get(r.k + '|' + r.m) || 0) + r.q); });
  const ks = [...new Set([...metaAno.keys(), ...[...real.keys()].map(k => k.split('|').slice(0, 2).join('|'))])].sort((x, y) => (ORD_M[x.split('|')[0]] || 9) - (ORD_M[y.split('|')[0]] || 9) || x.localeCompare(y));
  const L = ks.map(k => { const re = meses.map(m => real.get(k + '|' + m) || 0), yR = re.reduce((s, x) => s + x, 0), yM = metaAno.get(k) || 0;
    return [{v:k.split('|')[0]}, {v:titulo(k.split('|')[1])}, ...meses.flatMap((m, i) => [{v:+(meta.get(k + '|' + m) || 0).toFixed(3), nf:N}, {v:+re[i].toFixed(3), nf:N}]), {v:+yM.toFixed(3), nf:N}, {v:+yR.toFixed(3), nf:N}, {v:+(yR - yM).toFixed(3), nf:'#,##0;[Red]-#,##0'}, {v:yM ? +(yR / yM).toFixed(5) : null, nf:'0.0%'}]; });
  return A.montarXlsx([{aba:'Meta x realizado', titulo:`Meta × realizado por mês e malha · ${a} (toneladas)`, sub:[`Gerado em ${d.toLocaleDateString('pt-BR')} · YTD META = meta do ano inteiro · sem a meta da Dry Confort`], cab:['Marca','Malha', ...meses.flatMap(m => [MES3[m - 1] + ' Meta', MES3[m - 1] + ' Real']), 'YTD META','YTD REAL','DIF','%'], larg:[14,18, ...meses.flatMap(() => [9,9]), 11,11,10,8], linhas:L}], `Apresentacao_Conselho_${a}_${A.carimbo()}.xlsx`);
}
function navSec(dl){ const n = document.querySelectorAll('.apres-sec').length; ST.sec = (ST.sec + dl + n) % n; document.querySelectorAll('.apres-sec').forEach((s, i) => s.classList.toggle('atual', i === ST.sec)); const p = document.getElementById('csPos'); if (p) p.textContent = `${ST.sec + 1} / ${n}`; window.scrollTo(0, 0); }
document.addEventListener('keydown', e => { if (!ST.apres || A.rotaAtual() !== COD) return; if (e.key === 'ArrowRight' || e.key === 'PageDown'){ e.preventDefault(); navSec(1); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp'){ e.preventDefault(); navSec(-1); } else if (e.key === 'Escape'){ ST.apres = false; document.body.classList.remove('apres-on'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } });
window.addEventListener('hashchange', () => { if (A.rotaAtual() !== COD && ST.apres){ ST.apres = false; document.body.classList.remove('apres-on'); } });
A.registrar(COD, {render, excel, excelRot:'Excel (meta × realizado por mês e malha)',
  acao(ac, el){
    if (ac === 'csApres'){ ST.apres = !ST.apres; ST.sec = 0; document.body.classList.toggle('apres-on', ST.apres); document.querySelectorAll('.apres-sec').forEach((s, i) => s.classList.toggle('atual', i === 0)); const p = document.getElementById('csPos'); if (p) p.textContent = `1 / ${document.querySelectorAll('.apres-sec').length}`;
      try{ if (ST.apres && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else if (!ST.apres && document.fullscreenElement) document.exitFullscreen().catch(() => {}); }catch(e){} }
    else if (ac === 'csSec') navSec(+el.dataset.d);
    else if (ac === 'csAno'){ const a = +el.dataset.a; if (ST.anosP.has(a)){ if (ST.anosP.size > 1) ST.anosP.delete(a); } else ST.anosP.add(a); render(); }
  },
  change(ev){ const id = ev.target.id; if (id === 'csAT'){ ST.aT = +ev.target.value; render(); } else if (id === 'csMT'){ ST.mT = +ev.target.value; render(); } else if (id === 'csAG'){ ST.aG = +ev.target.value; render(); } }});
})();
