const C=globalThis.crypto, te=new TextEncoder();
export const random=n=>C.getRandomValues(new Uint8Array(n));
export function encode(b){const a=new Uint8Array(b);let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s);}
export const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
export const bytes=s=>te.encode(s);
export async function derive(prf,salt){if(prf.byteLength!==32)throw Error('Invalid PRF');const k=await C.subtle.importKey('raw',prf,'HKDF',false,['deriveKey']);return C.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:bytes('CamiLife S03 key wrapping v1')},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
export const dataKey=raw=>C.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);
const params=(iv,label)=>({name:'AES-GCM',iv,additionalData:bytes('CamiLife S03 v1:'+label),tagLength:128});
export async function seal(k,raw,label){const iv=random(12);return {iv:encode(iv),ct:encode(await C.subtle.encrypt(params(iv,label),k,raw))};}
export async function open(k,r,label){if(!r||decode(r.iv).length!==12)throw Error('Invalid record');return new Uint8Array(await C.subtle.decrypt(params(decode(r.iv),label),k,decode(r.ct)));}
export async function createVault(k){const raw=random(32);try{return {wrapped:await seal(k,raw,'DEK'),key:await dataKey(raw)};}finally{raw.fill(0);}}
export async function unlockVault(k,wrapped){const raw=await open(k,wrapped,'DEK');try{return await dataKey(raw);}finally{raw.fill(0);}}
