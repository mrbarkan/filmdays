import { type CameraState, type Finding, checks, off } from './simulation'

export const complaint='“The dial stopped clicking. On slow settings I hear a second sound long after I expect it.”'
export const letter=`
  <blockquote>
    <p>Dear Workshop,</p>
    <p>This was Dad’s Autocord. I’m using it to make portraits of the people who still work at his print shop. The dial stopped clicking. On slow settings I hear a second sound long after I expect it.</p>
    <p>There’s a mist on the bottom lens. The focus lever feels stiff, so I left it alone. Up close I keep cutting off the top of the lettering on the shop sign, even when I can see it in the finder.</p>
    <p>Please replace the cracked front leather, but leave the little marks on the body. I know which ones were his.</p>
    <cite>Rosa Almeida</cite>
  </blockquote>`
export function findings(s:CameraState){
  const done=checks(s)
  const entries=[
    s.inspected && 'The front leather is cracked. The original finish underneath will stay intact.',
    s.handling.cycles>0 && 'Checked the shutter release on the bench.',
    (s.tested||s.handling.cycles>0)&&!s.clear && 'The shutter leaves close late.',
    s.tested&&!done['Selector click'] && 'The setting lever moves without a click.',
    done['Taking lens'] && 'Cleared surface haze from the lower lens. The upper lens feeds the finder.',
    (off(s,'board')||s.diagnosed) && 'The control cover separates from the standard that carries the two lenses.',
    s.diagnosed && 'Traced the silent selector to a weak detent. It is independent of the sticky leaves.',
    s.clear && 'Cleared the leaves. The shutter now closes promptly.',
    done['Selector click'] && 'Fitted a new spring detent. The selector clicks at each stop.',
    s.lubricated && 'Serviced the threaded focus drive. Both lenses now move together freely.',
    done['Focus lever'] && 'Confirmed focus against the reference target.',
    done.Parallax && 'Checked the near framing offset. The upper and lower lenses see the sign from different heights.',
    done.Leather && 'Replaced the front leather and kept the original body finish.',
  ].filter(Boolean)
  return entries.length?entries.map(t=>'<li>'+t+'</li>').join(''):'<li>Awaiting inspection.</li>'
}
export const releaseNote=`<h3>Ready for collection</h3>
  <p>Rosa, the tick is back and the shutter closes on time. The lower glass is clear and the lever moves freely. I saved the wear on the body, just as you asked.</p>
  <p>One thing to watch at the print shop — the finder looks from higher up. At close range the lower lens sees less of the top of the sign. Leave a little space above the letters.</p>`

export const suspects:Record<Finding,string>={
  blades:'Shutter leaves',spring:'Spring detent',glass:'Taking lens',
}
export const evidence:Record<Finding,string>={
  blades:'The overlapping leaves open and shut late. They control how long light can pass.',
  spring:'A pin should spring into the notches as the selector turns. This one slides straight past.',
  glass:'The lower glass forms the image on film. Surface haze scatters light and lowers contrast.',
}
export const diagnosisPanel=`
  <div class="eyebrow"><i></i>Fault study · 01</div>
  <h2>Where did the click go?</h2>
  <p>Rosa heard a delay and lost the click between settings. Which part explains the missing click?</p>
  <div class="samples">
    ${(Object.keys(suspects) as Finding[]).map(k=>`<button data-clue="${k}" aria-pressed="false">
      <svg viewBox="0 0 106 84" aria-hidden="true">${k==='blades'?`
        <circle cx="53" cy="42" r="36" fill="#77684b" stroke="#e9bc63" stroke-width="3"/>
        <circle cx="53" cy="42" r="30" fill="#282b29"/>
        ${Array.from({length:5},(_,i)=>`<path transform="rotate(${72*i} 53 42)" d="M53 42Q61 30 49 13" stroke="#e9d9b3" stroke-width="1.8" fill="none"/>`).join('')}`:k==='spring'?`
        <path d="M7 62H21L28 70L35 62H46L53 70L60 62H71L78 70L85 62H99" fill="none" stroke="#e9bd68" stroke-width="5"/>
        <path d="M35 10H71M52 10L43 18L63 23L43 28L63 32L53 37" fill="none" stroke="#d6d2bc" stroke-width="3"/>
        <rect x="47" y="37" width="12" height="17" rx="5" fill="#ffb653"/>`:`
        <circle cx="53" cy="42" r="34" fill="#b4a688" stroke="#e7dabe" stroke-width="3"/>
        <circle cx="53" cy="42" r="27" fill="#121a28" stroke="#393732" stroke-width="8"/>
        <circle cx="53" cy="42" r="16" fill="#29466a"/><path d="M37 31L48 24L51 31L41 38Z" fill="#a3dae0"/>`}</svg>
      ${suspects[k]}</button>`).join('')}
  </div>
  <p id="clue" aria-live="polite">Examine the parts above. You can change your mind.</p>
  <p id="verdict" role="status"></p>
  <div class="actions"><button class="active" id="record" disabled>Record diagnosis</button></div>`
