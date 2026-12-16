import instrumentArt from '../assets/tools.svg?raw'
import camera from '../assets/camera.svg?raw'
import type { CaseDefinition } from '../engine/types'
import { icon } from './icons'
import { stages, toolHelp, tools } from './copy'

export function workbench(c: CaseDefinition) {
  const storedParts = c.parts.filter(p => p.kind === 'token' || p.kind === 'cover')
  return `
  ${instrumentArt}
  <header>
    <div class="brand">${icon('film')}Film Days <span>/</span><strong>Workshop</strong></div>
    <div class="settings">
      <button id="guide" role="switch" aria-checked="true">Guided mode <span class="toggle"></span></button>
      <button id="sound" role="switch" aria-label="Sound" aria-checked="true"></button>
      <button id="motion" role="switch" aria-label="Motion" aria-checked="true"></button>
      <button id="restart">${icon('reset')}Restart</button>
    </div>
  </header>
  <main>
    <aside class="left">
      <section class="order">
        <h2>${icon('order')}Service order <b>${c.id}</b></h2>
        <h1>${c.title}</h1>
        <blockquote>${c.symptom}</blockquote>
        <div class="test-status">Click test <span id="indicator"></span></div>
      </section>
      <section class="tools">
        <h2>${icon('tools')}Tools</h2>
        <div class="tool-list">${c.tools.map(({id},i) => `
          <button data-tool="${id}" aria-keyshortcuts="${i+1}" title="${toolHelp[id]}">
            <svg class="instrument" aria-hidden="true" viewBox="-2 -2 52 52"><use href="#tool-${id}"/></svg>${tools[id]}<kbd aria-hidden="true">${i+1}</kbd>
          </button>`).join('')}
        </div>
      </section>
    </aside>
    <section class="mat" aria-label="Camera work area">
      <div class="ruler top"></div><div class="ruler bottom"></div>
      <div class="ruler left-edge"></div><div class="ruler right-edge"></div>
      <div class="frames" aria-hidden="true"></div>
      <div class="view">${icon('view')}<span id="view-label"></span></div>
      <div class="model-area">
        <div class="model">
          ${camera}
          <button data-part="shell" class="target shell" aria-label="Camera body and front cover"></button>
          <button data-part="fastener_a" class="target token a" aria-label="Lock A on camera"></button>
          <button data-part="fastener_b" class="target token b" aria-label="Lock B on camera"></button>
          <button data-part="linkage" class="target link" aria-label="Trigger link"></button>
        </div>
      </div>
      <div class="guide-slot"><div id="hint">${icon('bulb')}<span></span></div></div>
    </section>
    <aside class="right">
      <section class="parts">
        <h2>${icon('tray')}Parts tray <b id="count"></b></h2>
        <div class="wells">${storedParts.map(p => `
          <button class="well ${p.kind}" data-tray="${p.id}" aria-label="${p.label} in tray" disabled>
            ${icon(p.kind === 'cover' ? 'cover' : 'token')}
            <svg class="mini" aria-hidden="true" viewBox="${p.kind === 'cover' ? '30 85 560 310' : '-32 -32 64 64'}">
              <use href="${p.kind === 'cover' ? '#cover-art' : '#lock'}"/>
            </svg>
            ${p.label}
          </button>`).join('')}
        </div>
      </section>
      <section class="progress">
        <h2>${icon('steps')}Case progress</h2>
        <ol>${Object.entries(stages).map(([stage,name]) => `
          <li data-stage="${stage}"><span>${icon('check')}</span>${name}</li>`).join('')}
        </ol>
      </section>
    </aside>
  </main>
  <footer>
    <div id="feedback" role="status" aria-atomic="true">
      <span id="symbol"></span><div><h2 id="stage"></h2><div id="message"></div></div>
    </div>
    <button id="test" aria-keyshortcuts="t">${icon('shutter')}Test click <kbd aria-hidden="true">T</kbd></button>
  </footer>
  <dialog aria-labelledby="restart-title">
    <h1 id="restart-title">Restart this case?</h1>
    <p>The camera and tray will return to their starting positions.</p>
    <form method="dialog"><button value="cancel" autofocus>Keep playing</button><button value="reset">Restart case</button></form>
  </dialog>`
}
