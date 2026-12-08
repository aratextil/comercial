/* Portal Comercial ARA Têxtil · Portal dos Distribuidores dentro do Portal Comercial (v79)
   O painel fica na pasta distribuidores/ (index.html + Dados Consolidados.xlsx) e abre aqui sem segundo login.
   Liberação: coluna PORTAL_DISTRIBUIDORES = SIM na usuarios.xlsx. Lojas: coluna ESCOPO (TODOS ou nomes separados por ;). */
(function(){
'use strict';
const A = window.ARA; if (!A) return;
const COD = 'PORTAL_DISTRIBUIDORES';
function render(){
  const s = A.sessaoDist();
  if (!s){ A.erro('Acesso não liberado', 'Seu usuário não tem o Portal dos Distribuidores liberado.'); return; }
  A.mostrarBaixar(false);
  A.conteudo(`<div class="painel no-exp" style="padding:0;overflow:hidden">
    <iframe id="pdFrame" src="distribuidores/index.html?v=${encodeURIComponent(A.versao)}" title="Portal dos Distribuidores"
      style="display:block;width:100%;height:calc(100dvh - 120px);min-height:620px;border:0;background:var(--card)"></iframe></div>
    <p class="t-nota" style="margin-top:8px">Lojas liberadas: <b>${A.esc(s.admin ? 'todas' : s.lojas.join(' · ') || 'nenhuma')}</b> (coluna ESCOPO da usuarios.xlsx). A impressão e o PDF ficam no botão do próprio painel.</p>`);
}
A.registrar(COD, {render});
})();
