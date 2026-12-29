const $=s=>document.querySelector(s)
const visas=[
['Tourist Visa','B-2','Tourism, vacations and visits to family or friends.','M3 10l8 2 7-8q3-3 4 0 0 1-2 3l-6 6 2 8-2 1-4-7-5 3v3l-2-1-2-4 3 0 4-4-6-1z'],
['Business Visa','B-1','Business meetings, conferences and contract negotiations.','M4 7h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V9q0-2 2-2M8 7V4q0-1 1-1h6q1 0 1 1v3M2 12q10 4 20 0M12 13v3'],
['Student Visa','F-1','Academic study at a U.S. school, college or university.','M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M22 10v7'],
['Work Visa','H-1B','Temporary work in a specialty occupation.','M3 21h18M5 21V3h10v18m0-13h5v13M8 7h1m2 0h1m-4 4h1m2 0h1m-4 4h1m2 0h1m-3 6v-3h2v3'],
['Exchange Visitor','J-1','Participation in an approved exchange visitor program.','M3 7h18l-5-5m5 15H3l5 5'],
['Transit Visa','C-1','Immediate and continuous transit through the United States.','M2 12h19m-6-6 6 6-6 6']]
const arrow='<svg><use href="#arrow"/></svg>'
const modal=$('dialog'),body=$('#body')
function show(title,content){
 $('#title').textContent=title
 body.innerHTML=content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 $('#close').focus()
}
$('#close').onclick=()=>modal.close()
function cards(all=false){
 $('#cards').innerHTML=visas.slice(0,all?6:4).map(([name,code,desc,path],i)=>`<button class="card" data-id="${i}"><span class="icon"><svg viewBox="0 0 24 24"><path d="${path}"/></svg></span>${arrow}<strong>${name}</strong><small>${code}</small></button>`).join('')

}
if($('#cards')){
cards(true)
$('#cards').onclick=e=>{
 const card=e.target.closest('button')
 if(!card)return
 const i=card.dataset.id,[name,code,desc]=visas[i]
 show(name+' · '+code,`<p>${desc}</p><p>Request help preparing your application and finding an appointment.</p><button class="primary">Book Appointment ${arrow}</button>`)
 $('dialog .primary').onclick=()=>form('book',i)
}
}
const field=(label,name,type='text',extra='')=>`<label>${label}<input required type="${type}" name="${name}" maxlength="150" ${extra}></label>`
function form(mode,i=''){
 const track=mode==='track'
 const now=new Date()
 const today=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
 show(track?'Track Application':'Book Appointment',`<form>
 ${track?field('Reference number','id','text','placeholder="GV-XXXXXXXXXXXX"'):`<label>Visa type<select name="visa" required><option value="">Select a visa type</option>${visas.map(([name,code],n)=>`<option value="${n}" ${String(n)===i?'selected':''}>${name} (${code})</option>`).join('')}</select></label>${field('Full name','name','text','autocomplete="name"')}`}
 ${field('Email address','email','email','autocomplete="email"')}
 ${track?'':field('Preferred embassy or consulate city','city')+field('Preferred appointment date','date','date','min="'+today+'"')}
 <small>${track?'Check the status of your local GlobalVisa request.':'This local demo saves your request on this computer. Use sample details. No official application is filed or appointment reserved.'}</small>
 <p role="alert"></p><button class="primary">${track?'Check Status':'Submit Request'} ${arrow}</button></form>`)
 const current=$('form')
 current.onsubmit=async e=>{
 e.preventDefault()
 const data=Object.fromEntries([...new FormData(current)].map(([k,v])=>[k,v.trim()]))
 const submit=current.querySelector('button')
 submit.disabled=true
 try{
 const response=await fetch(track?'/track':'/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!response.ok)throw Error(response.status===404?'No matching request. Check your reference and email.':'Check your details and try again.')
 const result=await response.json()
 if(!modal.open||!current.isConnected)return
 show(track?'Application status':'Request received','<p><b id="result"></b></p><p id="description"></p><p>Your appointment is unconfirmed. Booking requires a separate confirmation from the official scheduling service.</p><button class="primary">Done</button>')
 $('#result').textContent=track?result.status:result.id
 $('#description').textContent=track?visas[result.visa][0]+' · '+result.city+' · Requested date '+result.date:'Save this reference number and use it with your email to track your request.'
 $('dialog .primary').onclick=()=>modal.close()
 }catch(err){current.querySelector('[role=alert]').textContent=err.message;submit.disabled=false}
 }
}

$('.track').onclick=()=>form('track')
if($('.book'))$('.book').onclick=()=>form('book')
const menuButton=$('#menu'), mainNavigation=$('header nav')
function closeMenu(){
 mainNavigation.classList.remove('open')
 menuButton.setAttribute('aria-expanded','false')
}
menuButton.onclick=()=>{
 menuButton.setAttribute('aria-expanded',String(mainNavigation.classList.toggle('open')))
}
document.addEventListener('pointerdown',e=>{
 if(!mainNavigation.contains(e.target)&&!menuButton.contains(e.target))closeMenu()
})
mainNavigation.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()})
window.addEventListener('scroll',closeMenu,{passive:true})
window.addEventListener('resize',closeMenu,{passive:true})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&mainNavigation.classList.contains('open')){
 closeMenu()
 menuButton.focus()
 }
})

document.querySelectorAll('nav a').forEach(a=>{
 if(new URL(a.href).pathname===location.pathname){a.classList.add('active');a.setAttribute('aria-current','page')}
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
if(!reduced){
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.08})
 document.querySelectorAll('.card,.steps article,.quick-links a,.preparation,.cta,details').forEach(el=>{el.classList.add('reveal');observer.observe(el)})
 document.querySelectorAll('.scene,.card').forEach(el=>{
 el.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return
 const r=el.getBoundingClientRect()
 el.style.transform='perspective(1100px) rotateX('+(-(e.clientY-r.top-r.height/2)/35)+'deg) rotateY('+((e.clientX-r.left-r.width/2)/35)+'deg)'
 })
 el.addEventListener('pointerleave',()=>el.style.transform='')
 })
}


const contactForm=$('#contact-form')
if(contactForm){
const method=contactForm.elements.preferred,whatsapp=contactForm.elements.whatsapp
method.onchange=()=>{whatsapp.required=method.value==='WhatsApp'}
contactForm.onsubmit=async e=>{
 e.preventDefault()
 const button=contactForm.querySelector('button'),status=$('#contact-status')
 button.disabled=true
 status.textContent='Saving your details…'
 try{
 const response=await fetch('/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries([...new FormData(contactForm)].map(([key,value])=>[key,value.trim()])))})
 if(!response.ok)throw Error('Please check your details and try again.')
 await response.json()
 contactForm.reset()
 whatsapp.required=false
 status.textContent='Thank you. Your callback request has been saved on this computer.'
 }catch(error){status.textContent=error.message}
 finally{button.disabled=false}
}
}

