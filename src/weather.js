// A storm belongs to a room. Casting once keeps the same raindrop on the
// same roof while the camera pans. The clock only chooses its point in flight.
const Weather=(()=>{
  const rail=typeof module==='undefined'?Rail:require('./geometry.js')
  const {gate}=typeof module==='undefined'?LINE:require('./world.js')
  const options={mode:'room',detail:true,contact:true,frozen:false}
  const forecast=r=>options.mode==='room'?r.weather:options.mode
  const wet=mode=>mode==='rain'||mode==='gold'
  function roofs(r){
    const surfaces=rail.solids(r).map(([a,b,y])=>[a,b,y])
    if(r.lift){
      const x=r.lift.x
      surfaces.push([x-42,x+42,rail.floor(r,x)-108])
    }
    const w=rail.width(r)
    if(r.left)surfaces.push([0,gate.width,r.decks[0][2]-gate.roof])
    if(r.right)surfaces.push([w-gate.width,w,r.decks.at(-1)[2]-gate.roof])
    return surfaces
  }
  // At height y the trail is x0 + slope * y. Project onto each span
  // instead of asking for the floor below the top of a slanted streak.
  function hit(surfaces,x0,slope){
    let x,y=Infinity
    for(const [a,b,top] of surfaces){
      const u=x0+slope*top
      if(u>=a&&u<b&&top<y){x=u;y=top}
    }
    return Number.isFinite(y)?[Math.floor(x),y]:null
  }
  // A slanted lane can miss the top and run into a vertical face.
  // It ends there without a splash. Door canopies stay open at the sides.
  function cast(r,surfaces,origin,slope){
    const roof=hit(surfaces,origin,slope)
    let y=roof?roof[1]:Infinity,side=false
    if(slope)for(const [l,h,top] of rail.solids(r)){
      const crossing=((slope<0?h:l)-origin)/slope
      if(crossing>top&&crossing<y&&crossing<=360){
        y=crossing
        side=true
      }
    }
    if(side)return {x:Math.round(origin+slope*y),y:Math.round(y),side:true}
    return roof?{x:roof[0],y:roof[1],side:false}:null
  }
  const clouds=new WeakMap()
  function drops(r){
    if(!clouds.has(r)){
      const rand=Paint.dice(831+r.seed),field=[],surfaces=roofs(r)
      for(let i=0;i<rail.width(r)*.41;i++){
        const slope=-.13-rand(7)/100,origin=rand(rail.width(r)+72)
        const p=cast(r,surfaces,origin,slope)
        const phase=rand(1000)/1000,speed=319+rand(191),length=5+rand(11),lit=rand(4)===0
        if(p)field.push({...p,slope,phase,speed,length,lit})
      }
      clouds.set(r,field)
    }
    return clouds.get(r)
  }
  function splash(c,x,y,f,col,size){
    const {rect}=Paint.pen(c)
    for(const s of [-1,1]){
      rect(x+s*(2+size*f),y-1-(2+size*.4)*4*f*(1-f),2,1,col)
      if(f<.48)rect(x+s*(1+size*f),y-2,1,1,col)
    }
    if(f<.42)rect(x-2,y,5,1,col)
  }
  function streak(c,x,y,len,slope,col){
    const {rect}=Paint.pen(c)
    const n=Math.max(1,Math.round(-slope*len)+1)
    for(let j=0;j<n;j++)rect(x+j,y-Math.round((j+1)*len/n),1,
      Math.round((j+1)*len/n)-Math.round(j*len/n),col)
  }
  // This pass is behind props, doors, solids and the courier.
  function air(c,r,cam,t,mode){
    const {rect,line}=Paint.pen(c),rand=Paint.dice(r.seed*431)
    if(wet(mode)){
      const gold=mode==='gold'
      rect(0,0,640,360,gold?'#ba6d1814':'#3918381c')
      for(let k=0;k<180;k++){
        const x=rail.wrap(rand(660)-t*31-cam.x*.66,660)-10
        const y=rail.wrap(rand(380)+t*214-cam.y*.3,380)-10
        streak(c,x,y,4+rand(7),-.15,gold?'#ffdd5066':'#fceee543')
      }
    }else if(mode==='cinders'){
      // Refract a few hot bands of the already painted distance, before
      // drawing nearby steel. The source row and destination row coincide.
      for(let j=0;j<14;j++){
        const y=180-rail.wrap(j*31+t*21,136),dx=Math.round(Math.sin(t*3+j)*1.1)
        if(dx)c.drawImage(c.canvas,4,Math.round(y),630,2,4+dx,Math.round(y),630,2)
      }
      for(let i=0;i<103;i++){
        const age=rail.wrap(t*(.14+rand(14)*.01)+rand(91)/91,1)
        const x=rail.wrap(rand(780)+age*83+Math.sin(t*2+i)*11-cam.x*.68,780)-55
        const y=312-age*(151+rand(156))-cam.y*.23
        rect(x,y,1+rand(2),1+rand(3),age<.72?'#ffbc53cc':'#ff7d4499')
        if(i%9===1)Paint.glow(c,x,y,9,'#ff9c24',.83)
      }
    }else if(mode==='stars'){
      for(let i=0;i<98;i++){
        const x=rail.wrap(rand(640)-cam.x*.065,640),y=rand(150)-cam.y*.025
        const size=Math.round(1.8*Math.sin(i+t*1.8))
        if(size<=0)continue
        rect(x-size,y,size*2+1,1,'#ffcd93b6');rect(x,y-size,1,size*2+1,'#ffefb3cc')
      }
      const u=rail.wrap(t+1.2,6)
      if(u<1.55){
        const x=568-u*182-cam.x*.12,y=8+u*62
        for(let j=0;j<7;j++)line(x+9*j,y-3*j,x+9*j+8,y-3*j-3,'#ffdeaf'+(222-31*j).toString(16))
        rect(x,y,3,2,Paint.cream);Paint.glow(c,x,y,14,'#ffb897')
      }
      for(let j=0;j<50;j++){
        const x=rail.wrap(rand(640)-cam.x*.82+11*Math.cos(j+t),640)
        const y=304-rail.wrap(rand(163)+t*12,163)+Math.cos(t+j)*5
        rect(x,y,2,1,'#ffd689')
        if(j%4===0)Paint.glow(c,x,y,11,'#ff92a8',.6+.4*Math.sin(t*2+j))
      }
    }
  }
  // The crown in the air and the ring on the paving share one clock.
  // Calling this twice at the same time never advances the forecast.
  function lanes(r,cam,t,impact,falling){
    for(const drop of drops(r)){
      const x=drop.x-cam.x,y=drop.y-cam.y
      if(x<-90||x>650)continue
      const span=drop.y+150,travel=rail.wrap(drop.phase*span+t*drop.speed,span)
      if(travel<72){
        if(!drop.side)impact(drop,travel/72)
      }else if(falling){
        const v=travel-span
        falling(drop,x+v*drop.slope,y+v)
      }
    }
  }
  function contact(c,r,cam,t,mode){
    if(!wet(mode))return
    const gold=mode==='gold'
    lanes(r,cam,t,(d,f)=>{
      if(options.contact)splash(c,d.x-cam.x,d.y-cam.y,f,gold?'#ffe954':'#fff4dcaf',d.lit?6:4)
    },(d,x,y)=>{
      const color=gold?(d.lit?'#fff875':'#ffd632af'):(d.lit?'#fff6e3ad':'#ffe7da6b')
      streak(c,x,y,d.length,d.slope,color)
    })
  }
  return {options,forecast,wet,roofs,hit,cast,air,contact,lanes}
})()
if(typeof module!=='undefined')module.exports=Weather
