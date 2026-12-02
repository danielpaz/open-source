# Padrão de rolagem e toque do acervo galer.ia.br

Definido em 2026-10-18, depois que no Regio a aposta de lances ficou escondida no celular: o tabuleiro ocupava a tela,
não deixava rolar e a página "voltava ao topo" ao soltar o dedo. Vale para todo app do acervo que tenha superfície
interativa grande dentro do `<main>` (tabuleiros, cartas, canvas, mandalas, rodas, sliders, áreas de desenho).
Complementa o shell e o menu definidos em `padrao-menu-acervo-galer-ia.md`.

## Regras
1. **O `<main>` sempre rola com o dedo, começando em qualquer ponto da tela.** Nenhum elemento grande pode bloquear o
   gesto de rolagem por padrão.
2. **`touch-action:none` só onde há arrasto de verdade, e só enquanto ele é possível.** A superfície usa
   `touch-action:manipulation` como padrão; a classe que habilita arrasto (ex.: `.grab`) aplica `touch-action:none`
   apenas nos elementos arrastáveis naquele momento (peça movível na fase de mover, carta que pode ser jogada).
   Casas vazias, fases de estudo/visualização e telas de resultado continuam roláveis.
3. **Toque = evento `click`, nunca `pointerup`.** O navegador não dispara `click` quando o gesto foi uma rolagem, então
   seleção e movimento por toque ficam no `click`. `pointerdown/move/up` servem só ao arrasto.
4. **Arrasto só começa depois de um limiar** (8 px) e apenas em elementos arrastáveis. Ao terminar um arrasto que se
   moveu, suprimir o `click` seguinte por ~350 ms para não contar um toque extra.
5. **`pointercancel` sem arrasto em curso não faz nada.** Nada de re-renderizar o `<main>` quando o navegador assume o
   gesto para rolar — trocar o `innerHTML` durante a rolagem interrompe o movimento no iOS.
6. **`overscroll-behavior:contain` no `<main>` e no trilho**, para o elástico da rolagem não "vazar" para o documento
   (que nunca rola: `html,body{overflow:hidden}` do shell).
7. **Capturar o ponteiro num elemento estável.** No `pointerdown` do arrasto, `main.setPointerCapture(e.pointerId)`
   (e `releasePointerCapture` ao terminar). Se o render troca o `innerHTML` durante o arrasto, o elemento tocado sai do
   documento e, no iOS, os `pointermove/pointerup` seguintes vão para esse nó solto e nunca chegam ao `window` — a peça
   fantasma fica congelada sobre o tabuleiro (bug do Regio em 2026-10-25). Tratar `lostpointercapture`, `blur` e
   `visibilitychange` como cancelamento, e remover qualquer fantasma (`body > .drag`) no início de cada render sem
   arrasto ativo e em todo novo `pointerdown`.
8. **Listeners de `pointermove` passivos** (`{passive:true}`); nada de `preventDefault` em `touchmove`.
9. **Teste obrigatório antes de entregar**: num navegador emulando celular (390 px de largura, `has_touch`), simular um
   deslize vertical com eventos de toque reais (CDP `Input.dispatchTouchEvent`: touchStart → touchMove × N → touchEnd)
   começando **em cima da superfície interativa** e confirmar que `main.scrollTop` aumentou. Confirmar também que tocar e
   arrastar ainda movem as peças e que, depois de soltar numa casa legal, numa casa ilegal ou de um `touchCancel`,
   não sobra nenhum fantasma (`document.querySelectorAll('.drag').length === 0`).

## Código de referência
```css
.sq{touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.sq.grab{touch-action:none;cursor:grab}
main{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
nav{overscroll-behavior:contain}
```
```js
// no render: marcar como .grab só as casas com peça que pode ser arrastada agora
cls += (podeArrastarAgora && casa.temPeca) ? ' grab' : '';

let drag=null, dragJustEnded=false;
main.addEventListener('pointerdown',e=>{
  const el=e.target.closest('[data-sq].grab'); if(!el||!podeArrastarAgora) return;
  killGhost();
  drag={i:+el.dataset.sq,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  try{ main.setPointerCapture(e.pointerId); }catch(_){}
});
addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id) return;
  if(!drag.moved){ if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8) return; drag.moved=true; /* criar fantasma */ }
  /* mover fantasma */
},{passive:true});
function killGhost(){ document.querySelectorAll('body > .drag').forEach(el=>el.remove()); }
function endDrag(e,cancel){
  if(!drag||e.pointerId!==drag.id) return; const d=drag; drag=null; killGhost();
  try{ main.releasePointerCapture(d.id); }catch(_){}
  if(!d.moved) return;                       // foi toque ou rolagem: o click (ou nada) cuida
  dragJustEnded=true; setTimeout(()=>dragJustEnded=false,350);
  if(cancel){ render(); return; }
  /* soltar na casa sob o dedo, se o lance for legal */
}
addEventListener('pointerup',e=>endDrag(e,false));
addEventListener('pointercancel',e=>endDrag(e,true));
main.addEventListener('lostpointercapture',e=>endDrag(e,true));
const abortDrag=()=>{ if(drag) endDrag({pointerId:drag.id},true); else killGhost(); };
addEventListener('blur',abortDrag);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) abortDrag(); });
// e no início de render(): if(!drag) killGhost();
main.addEventListener('click',e=>{
  const el=e.target.closest('[data-sq]'); if(el){ if(!dragJustEnded) tocarCasa(+el.dataset.sq); return; }
  /* … demais ações … */
});
```
```python
# teste (Playwright + CDP): deslize vertical começando sobre o tabuleiro
async def swipe(cdp,x,y,dy):
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for k in range(1,13):
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y-dy*k/12}]})
    await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
# esperado: document.getElementById('main').scrollTop > 0
```
