// UI is kept outside the game surface so it stays readable at any size.
const byId = id => document.getElementById(id)
const stage=byId('stage'), ctx=stage.getContext('2d')
ctx.imageSmoothingEnabled=false
const keys=new Set(), pressed=new Set(), mail=new Set()
let view='walk', player=Rail.spawn(LINE.rooms[0],270), time=0, crossing=null
let demo=null, replay=false, step=0
const district=byId('district')
const weather=byId('weather')
const studyRoom=()=>LINE.rooms[Number(district.value)]
for(const [i,r] of LINE.rooms.entries())district.add(new Option(r.name,i))
district.onchange=()=>{
  byId('pan').max=Rail.width(studyRoom())-LINE.width
  byId('pan').value=0
}
weather.onchange=()=>{Weather.options.mode=weather.value;refreshStills()}
for(const id of ['contact','detail','frozen']){
  const input=byId(id)
  if(id==='frozen')input.checked=matchMedia('(prefers-reduced-motion: reduce)').matches
  input.onchange=()=>{Weather.options[id]=input.checked;refreshStills()}
  Weather.options[id]=input.checked
}
const routes=[]
for(const r of LINE.rooms){
  for(const l of [Rail.link(r,1),Rail.link(r,-1),r.lift&&Rail.link(r,r.lift.direction,true)]){
    if(!l)continue
    const option=document.createElement('option')
    option.value=routes.length
    option.textContent=(l.vertical?'Lift':'Side')+' · '+l.from.r.name+' → '+l.to.r.name
    byId('route').appendChild(option)
    routes.push(l)
  }
}
// Stage a set change on the same pair of landings for comparison.
for(const link of routes.filter(l=>l.vertical)){
  const label='Set gate · '+link.from.r.name+' → '+link.to.r.name
  byId('route').add(new Option(label,routes.length))
  routes.push({...link,portal:true})
}
const selector=byId('route'), frame=byId('frame')
const approach=byId('approach'),slow=byId('slow')
function range(){
  const link=demo.link
  const run=approach.checked?34:0
  frame.min=-run
  frame.max=link.frames-1+run
  frame.value=Rail.clamp(+frame.value,+frame.min,+frame.max)
  replay=false
}
approach.onchange=range
function study(){
  const r=routes[Number(selector.value)]
  demo=Draw.capture(r,time,mail)
  range()
  frame.value=r.portal?5:Math.floor(r.frames/2)
  label('timing',r.frames+' ticks · '+(r.frames/60).toFixed(2)+' s crossing')
  label('lesson',r.portal?
    'Set gate study. The courier steps into the landing. The room changes while both metal leaves cover the view. Walk uses the freight lift here.':
    r.vertical?'Follow the lift platform. The two rooms slide beneath one rail. The masonry at the edges belongs to each landing.':
    'The shutter opens on approach. Watch the courier pass behind both jambs. Guides mark the seam in gold and the foot line in green.')
}
selector.value=Math.max(0,routes.findIndex(l=>!l.vertical&&l.from.y!==l.to.y))
selector.onchange=study
function choose(name) {
  if(view==='depth'&&name!=='depth')setPasses()
  view=name;keys.clear();pressed.clear();replay=false
  for(const b of document.querySelectorAll('[data-view]')){
    const selected=name===b.dataset.view
    b.setAttribute('aria-pressed',selected);byId(b.dataset.view).hidden=!selected
  }
  byId('layers').hidden=name==='tiles'
  if(name==='doors')study()
  byId('forecast').hidden=name==='tiles'
  if(name==='depth'){
    district.value=LINE.rooms.indexOf(player.r)
    byId('pan').max=Rail.width(player.r)-LINE.width
  }
  if(name==='walk')stage.focus({preventScroll:true})
  if(name==='tiles')label('feedback','Per room. Local until reload.')
}
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>choose(b.dataset.view)
function refreshStills(){
  if(demo)demo=Draw.capture(demo.link,time,mail)
  if(crossing)crossing.pair=Draw.capture(crossing.pair.link,crossing.pair.t,mail)
}
const passes=[...document.querySelectorAll('[data-flag]')]
let solo=-1
function setPasses(index=-1){
  solo=index
  for(const [i,box] of passes.entries()){
    box.checked=index<0 ? i<4 : i===index
    Draw.flags[box.dataset.flag]=box.checked
  }
  refreshStills()
}
for(const box of passes)box.onchange=()=>{
  Draw.flags[box.dataset.flag]=box.checked
  refreshStills()
}
byId('peel').onclick=()=>setPasses((solo+1)%4)
byId('stack').onclick=()=>setPasses()
byId('load').onclick=()=>byId('file').click()
byId('file').onchange=async e=>{
  const file=e.target.files[0],room=player.r
  if(!file)return
  e.target.value=''
  let image
  try {
    if(file.type!=='image/png'||file.size>1024*1024)throw Error()
    image=await createImageBitmap(file)
    if(image.width!==96||image.height!==96)throw Error()
    Draw.assets(room).tile=Paint.sheet(96,96,c=>c.drawImage(image,0,0))
    Draw.assets(room).custom=true
    label('feedback','Applied to '+room.name+'. Switch to Walk to play.')
    refreshStills()
  } catch {
    label('feedback','Use a 96 × 96 PNG under 1 MB.')
  } finally {image?.close()}
}
byId('restore').onclick=()=>{
  Draw.assets(player.r).tile=Masonry.atlas(player.r)
  Draw.assets(player.r).custom=false
  label('feedback','Original restored.')
  refreshStills()
}
byId('prev').onclick=()=>{replay=false;frame.stepDown()}
byId('next').onclick=()=>{replay=false;frame.stepUp()}
byId('replay').onclick=()=>{frame.value=frame.min;replay=true;step=0}
frame.oninput=()=>{replay=false}
byId('reset').onclick=()=>{
  mail.clear();keys.clear();pressed.clear();crossing=null;time=0
  player=Rail.spawn(LINE.rooms[0],270);stage.focus()
}
byId('props').onclick=()=>{
  const r=studyRoom(),a=document.createElement('a')
  a.href=Draw.props(r,time).toDataURL()
  a.download=r.id+'-props.png';a.click()
}
byId('still').onclick=()=>{
  render()
  const a=document.createElement('a')
  a.href=stage.toDataURL()
  a.download=(view==='depth'?studyRoom():player.r).id+'-'+view+'.png'
  a.click()
}
byId('save').onclick=()=>{
  const a=document.createElement('a')
  a.href=Draw.assets(player.r).tile.toDataURL()
  a.download=player.r.id+'-96.png';a.click()
}
function press(key){
  if(!keys.has(key))pressed.add(key)
  keys.add(key)
}
addEventListener('keydown',e=>{
  if(e.target.tagName==='SELECT'||(e.target.tagName==='INPUT'&&e.code==='Space'))return
  if(view!=='walk'||e.ctrlKey||e.metaKey||e.altKey)return
  if(!['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))return
  if(e.code==='Space'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
  e.preventDefault()
  if(!e.repeat)press(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();pressed.clear()})
for(const btn of document.querySelectorAll('[data-hold]')){
  const key=btn.dataset.hold
  btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);press(key)}
  btn.onlostpointercapture=()=>keys.delete(key)
  btn.onclick=e=>{if(!e.detail){press(key);setTimeout(()=>keys.delete(key),140)}}
}
function tick(){
  if(view==='doors'&&replay&&++step%(slow.checked?4:1)===0){
    frame.stepUp()
    replay=frame.value!==frame.max
  }
  if(view==='depth'&&!crossing&&!Weather.options.frozen)time+=1/60
  if(view!=='walk')return
  if(crossing){
    const {link}=crossing.pair
    if(++crossing.i===link.frames){
      player=Rail.rider(link,link.frames-1)
      crossing=null
    }
    pressed.clear()
    return
  }
  if(!Weather.options.frozen)time+=1/60
  const p=player, r=p.r
  const axis=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
  const ride=r.lift && p.ground && Math.abs(p.x-r.lift.x)<=26 &&
    pressed.has(r.lift.direction<0?'ArrowUp':'ArrowDown')
  let link
  if(ride){
    link=Rail.link(r,r.lift.direction,true)
    // Start at the actual feet, including an off-centre approach.
    link.from=Rail.point(r,Math.round(p.x))
  }else{
    const before=p.x
    link=Rail.move(p,axis,pressed.has('Space'))
    p.running=before!==p.x
  }
  pressed.clear()
  const [x,y]=r.stamp
  if(Math.abs(x-p.x)<23&&Math.abs(y-p.y+24)<33)mail.add(r.id)
  if(link){
    link.face=p.dir
    link.step=p.step
    crossing={pair:Draw.capture(link,time,mail),i:0}
  }
}
function label(id,text){
  if(byId(id).textContent!==text)byId(id).textContent=text
}
function render(){
  const p=player,r=view==='depth'?studyRoom():p.r
  if(view==='tiles'){
    const {rect}=Paint.pen(ctx),w=+byId('width').value,h=+byId('height').value
    const atlas=Draw.assets(r).tile
    rect(0,0,640,360,'#1b1020')
    for(let y=0;y<360;y+=8)for(let x=y%16;x<640;x+=16)rect(x,y,8,8,'#241526')
    ctx.drawImage(atlas,20,84,192,192)
    if(byId('cuts').checked)for(const offset of [64,128]){
      rect(20+offset,84,1,192,'#fff1cb');rect(20,84+offset,192,1,'#fff1cb')
    }
    Draw.wall(ctx,atlas,Math.round(427-w/2),Math.round(180-h/2),w,h,byId('cuts').checked)
    label('wide',w+' px');label('tall',h+' px')
    label('readout',r.name+' / atlas');label('status',Rail.patches(w,h).length+' patches')
  }else if(view==='depth'){
    const x=Number(byId('pan').value)
    const cam=Rail.camera(r,x+LINE.width/2)
    Draw.scene(ctx,{r,cam},time,mail)
    Draw.posts(ctx,{r,cam})
    label('readout','Pan '+x+' px')
    const travel=LINE.rates.map(([rate])=>Math.round(x*rate))
    label('status','Sky '+travel[0]+' · Skyline '+travel[1]+' · Trestle '+travel[2]+' px')
  }else if(view==='doors'){
    const link=demo.link,i=+frame.value
    if(i<0||i>=link.frames){
      const p=Rail.preview(link,i)
      const delta=i<0?i:i-link.frames+1
      Draw.live(ctx,p,demo.t+(Weather.options.frozen?0:delta/60),mail,link.portal)
      label('readout',i<0?'Approach':'Exit')
      label('status',p.r.name+' · Foot Y '+(p.y-Rail.camera(p.r,p.x).y)+' px')
    }else{
      const posed=Rail.pose(link,i)
      Draw.slide(ctx,demo,i)
      label('readout','Frame '+(i+1)+' / '+link.frames)
      label('status',link.portal?'Shutters '+Math.round(posed.close/3.2)+'% closed':
        'Foot Y '+posed.y+' px · World Y '+link.from.y+' → '+link.to.y)
    }
  }else{
    if(crossing)Draw.slide(ctx,crossing.pair,crossing.i)
    else Draw.live(ctx,p,time,mail)
    label('readout',r.name)
    label('status','Mail '+mail.size+' / '+LINE.rooms.length+' · Camera '+Rail.camera(r,p.x).x+' px')
    const lift=r.lift && Math.abs(p.x-r.lift.x)<32
    label('hint',lift?'Press '+(r.lift.direction<0?'↑':'↓')+' to ride to '+Rail.get(r.lift.to).name+'.':
      mail.size===LINE.rooms.length?'All letters collected. Ride the lift to complete the circuit.':
      'Collect one letter in each room. Jump onto the raised decks and run through the arrow doors.')
  }
}
let last,bank=0
function loop(now){
  bank+=Math.min(.1,(now-(last??now))/1000)
  last=now
  while(bank>=1/60){tick();bank-=1/60}
  render()
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
