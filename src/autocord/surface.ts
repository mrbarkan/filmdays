
export function surface(width: number, height = width) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas.getContext('2d',{willReadFrequently:true})!
}

export function seeded(seed: number) {
  return () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296)
}

export function grain(ctx: CanvasRenderingContext2D, strength: number, seed = 72) {
  const pixels = ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height)
  const data = pixels.data
  const random = seeded(seed)
  for (let i=0; i<data.length; i+=4) {
    const n = (random()+random()-1)*strength
    for (let c=0; c<3; c++) data[i+c] = data[i+c]! + n
  }
  ctx.putImageData(pixels,0,0)
}
