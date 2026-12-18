import { release } from './release'
import { parseBackup,type Backup,type storage } from './saves'

export function backupDialog(slots:ReturnType<typeof storage>,refresh:()=>void){
  const dialog=document.createElement('dialog')
  dialog.id='backups'
  dialog.setAttribute('aria-labelledby','backupTitle')
  dialog.innerHTML=`<div class="eyebrow">Film Days · ${release}</div>
    <h2 id="backupTitle">Local saves</h2>
    <p>Progress saves automatically in this browser. Download a copy before switching devices or clearing site data.</p>
    <p>Includes orders and practice. Export the notebook separately.</p>
    <div class="saveButtons"><button id="exportSave">Download save</button>
      <button id="pickSave">Import save</button><input id="saveFile" type="file" accept=".json,application/json" hidden></div>
    <button id="usePrevious">Restore previous save</button>
    <output role="status" id="saveNotice"></output>
    <div class="saveButtons"><button id="dismissSave">Close</button>
      <button id="restoreSave" hidden>Replace matching saves</button></div>`
  document.body.append(dialog)
  const button=(id:string)=>dialog.querySelector<HTMLButtonElement>('#'+id)!
  const input=dialog.querySelector('input')!
  const message=dialog.querySelector('output')!
  let pending:Backup|null=null
  const restore=button('restoreSave')
  const previous=button('usePrevious')
  function preview(data:Backup|null){
    pending=data
    restore.hidden=!data
    if(!data){message.textContent='Invalid or incompatible save. No changes made.';return}
    const items=data.jobs.map(job=>job.ticket.id)
    for(const trip of data.trips??[])items.push(trip.id)
    if(data.sandbox)items.push('Sandbox')
    message.textContent=new Date(data.created).toLocaleString(document.documentElement.lang)+' · '+items.join(', ')+
      '\nOnly matching slots will be replaced. Other orders stay intact.'
  }
  button('exportSave').onclick=()=>{
    const a=document.createElement('a')
    a.download='Film-Days-save-'+new Date().toISOString().slice(0,10)+'.json'
    a.href=URL.createObjectURL(new Blob([JSON.stringify(slots.backup())],{type:'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  previous.onclick=()=>preview(slots.previous())
  button('pickSave').onclick=()=>{input.value='';input.click()}
  input.onchange=async()=>{
    const file=input.files?.[0]
    if(!file)return
    restore.hidden=true
    try{preview(file.size<=2_000_000?parseBackup(await file.text()):null)}
    catch{preview(null)}
  }
  restore.onclick=()=>{
    if(!pending||!slots.restore(JSON.stringify(pending))){
      message.textContent='Could not restore. Check browser storage.'
      return
    }
    refresh()
    message.textContent='Save restored.'
    restore.hidden=true
    previous.hidden=!slots.previous()
    button('exportSave').disabled=false
    button('dismissSave').focus()
  }
  button('dismissSave').onclick=()=>dialog.close()
  return ()=>{
    pending=null
    message.textContent=slots.persistent?'':'Storage unavailable · Session only'
    previous.hidden=!slots.previous()
    restore.hidden=true
    button('pickSave').disabled=previous.disabled=!slots.persistent
    button('exportSave').disabled=!slots.hasProgress()
    dialog.showModal()
  }
}
