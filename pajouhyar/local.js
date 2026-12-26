// Device-only repository for the GitHub Pages edition.
const db = new Promise((resolve,reject)=>{
  const request = indexedDB.open('pajouhyar-v1:'+new URL('.',import.meta.url).pathname,1)
  request.onupgradeneeded=()=>request.result.createObjectStore('workspace')
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
})
export async function api(path,method='GET',body){
  const database = await db
  return new Promise((resolve,reject)=>{
    const tx=database.transaction('workspace',method==='GET'?'readonly':'readwrite')
    const store=tx.objectStore('workspace')
    let value
    tx.oncomplete=()=>resolve(value)
    tx.onabort=()=>reject(tx.error||Error('ذخیره‌سازی در مرورگر انجام نشد.'))
    if(path==='data'){
      const read=store.get('data')
      read.onsuccess=()=>{
        const current=read.result||{rev:0}
        if(method==='GET'){value=Response.json(current);return}
        const next=JSON.parse(body)
        if(current.rev!==next.rev){value=new Response(null,{status:409});return}
        next.rev++
        store.put(next,'data')
        value=Response.json({rev:next.rev})
      }
    }else if(path==='file'&&method==='POST'){
      const id=crypto.randomUUID()
      store.put(body,'file/'+id)
      value=Response.json({id})
    }else if(path.startsWith('file/')){
      if(method==='DELETE'){store.delete(path);value=Response.json({});return}
      const get=store.get(path)
      get.onsuccess=()=>{value=get.result}
    }else tx.abort()
  })
}
