// Dimensionless simulation units. The thread lead agrees with the lever arc
// so the translating helix stays registered with the stationary socket.
export const sweep=1.23
export const travel=.76
export const lead=travel/sweep
export const angleAt=(position:number)=>(position/100-.5)*sweep
export const liftAt=(position:number)=>position/100*travel
export const distanceAt=(position:number)=>position===0?'∞':(350/position).toFixed(1)+' ft'
