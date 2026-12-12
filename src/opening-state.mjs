export function normalizeOpened(value,ids){return Array.isArray(value)?[...new Set(value.filter(id=>ids.includes(id)))]:[]}
export function readOpened(storage,key,ids){try{return normalizeOpened(JSON.parse(storage.getItem(key)),ids)}catch{return []}}
export function writeOpened(storage,key,value){try{storage.setItem(key,JSON.stringify(value))}catch{}}
export function allOpened(value,ids){return ids.length>0&&ids.every(id=>value.includes(id))}
export function openingDuration(type,pattern,reduced){return reduced?0:type==='picture'?650:pattern==='ribbon'?850:550}
