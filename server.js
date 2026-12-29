const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
process.chdir(__dirname)
const files={'/':['index.html','text/html'],'/style.css':['style.css','text/css'],'/app.js':['app.js','text/javascript'],'/hero.png':['hero.png','image/png']}
Object.assign(files,{'/visa-types':['visa-types.html','text/html'],'/how-it-works':['how-it-works.html','text/html'],'/faqs':['faqs.html','text/html']})
files['/contact']=['contact.html','text/html']
const categories=['B-2','B-1','F-1','H-1B','J-1','C-1']
http.createServer(async(req,res)=>{
 const send=(code,value)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(value))}
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 try{
 if(req.headers.host!=='localhost:3110')return send(403,null)
 if(req.method==='GET'&&Object.hasOwn(files,req.url)){
 const [file,type]=files[req.url], body=fs.readFileSync(file)
 res.writeHead(200,{'Content-Type':type});return res.end(body)}
 if(req.method!=='POST'||req.headers.origin!=='http://localhost:3110'||req.headers['content-type']!=='application/json'||!(Number(req.headers['content-length'])<=4096))return send(404,null)
 let raw=''
 req.setEncoding('utf8')
 for await(const chunk of req)raw+=chunk
 const {name,email,city,date,visa,id,phone,whatsapp,preferred,message}=JSON.parse(raw)
 const valid=v=>typeof v==='string'&&v.trim()&&v.length<=150
 if(!valid(email)||!/^\S+@[^@\s]+\.[^@\s]+$/.test(email))return send(400,null)
 if(req.url==='/contact'){
 if(!valid(name)||typeof phone!=='string'||!/[0-9]/.test(phone)||!/^[+0-9() .-]{7,30}$/.test(phone))return send(400,null)
 if(whatsapp && (typeof whatsapp!=='string'||!/^[+0-9() .-]{7,30}$/.test(whatsapp)))return send(400,null)
 if(!['Email','Phone','WhatsApp'].includes(preferred)||typeof message!=='string'||message.length>1500)return send(400,null)
 if(preferred==='WhatsApp'&&!whatsapp)return send(400,null)
 const code='CONTACT-'+crypto.randomBytes(6).toString('hex').toUpperCase()
 fs.mkdirSync('requests',{recursive:true})
 fs.writeFileSync('requests/'+code+'.json',JSON.stringify({name,email,phone,whatsapp,preferred,message,type:'contact',created:new Date()},null,2),{flag:'wx'})
 return send(201,{id:code})
 }
 if(req.url==='/track'){
 if(!valid(id)||!/^GV-[A-F0-9]{12}$/i.test(id))return send(404,null)
 const path='requests/'+id.toUpperCase()+'.json'
 if(!fs.existsSync(path))return send(404,null)
 const r=JSON.parse(fs.readFileSync(path))
 return r.email.toLowerCase()===email.toLowerCase()?send(200,{status:r.status,city:r.city,date:r.date,visa:r.visa}):send(404,null)}
 if(req.url!=='/apply'||!valid(name)||!valid(city)||!valid(visa)||!/^\d$/.test(visa)||!categories[visa]||!valid(date)||!/^\d{4}-\d\d-\d\d$/.test(date)||new Date(date).toISOString().slice(0,10)!==date||new Date(date+'T00:00:00')<new Date().setHours(0,0,0,0))return send(400,null)
 const code='GV-'+crypto.randomBytes(6).toString('hex').toUpperCase()
 fs.mkdirSync('requests',{recursive:true})
 fs.writeFileSync('requests/'+code+'.json',JSON.stringify({name,email,city,date,visa,category:categories[visa],status:'Request received',created:new Date()},null,2),{flag:'wx'})
 send(201,{id:code})
 }catch(e){send(e.code?500:400,null)}
}).listen(3110,'127.0.0.1')

