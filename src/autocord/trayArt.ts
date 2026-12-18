import type { Slot } from './simulation'

// Miniatures stay legible at the smallest desktop size. All finishes are
// local to the inline SVG so the tray also works without the WebGL scene.
function miniature(id:Slot,drawing:string){
  return `<svg aria-hidden="true" viewBox="0 0 48 36" class="miniature">
    <defs>
      <linearGradient id="${id}-steel" x2=".85" y2=".5">
        <stop stop-color="#93999d"/><stop offset=".28" stop-color="#fff7e5"/>
        <stop offset=".63" stop-color="#a7adb2"/><stop offset="1" stop-color="#f3f5f6"/>
      </linearGradient>
      <linearGradient id="${id}-brass" x2=".25" y2="1">
        <stop stop-color="#fcdda0"/><stop offset=".55" stop-color="#dc983d"/><stop offset="1" stop-color="#95571f"/>
      </linearGradient>
    </defs>
    <g fill="url(#${id}-steel)" stroke="#16191c" stroke-linejoin="round">${drawing.replaceAll('@',id)}</g>
  </svg>`
}

const plate='M11 5 Q24 -2 37 5 V31 Q24 38 11 31 Z M17 11 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M16 25 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0'
const screw=`<rect x="-4" y="1" width="8" height="21" rx="2"/>
  <path stroke-width="1.4" stroke="#58626a" d="M-4 10l8 -2m-8 6l8 -2m-8 6l8 -2m-8 6l8 -2"/>
  <path d="M-8 0v4a8 4 0 0 0 16 0v-4"/>
  <ellipse rx="8" ry="5" stroke="#fbf4e4" stroke-width=".85"/>
  <path d="M-6 2L6 -2" stroke-width="2.6"/>`
function pair(id:'left'|'right'){
  return miniature(id,`<g transform="rotate(${id==='left'?18:-18} 24 18)">
    <g transform="translate(14 10)">${screw}</g>
    <g class="second" transform="translate(34 10)">${screw}</g>
  </g>`)
}
export const trayArt:Record<Slot,string>={
  leather:miniature('leather',`<path d="${plate}" fill-rule="evenodd" fill="#78644d" stroke="#dfbd8e"/>
    <path class="wear" d="M11 10l3 2-1 3 4 2m20 7-3 2 1 3-4 2" fill="none" stroke="#ffcc85" stroke-width="1.6"/>`),
  board:miniature('board',`<path d="${plate}" fill-rule="evenodd" stroke="#e9e1cf"/>
    <path d="M13 14h22l-2 6H15z"/><circle cx="14" cy="16" r="2.4" fill="#d64632"/>
    <circle cx="34" cy="16" r="2.4"/><circle cx="24" cy="25" r="8" fill="none" stroke="#d0b98c"/>`),
  left:pair('left'),right:pair('right'),
  lens:miniature('lens',`<defs><radialGradient id="tray-glass" cx=".65" cy=".7" r=".75">
    <stop stop-color="#101221"/><stop offset=".6" stop-color="#234d69"/><stop offset=".86" stop-color="#83aabb"/><stop offset="1" stop-color="#18222e"/>
    </radialGradient></defs>
    <circle cx="24" cy="18" r="17"/><circle cx="24" cy="18" r="14.5" fill="#29282a"/>
    <circle cx="24" cy="18" r="11.8" fill="url(#tray-glass)" stroke="#bba998"/>
    <path d="M15 17q1 -7 9 -8" fill="none" stroke="white" stroke-width="2.2"/>
    <path d="M27 18l6 -3 -2 7 -5 2z" fill="#c2ddff" stroke="none" opacity=".5"/>
    <circle class="haze" cx="24" cy="18" r="11" fill="#dcc1a2" stroke="none" opacity=".55"/>`),
  detent:miniature('detent',`<g transform="rotate(-25 24 18)">
    <path d="M9 11h33v13H9z" fill="url(#@-brass)"/>
    <circle cx="11" cy="18" r="9.5" fill="url(#@-brass)"/><circle cx="11" cy="18" r="5"/>
    <path d="M7 16l8 4" stroke-width="2"/>
    <g class="spring">${[22,25,28,31,34].map(x=>`<rect x="${x}" y="9" width="4" height="18" rx="2"/>`).join('')}</g>
    </g>`),
}
