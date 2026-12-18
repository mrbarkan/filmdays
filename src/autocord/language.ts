// The simulation and save files use stable English identifiers. Localize the
// presentation layer only, including late-built menus, accessible names and
// messages composed from multiple observations.
import messages from './locales/workshop.txt?raw'
import parts from './locales/parts.txt?raw'
import trip from './locales/trip.txt?raw'
import guide from './locales/guide.txt?raw'
export const languages=['en','pt-BR','es','ja']
const entries=[trip,messages,parts,guide].flatMap(table=>table.trim().split(/\r?\n/).filter(Boolean).map(line=>line.split('|')))
const phrases=new Map(entries.map(row=>[row[0]!.toLowerCase(),row]))
const quote=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
const pattern=new RegExp('(?<![a-z])(?:'+[...phrases.keys()].sort((a,b)=>b.length-a.length).map(quote).join('|')+')(?![a-z])','gi')
let current=0
export function translate(input:string,locale=current){
  if(!locale||!/[a-z]/i.test(input))return input
  const exact=phrases.get(input.trim().toLowerCase())
  if(exact)return input.replace(input.trim(),()=>exact[locale]!)
  return input.replace(pattern,key=>phrases.get(key.toLowerCase())?.[locale]??key)
}
const original=new WeakMap<Node,Map<string,{source:string,shown:string}>>()
const attributes=['aria-label','title','placeholder']
function update(n:Node,k:string,value:string){
  if(!/[a-z]/i.test(value)&&!original.has(n))return
  let fields=original.get(n)
  const last=fields?.get(k)
  const source=last?.shown===value?last.source:value
  const shown=translate(source)
  if(!fields){fields=new Map();original.set(n,fields)}
  fields.set(k,{source,shown})
  if(shown===value)return
  if(k)(n as Element).setAttribute(k,shown)
  else n.nodeValue=shown
}
function visit(node:Node){
  if(node.nodeType===Node.TEXT_NODE){update(node,'',node.nodeValue!);return}
  if(!(node instanceof HTMLElement)||node.matches('script,style,[translate=no],#language option'))return
  for(const key of attributes)if(node.hasAttribute(key))update(node,key,node.getAttribute(key)!)
  if(node instanceof HTMLTextAreaElement)return
  for(const c of node.childNodes)visit(c)
}
let observer:MutationObserver|undefined
function watch(){
  if(current)observer?.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:attributes,characterData:true})
}
export function language(value:string){
  const index=languages.indexOf(value)
  document.documentElement.lang=value
  if(index<0||current===index)return
  current=index
  observer??=new MutationObserver(changes=>{
    observer!.disconnect()
    for(const change of changes){
      if(!change.target.isConnected||(change.target instanceof Element?change.target:change.target.parentElement)?.closest('[translate=no]'))continue
      if(change.type==='attributes'){
        const key=change.attributeName!,target=change.target as Element
        if(target.hasAttribute(key))update(target,key,target.getAttribute(key)!)
      }else if(change.type==='characterData')visit(change.target)
      else for(const node of change.addedNodes)visit(node)
    }
    watch()
  })
  observer.disconnect()
  visit(document.body)
  watch()
}
