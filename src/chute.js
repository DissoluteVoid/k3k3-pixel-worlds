// One permanent opening, in two local coordinate systems. Pure simulation.
// The camera and art read this record. Neither decides when to change rooms.
const Chute=(()=>{
  const map=typeof module==='undefined'?LINE:require('./world.js')
  const {above,below,mouth,landing,width,rise}=map.chute
  const upper=map.rooms.find(r=>r.id===above),lower=map.rooms.find(r=>r.id===below)
  const half=width/2,body=7,height=42,grips=4,frames=28
  const left=mouth-half,right=mouth+half,west=landing-half,east=landing+half
  const surface=(r,x)=>r.decks.find(([a,b])=>a<=x&&x<b)[2]
  const lip=surface(upper,mouth),floor=surface(lower,landing)
  const top=floor-rise,bottom=floor-108,under=bottom+height
  const offsetX=mouth-landing,offsetY=lip-top
  const low=west+body,high=east-body
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
  const smooth=f=>f*f*(3-2*f)
  const upperRuns=upper.decks.flatMap(([a,b,y])=>{
    if(b<=left||a>=right)return [[a,b,y]]
    return [[a,left,y],[right,b,y]].filter(([l,h])=>l<h)
  })
  const solids=r=>r===upper?upperRuns:r.decks
  const inside=x=>x>=low&&x<=high
  const mouthX=x=>x>=left+body&&x<=right-body

  function drop(p){
    // Translate the actual feet once. Keep the entry offset, including
    // when a player walks only one pixel past the supporting bank.
    p.r=lower
    p.x-=offsetX
    p.y-=offsetY
    p.fall={tick:0,start:p.y}
    p.ground=false
    p.running=false
    p.wall=p.kick=p.buffer=0
  }
  function descend(p){
    const f=++p.fall.tick/(frames-1)
    const end=floor-76
    p.vy=(end-p.fall.start)*60/(frames-1)
    p.y=p.fall.start+(end-p.fall.start)*f
    if(p.fall.tick===frames-1){
      p.fall=null
      p.vy=528
      p.climbing=true
    }
  }

  // A normal jump can enter from below. Test the full head at the height
  // where it passes the beam, including the horizontal motion of this tick.
  function contact(p,prevX,prevY,jump){
    if(p.ground){
      p.grip=grips
      p.wall=p.kick=p.buffer=0
      return
    }
    if(p.r===upper&&mouthX(p.x)&&p.y>=lip+28&&p.vy>0){
      drop(p)
      return
    }
    if(p.r!==lower)return
    if(!jump&&p.buffer>0)p.buffer--
    if(jump&&prevY<floor)p.buffer=7
    if(p.y>=under)return
    const atHead=prevY>=under?
      prevX+(p.x-prevX)*(prevY-under)/(prevY-p.y):prevX
    if(inside(atHead)){
      p.climbing=true
      p.kick=p.launch||0
      clampRails(p)
    }else if(atHead>west-16-body&&atHead<east+16+body){
      p.y=under
      p.vy=Math.max(0,p.vy)
    }else if(atHead<=west-16-body){
      p.x=Math.min(p.x,west-16-body)
    }else{
      p.x=Math.max(p.x,east+16+body)
    }
  }

  function clampRails(p){
    p.x=clamp(p.x,low,high)
    p.wall=p.x===low?-1:p.x===high?1:0
    if(p.wall){
      p.kick=0
      p.dir=-p.wall
    }
  }

  function climb(p,axis,jump){
    p.buffer=jump?7:Math.max(0,p.buffer-1)
    if(p.wall&&p.buffer&&p.grip>0&&p.vy>=-215){
      p.kick=-p.wall
      p.dir=p.kick
      p.grip--
      p.wall=p.buffer=0
      p.vy=-490
    }
    // A kick carries you to the other wall. On contact, slide
    // until a fresh jump reverses the movement.
    p.vy+=1100/60
    if(p.wall&&p.grip)p.vy=Math.min(76,p.vy)
    const fromY=p.y
    p.y+=p.vy/60
    // A held direction from takeoff must not peel the courier off every
    // other wall before the player has a chance to press Jump.
    const dx=p.kick||(p.wall?0:axis)
    p.x+=4*dx
    if(dx)p.dir=dx
    if(p.y>=under){
      p.climbing=false
      p.kick=p.wall=p.buffer=0
      return
    }
    // Below the lip both rails are solid. Above it either bank is fair.
    // Ownership changes only when the whole body has cleared the opening.
    if(p.y<=top){
      p.wall=0
      if(p.x<=west-body||p.x>=east+body){
        p.x+=offsetX
        p.y+=offsetY
        p.r=upper
        p.climbing=false
        p.wall=p.kick=p.buffer=0
      }
      return
    }
    if(fromY<=top&&!inside(p.x)){
      // A partial overlap supports a landing just like a normal platform.
      p.x+=offsetX
      p.y=lip
      p.r=upper
      p.climbing=false
      p.ground=true
      p.grip=grips
      p.vy=p.wall=p.kick=p.buffer=0
      return
    }
    clampRails(p)
  }

  // While the rooms share a frame, use the lower room's coordinate system.
  // Both rendering origins remain exactly (offsetX,offsetY) apart.
  function view(p,camera){
    const a=camera(upper,mouth),b=camera(lower,landing)
    const progress=p.fall?p.fall.tick/(frames-1):clamp((p.y-top)/(under-top),0,1)
    const px=smooth(progress)
    const py=p.fall?progress+.09*Math.sin(progress*Math.PI):px
    const x=Math.round((a.x-offsetX)*(1-px)+b.x*px)
    const y=Math.round((a.y-offsetY)*(1-py)+b.y*py)
    return {x,y,above:[a.x-offsetX-x,a.y-offsetY-y],below:[b.x-x,b.y-y]}
  }
  // Record the same inputs and physics used by Walk. A takeover copies
  // one of these states, including vertical velocity and remaining grip.
  function record(rail,mode){
    const fromBelow=mode==='below'
    const p=fromBelow?rail.spawn(lower,landing):rail.spawn(upper,mouth-108)
    const take=[],leap=mode==='leap'
    let phase=fromBelow?'pad':'approach',wait=0,onWall=0
    function save(jump,axis){
      take.push({p:{...p,fall:p.fall?{...p.fall}:null},jump,axis,phase})
    }
    save(false,0)
    for(let tick=0;tick<420;tick++){
      const axis=phase==='approach'?1:0
      const boost=phase==='climb'&&p.wall&&++onWall===8
      const jump=!!(leap&&tick===3||phase==='pad'&&++wait===18||
        boost&&(mode!=='miss'||p.grip>2))
      if(!p.wall)onWall=0
      rail.move(p,axis,jump)
      p.running=p.ground&&!!axis
      if(phase==='approach'&&p.fall)phase='fall'
      else if(phase==='approach'&&leap&&p.x>right+40)phase='end'
      else if(phase==='fall'&&p.ground)phase='pad'
      else if(phase==='pad'&&jump)phase='climb'
      else if(phase==='climb'&&p.r===upper)phase='exit'
      else if((phase==='exit'||phase==='climb')&&p.ground)phase='end'
      save(jump,axis)
      if(phase==='end')break
    }
    return take
  }
  return {record,upper,lower,half,body,height,grips,frames,mouth,landing,rise,
    left,right,west,east,lip,floor,top,bottom,under,offsetX,offsetY,low,high,
    solids,inside,drop,descend,climb,contact,view}
})()
if(typeof module!=='undefined')module.exports=Chute
