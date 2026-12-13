import type { Draft } from "./model"
import film from "./films.json"

export function timeline(d:Draft,literal:boolean,voice:"cn"|"us"="cn") {
  if(d.demo){
    const {lines,durationMs:total}=film
    const clips=lines.map((_,i)=>{
      const start=i?lines[i][voice].startMs:0
      const end=lines[i+1]?.[voice].startMs??total
      return {start,end,duration:end-start}
    })
    return {clips,total}
  }
  let total=0
  const clips=d.beats.map(b=>{
    const start=total
    const duration=Math.max(3200,Math.min(10000,
      Math.max(b.source.length*185,(literal?b.literal:b.target).length*68)))
    total+=duration
    return {start,duration,end:total}
  })
  return {clips,total}
}

export function clock(ms:number) {
  const sec=Math.floor(ms/1000)
  return [Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,"0")).join(":")
}
