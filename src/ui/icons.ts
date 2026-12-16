const paths = {
  volume: '<path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  quiet: '<path d="M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5"/>',
  motion: '<path d="M7 5h6M3 10h6m-7 5h4m1 5h3"/><circle cx="16" cy="13" r="6"/>',

  film: '<rect x="2" y="3" width="20" height="18" rx="3" fill="currentColor" stroke="none"/><path d="M5 6h2m2 0h2m2 0h2m2 0h2M5 18h2m2 0h2m2 0h2m2 0h2" stroke="#282724" stroke-linecap="butt"/><rect x="5" y="9" width="14" height="6" rx=".8" fill="#282724" stroke="none"/>',
  reset: '<path d="M3 11a9 9 0 1 1 2.4 7M3 4v7h7"/>',
  bulb: '<path d="M8 16c0-3-3-3-3-8a7 7 0 0 1 14 0c0 5-3 5-3 8zM9 19h6m-5 3h4"/>',
  order: '<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" fill="var(--paper)" rx="1"/><path d="M9 11h6m-6 4h4"/>',
  tools: '<path d="m9 15-6 6m1-18 3 1 2 3-2 2-3-2zM8 8l10 10m-2 0 2-2 4 4-2 2zM12 10l2-2a5 5 0 0 1 6-6l-3 3 2 2 3-3a5 5 0 0 1-6 6l-2 2"/>',
  tray: '<path d="m2 12 3-8h14l3 8v7H2zM2 12h6l1 3h6l1-3h6"/>',
  steps: '<path d="m2 6 2 2 4-5M2 13l2 2 4-5m-6 10 2 2 4-5M12 6h10m-10 7h10m-10 7h10"/>',
  inspect: '<circle cx="9.5" cy="9.5" r="7"/><path d="m15 15 6 6" stroke-width="3"/><path d="M6 9a4 4 0 0 1 3-3"/>',
  hand: '<path d="M7 12V5a1.75 1.75 0 0 1 3.5 0v6-7.5a1.75 1.75 0 0 1 3.5 0V11 5a1.75 1.75 0 0 1 3.5 0v7-4a1.75 1.75 0 0 1 3.5 0v6c0 5-3 8-8 8-3 0-5-1-7-4l-4-6c-1-2 1-3 2.5-2z"/>',
  release: '<path d="m4 20 2-4 7-7 2 2-7 7zM12 8l5-5a3 3 0 0 1 4 4l-5 5zM10 8l6 6"/>',
  adjust: '<path d="M3 21 18 3c2-2 5 1 3 3L6 21l-3 1m4-6 2 2M16 6l2 2"/>',
  view: '<path d="M2 8V3h5m10 0h5v5M2 16v5h5m10 0h5v-5"/><circle cx="12" cy="12" r="3.5"/>',
  check: '<path d="m4 12 5 5L20 6" stroke-width="2.6"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v.3"/>',
  camera: '<path d="M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v11q0 2-2 2H4q-2 0-2-2Z"/><circle cx="12" cy="13" r="4.5"/>',
  token: '<circle cx="12" cy="12" r="9"/><path d="m8 16 8-8" stroke-width="3"/>',
  cover: '<rect x="1" y="6" width="22" height="13" rx="2"/><circle cx="12" cy="12.5" r="5"/>',
  shutter: '<circle cx="12" cy="12" r="10"/>' + [0,60,120,180,240,300].map(deg =>
    `<path transform="rotate(${deg} 12 12)" d="M2.6 8.6H14"/>`).join(''),

}
export function icon(name: keyof typeof paths) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${paths[name]}</svg>`
}
