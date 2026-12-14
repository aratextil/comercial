# RELATORIO MESTRE DE CONTINUIDADE — TRACKFIT v24.5

## Base oficial
- Base tecnica: v23-TELA2-AJUSTADA enviada em 19/11/2026.
- Preservar arquitetura existente e localStorage `gymwp.v1`.
- Telas 1 (Home) e 2 (Treinos) sao a base visual validada e devem evoluir incrementalmente.

## Design System
- Mockup premium TrackFit continua como referencia visual obrigatoria.
- Fundo #061014; cards #0D1B22; bordas #26414F; verde #00E56B; azul #288CFF; laranja #FF7A17; vermelho #EE414D.

## Anatomia realista v24.1
- E proibido substituir os mapas por boneco geometrico simplificado.
- Assets ficam em `assets/anatomia/`.
- Verde = principal; azul = secundario; cinza = demais regioes.
- Home seleciona imagem pela ficha do dia.
- Tela Treinos seleciona imagem por cada ficha.
- Ficha completa usa mapa anatomico da ficha.
- Tela de exercicio usa mapa especifico pelo nome e pelos musculos cadastrados no exercicio.
- Modo Foco usa mapa do exercicio atual e miniatura do proximo exercicio.
- Regras atuais cobrem push, pull, pernas, peito superior/triceps, peito/triceps, ombros, costas/biceps, biceps, triceps, quadriceps/gluteos, posterior/gluteos, panturrilhas, core e lombar/gluteos.
- `assets/anatomia/anatomia-map.json` documenta os assets e palavras-chave.

## Fichas Thiago
- A: Peito, Ombros, Triceps e Abdomen -> push.
- B: Costas, Lombar, Biceps e Abdomen -> pull.
- C: Quadriceps, Gluteos, Posterior e Panturrilha -> pernas.

## Exercicios por tempo
- Meta e referencia, nunca limite.
- Iniciar serie -> 10s preparacao -> cronometro progressivo ilimitado -> Encerrar Serie -> salva tempo -> conclui serie -> descanso automatico.
- Progressao por consistencia: meta 60s e todas as series >=70s permite sugerir 70s; se nao consolidar, manter; queda relevante permite ajuste conservador.

## Audios oficiais
- `assets/preparacao-para-o-treino.mp3`
- `assets/audio-fim-treino.mp3`
- `assets/audio-iniciar-treino.mp3`
- Ordem fixa: preparacao -> contagem dos ultimos 10s -> iniciar treino. Sem sobreposicao.

## Persistencia
- Manter chave `gymwp.v1`.
- Preservar historico, cargas, progressao, timers, cardio, nutricao, compras, backup e configuracoes.

## Arquivos principais
- `index.html`
- `manifest.json`
- `sw.js`
- `assets/anatomia/*`
- `assets/profile-thiago.png`

## Validacao obrigatoria em futuras versoes
1. `node --check` no JavaScript.
2. `unzip -t` no pacote.
3. Testar Home A/B/C e confirmar imagem correta.
4. Testar Treinos A/B/C e confirmar imagem correta.
5. Abrir exercicios de peito, costas, biceps, triceps, quadriceps, posterior, panturrilha, core e lombar e conferir a imagem correspondente.
6. Testar Modo Foco e proximo exercicio.
7. Confirmar que nenhum boneco SVG geometrico reapareceu nas telas com anatomia.


### Refinamentos v24.2
- Miniaturas anatômicas dos cards aumentadas em aproximadamente 25% e assets recortados para reduzir margens brancas.
- Cards de treino ampliados apenas o necessário para preservar legibilidade.
- Estimativa de duração recalculada por séries, tempo médio de execução e descansos; histórico inválido abaixo de 10 minutos é ignorado.
- Quando há histórico válido, a previsão combina 65% do cálculo técnico e 35% da média dos últimos três treinos.
- Descanso recolhido compactado e posicionado acima da navegação, sem cobrir o rodapé.
- Cache oficial: trackfit-v24-2-refinamentos.


#### Ajuste v24.3 — anatomia integrada ao tema escuro
- Removido o fundo branco programático dos containers anatômicos da Home e da tela Treinos.
- Miniaturas passam a usar fundo transparente, preservando o fundo escuro do próprio card.
- Imagens anatômicas devem ser fornecidas como PNG RGBA ou WebP com canal alpha real.
- object-fit dos cards alterado para contain para evitar recortes artificiais e retângulos claros.
- Cache oficial atualizado para trackfit-v24-3-transparente.
- Persistência gymwp.v1 e toda a lógica funcional foram preservadas.


#### v24.5 — correção dos assets anatômicos
- Corrigido erro da v24.4 que repetia a prancha completa em cada miniatura.
- Gerados 14 arquivos anatômicos individuais em assets/anatomia/.
- Cada miniatura contém somente o mapa correspondente à ficha ou grupo muscular.
- Removidos títulos/legendas da imagem e aplicado recorte dedicado 360x480.
- Fundo claro removido para transparência e integração com cards escuros.
- Cache: trackfit-v24-5-assets-individuais.
- gymwp.v1 preservado.


##### v24.7.1 — recuperação da Tela 3
- Corrigida tela vazia ao abrir index.html.
- Em vez de substituir grande bloco funcional, a Tela 3 reutiliza focusScreen, composição já existente e validada na base v24.5.
- Home, Treinos, nutrição, cardio, evolução e persistência permanecem da base original.
- gymwp.v1 preservado.
- Cache atualizado: trackfit-v24-7-1-tela3.


##### v24.7.3 — fidelidade final da Tela 3
- Anatomia do exercício atual ampliada e miniatura do próximo ampliada.
- Vídeo continua condicionado ao cadastro já existente.
- Controles de série/carga/repetições ampliados.
- Descanso padronizado e ampliado nos modos Normal e Foco: anel 82px, tempo 42px, -15s, Pausar, +15s e Pular descanso.
- Próximo exercício passa a exibir músculos, séries/repetições, próxima carga quando disponível e descanso.
- Modo normal mantém navegação e recebe botão explícito MODO FOCO / TELA CHEIA.
- Layout permite rolagem vertical em vez de comprimir cards.
- 14 assets anatômicos, anatomia-map, perfis e gymwp.v1 preservados.
- Cache: trackfit-v24-7-3-tela3-fiel.


##### v24.7.4 — Tela 3 fiel ao mockup
- Anatomia do exercício atual ampliada para ~86x94 px e próximo exercício para ~72x80 px.
- Botão Ver vídeo permanece visível quando existir vídeo cadastrado.
- Controle de carga preserva - / valor / + e usa DEFINIR quando ainda não há carga.
- Último registro prioriza carga e repetições quando disponíveis.
- Painel de descanso ampliado: anel 88 px, contador 44 px e controles maiores.
- Próximo exercício e fila Depois disso receberam hierarquia, carga quando disponível e melhor legibilidade.
- Cabeçalho e tipografia da Tela Normal ampliados.
- Scroll vertical liberado para evitar compressão dos cards.
- Modo Foco compartilha exatamente o mesmo estado funcional.
- gymwp.v1 e os 14 assets anatômicos preservados.


##### v24.7.5 — correção cirúrgica da Tela 3
- CSS refeito sobre a estrutura real do focusScreen, removendo o conflito que impedia anatomias de crescer.
- Exercício atual: anatomia 92x100px, tipografia maior e card sem vazio residual.
- Vídeo aparece quando houver cadastro de vídeo para o exercício.
- Carga recebe controles - / DEFINIR ou valor / +.
- Última série prioriza carga e repetições, com data apenas como fallback.
- Descanso ampliado: anel 90px, tempo 46px, botões maiores e estado Aguardar antes de iniciar.
- Próximo exercício: anatomia 74x82px, músculos, carga e descanso.
- Depois disso: número circular, séries/repetições e carga quando disponível.
- Cabeçalho, tipografia e espaçamentos expandidos, com scroll vertical.
- Normal e Foco continuam compartilhando a mesma sessão e gymwp.v1.


##### v24.7.6 — correção de tela vazia
- Corrigido ReferenceError em focusScreen: a variável hasV era usada no template sem ser declarada.
- hasV agora é calculada a partir do vídeo cadastrado do exercício antes da renderização.
- Layout e ajustes visuais da v24.7.5 preservados.
- Cache atualizado para trackfit-v24-7-6-runtime-fix.
- gymwp.v1 e assets preservados.


##### v24.7.7 — polimento seguro da Tela 3
- Alterações limitadas a CSS e identidade de versão; nenhuma lógica central do treino foi reescrita.
- Anatomia do exercício atual e próximo exercício ampliadas.
- Cabeçalho e perfil ampliados na tela normal.
- Cards recebem mais respiro vertical e scroll permanece liberado.
- Descanso ampliado mantendo o mesmo timer/estado funcional já validado.
- Modo Foco recebe escala visual maior e mantém a mesma sessão.
- gymwp.v1, timers, séries, carga e 14 assets anatômicos preservados.

###### v24.7.8 - descanso dual por modo
- Tela normal: card laranja ocultado; frest recolhido e rp expandido preservados.
- Ao concluir serie, popup abre automaticamente e pode ser recolhido sem parar o timer.
- Modo Foco: frest e rp ocultos; somente o card laranja permanece.
- Alternar Normal/Foco preserva o mesmo timer T.
- Ao sair do Foco durante descanso, o cronometro reaparece recolhido.
- Anatomias e fila receberam refinamento final de escala/espacamento.
- gymwp.v1 preservado.


###### v24.7.9 — barra global de treino em andamento
- Barra de sessão ativa centralizada no render global e exibida em todas as telas fora da própria Tela 3 e da tela de conclusão.
- Removida a injeção da barra dentro de hdr para evitar duplicidade entre telas.
- Nome do treino e cronômetro passam a ser clicáveis e retornam diretamente para exercicio, preservando S.ui.exIdx, timer, séries e cargas.
- Pausar/Retomar e Finalizar permanecem ações independentes na mesma barra.
- Navegar por Home, Treinos, Cardio, Evolução, Nutrição e Mais não perde mais o caminho de retorno ao treino ativo.
- gymwp.v1 e descanso dual da v24.7.8 preservados.
- Cache: trackfit-v24-7-9-sessao-global.
