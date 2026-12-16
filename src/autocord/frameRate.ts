// Count completed scene frames in the last second, including gaps between
// gestures. A shadow pass or a loupe pass belongs to the same scene frame.
export function frameHistory(){
  const times:number[]=[]
  function expire(now:number){
    while(times.length&&times[0]!<=now-1000)times.shift()
  }
  return {
    add(now:number){expire(now);times.push(now)},
    clear(){times.length=0},
    read(now:number){
      expire(now)
      const count=times.length
      const mean=count>1?(times[count-1]!-times[0]!)/(count-1):null
      return {fps:count,averageMs:mean===null?null:Number(mean.toFixed(1)),samples:count}
    },
  }
}

const history=frameHistory()
export function metrics(){
  return {width:innerWidth,height:innerHeight,pixelRatio:devicePixelRatio,...history.read(performance.now())}
}

// The meter can update text as samples expire, but never requests a 3D
// frame. Stop the timer entirely at zero, when hidden or when disabled.
export function frameMeter(){
  const bench=document.getElementById('fps')!
  let target:HTMLElement|undefined
  let timer:number|undefined
  function update(){
    timer=undefined
    if(!target||target.hidden)return
    const {fps}=history.read(performance.now())
    const label=fps+' FPS'
    if(target.textContent!==label)target.textContent=label
    if(fps)timer=window.setTimeout(update,200)
  }
  function stop(){
    window.clearTimeout(timer)
    timer=undefined
    history.clear()
    if(target)target.hidden=true
    target=undefined
  }
  return {
    stop,
    painted(enabled:boolean,output=bench){
      if(target!==output){
        stop()
        target=output
        target.title='3D frames drawn in the last second. At rest the scene stays visible at 0 FPS.'
      }
      history.add(performance.now())
      if(output.hidden===enabled)output.hidden=!enabled
      if(!enabled&&timer!==undefined){
        window.clearTimeout(timer)
        timer=undefined
      }else if(enabled&&timer===undefined)update()
    },
  }
}
