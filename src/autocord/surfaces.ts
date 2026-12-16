import { paintBench } from './bench'
export const surfaces=[
  ['studio','Studio','#999da2'],['green','Cutting mat','#285f51'],['blue','Silicone mat','#2e647c'],['graphite','Graphite mat','#34373a'],
  ['white','White','#ffffff'],['grey','Grey','#808080'],['black','Black','#000000'],
] as const
export const samples=`<div id="surfaces" role="group" aria-label="Work surface">${surfaces.map(([id,title,color])=>
  `<button id="surface-${id}" style="--sample:${color}" title="${title}" aria-label="${title}"></button>`).join('')}</div>`
export function setupSurface(bench:HTMLCanvasElement){
  let active='studio'
  const stage=document.getElementById('stage')!
  const update=()=>{
    stage.dataset.surface=active
    paintBench(bench,active)
    for(const [id] of surfaces)document.getElementById('surface-'+id)!.setAttribute('aria-pressed',String(id===active))
  }
  try{const saved=localStorage.getItem('ac.surface');if(saved&&surfaces.some(([id])=>id===saved))active=saved}catch{}
  for(const [id] of surfaces){
    document.getElementById('surface-'+id)!.onclick=()=>{
      active=id
      try{localStorage.setItem('ac.surface',id)}catch{}
      update()
    }
  }
  update()
  new ResizeObserver(update).observe(bench)
}
