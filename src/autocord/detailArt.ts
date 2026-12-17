// The miniatures share a 600 × 400 work surface with the accessible tool targets.
import {layers,nests,plans,type Area} from './care'

const metal='url(#steel)',glass='url(#coat)',brass='url(#alloy)'
function disc(x:number,y:number,r:number,fill:string){
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#090f14" stroke-width="1.5"/>`
}
const stud=(x:number,y:number)=>disc(x,y,7,metal)+`<path d="M${x-4} ${y+2}l8 -4" stroke="#11161c" stroke-width="2.7"/>`
function rectangle(x:number,y:number,w:number,h:number,fill:string,r=4){
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="#0e1419" stroke-width="2"/>`
}
const dots=(x:number,y:number,count:number,scale=1)=>Array.from({length:count},(_,i)=>
  `<circle cx="${x+Math.cos(i*17)*(i%13)*scale}" cy="${y+Math.sin(i*3.7)*(i%8)*scale}" r="${1+i%4*.45}" fill="${i%2?'#d4be90':'#fffcec'}" opacity=".77"/>`).join('')

function optic(i:number,x:number,y:number,r:number){
  const clear=[1,3,4].includes(i)
  return `<g transform="translate(${x} ${y}) scale(${r/100})">
    ${disc(0,0,100,i===2?brass:metal)}${disc(0,0,95,'#15191e')}
    <circle r="91" stroke="#696965" stroke-width="5" stroke-dasharray="1 3" fill="none"/>
    ${disc(0,0,83,clear?glass:'#0c171b')}
    ${clear?'<path d="M-68 2Q-66 -51 -10 -67M31 62Q59 52 69 21" stroke="#d8eeff" stroke-width="4" opacity=".47" fill="none"/><path d="M14 -60L48 -45L36 -12L2 -27Z" fill="#c6dcfe" opacity=".2"/>':
      '<circle r="72" stroke="#655c4c" stroke-width="3" fill="none"/>'}
    ${i===0?'<path id="etch" d="M-77 0A77 77 0 1 1 77 0" fill="none"/><text font-size="8" letter-spacing="3" fill="#fff6dc"><textPath href="#etch" startOffset="50%" text-anchor="middle">TAKING · 75 mm · 1 : 3.5</textPath></text>':''}
  </g>`
}
function cell(done:number[]){
  const lifted=layers.map((_,i)=>done.includes(i)&&!done.includes(plans.cell.length-i-1))
  const top=lifted.indexOf(false)
  const last=done.at(-1)
  const moved=(i:number)=>last!==undefined&&(last===i||last===plans.cell.length-i-1)?'data-moved':''
  return rectangle(393,18,193,364,'#242c2f',14)+
    (top<0?'<circle cx="210" cy="200" r="140" fill="none" stroke="#abdfcc" stroke-dasharray="6 6"/>':
    disc(210,205,153,'#191a1e')+`<g ${moved(top)}>${optic(top,210,200,145-top*5)}</g>`)+
    nests.map(([x,y],i)=>`<g transform="translate(${x*6} ${y*4})">
      ${disc(0,0,42,'#0f181c')}${lifted[i]?`<g ${moved(i)}>${optic(i,0,0,38)}</g>`:''}
      <text y="54" text-anchor="middle" font-size="11" fill="#c4d6d3">0${i+1}</text></g>`).join('')
}
function chamber(done:number[]){
  const strips=[[156,35,288,10],[439,47,10,306],[156,355,288,10],[151,47,10,306]]
  return rectangle(128,9,344,382,'#1b1d21',22)+rectangle(144,25,312,350,metal,12)+
    rectangle(150,34,300,332,'#121619',10)+rectangle(190,88,220,224,'#353a3e')+
    rectangle(199,98,202,204,'#101316')+rectangle(207,106,186,188,'#171e21')+
    [53,316].map(y=>rectangle(183,y,234,30,metal,7)+rectangle(194,y,212,30,'#282c30',5)+rectangle(201,y,198,30,'#161917')).join('')+
    [173,420].map(x=>rectangle(x,94,7,212,metal)).join('')+
    strips.map(([x,y,w,h],i)=>done.includes(i)&&!done.includes(i+4)?'':rectangle(x!,y!,w!,h!,done.includes(i+4)?'#313938':'url(#foam)',2)).join('')+
    [155,445].map(x=>stud(x,21)+stud(x,379)).join('')
}
function finder(screen:boolean,done:number[]){
  return rectangle(137,37,326,326,'#15191c',18)+rectangle(149,49,302,302,metal)+
    rectangle(159,59,282,282,'#151b20')+rectangle(169,69,262,262,screen?(done.length===1?'#07151a':'url(#frost)'):'url(#mirror)')+
    [155,445].map(x=>stud(x,55)+stud(x,345)).join('')+
    (screen&&done.length!==1?`<path d="M256 200H344M300 156V244M169 156H431M169 244H431M256 69V331M344 69V331" fill="none" stroke="#303832" opacity=".4"/>
       <circle cx="300" cy="200" r="41" fill="none" stroke="#414748"/>
       ${done.length?'':'<path d="M235 144L289 182L303 209L341 243M308 213L335 219" stroke="#665942" stroke-width="3" fill="none"/>'}`:'')
}
function prism(empty:boolean){
  return rectangle(121,80,358,249,'#11171c',22)+rectangle(135,94,330,221,metal,10)+
    rectangle(147,106,306,197,'#181d22')+ (empty?'':`<g stroke="#bcd2e1" stroke-width="2">
      <path d="M157 278V139L277 47L417 95L449 207L366 311L258 342Z" fill="url(#mirror)"/>
      <path d="M157 139L317 182L417 95L277 47Z" fill="#d2eef5" opacity=".68"/>
      <path d="M317 182L417 95L449 207L366 311L258 342Z" fill="url(#coat)"/>
      <path d="M157 139L317 182L258 342L157 278Z" fill="#487985" opacity=".42"/>
      <path d="M209 162L279 180L246 281L176 243Z" fill="#d9eafd" opacity=".4"/></g>`)
}
export function illustration(id:Area,done:number[],swap=false){
  const body=id==='cell'?cell(done):id==='screen'||id==='mirror'?finder(id==='screen',done):
    id==='prism'?prism(swap&&done.length===1):chamber(id==='seal'?done:[])
  const flecks=id==='cell'&&done.length===0?dots(209,206,11,1.2):''
  const dirt=swap?'':plans[id].map(({tool,x,y},i)=>{
    if(done.includes(i)||id==='cell'&&done.length<6)return ''
    if(tool==='wipe')return `<ellipse cx="${x*6}" cy="${y*4}" rx="21" ry="12" fill="#ffe8ac" opacity=".48" transform="rotate(-35 ${x*6} ${y*4})"/>`
    return tool==='air'||tool==='brush'?dots(x*6,y*4,tool==='brush'?32:15,1.6):''
  }).join('')
  return `<svg viewBox="0 0 600 400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id="steel" x2=".35" y2="1"><stop stop-color="#696e71"/><stop offset=".2" stop-color="#eee9d9"/><stop offset=".38" stop-color="#979795"/><stop offset=".7" stop-color="#4f5053"/><stop offset="1" stop-color="#dbdbcc"/></linearGradient>
    <linearGradient id="alloy"><stop stop-color="#805719"/><stop offset=".4" stop-color="#ffd278"/><stop offset="1" stop-color="#915519"/></linearGradient>
    <linearGradient id="mirror" x2=".85" y2=".55"><stop stop-color="#374c5e"/><stop offset=".37" stop-color="#bed8db"/><stop offset=".46" stop-color="#f2f7f3"/><stop offset=".48" stop-color="#aabec4"/><stop offset=".85" stop-color="#556576"/><stop offset="1" stop-color="#d2dedc"/></linearGradient>
    <radialGradient id="frost"><stop stop-color="#f4f5d9"/><stop offset="1" stop-color="#a5b0a7"/></radialGradient>
    <radialGradient id="coat" cx=".6" cy=".35"><stop stop-color="#57778f"/><stop offset=".4" stop-color="#273852"/><stop offset=".74" stop-color="#19152a"/><stop offset="1" stop-color="#080b10"/></radialGradient>
    <pattern id="foam" patternUnits="userSpaceOnUse" width="7" height="7"><rect width="7" height="7" fill="#56412b"/><circle cx="3" cy="4" r="1.8" fill="#967347"/></pattern>
   </defs>${body}${flecks}${dirt}</svg>`
}
