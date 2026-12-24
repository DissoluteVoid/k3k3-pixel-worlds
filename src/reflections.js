// Wet paving for Last Light Line. The first half is geometry and timing,
// usable in tests without a browser. The second half paints a native raster.
const Reflections=(()=>{
  const node=typeof module!=='undefined'
  const rail=node?require('./geometry.js'):Rail
  const weather=node?require('./weather.js'):Weather
  const shaft=node?require('./chute.js'):Chute
  const {width:W,height:H,baseline}=node?require('./world.js'):LINE
  const sampleHeight=70,landTime=.105
  const {clamp,wrap}=rail

  // [left,right) coordinates never include a neighbor's first pixel.
  // Each visible deck is a receiver. Air, edge trim and dry areas are not.
  function spans(r){
    const decks=rail.solids(r),dry=r.dry||[]
    // Split a broad floor wherever a higher slab hides it, even if those
    // decks are listed out of order. Merge buried cuts before trimming.
    const edges=new Set()
    for(const [a,b] of [...decks,...dry]){edges.add(a);edges.add(b)}
    const cuts=[...edges].sort((a,b)=>a-b),visible=[]
    for(let i=1;i<cuts.length;i++){
      const l=cuts[i-1],h=cuts[i]
      if(dry.some(([a,b])=>a<=l&&b>=h))continue
      let y=Infinity
      for(const [a,b,top] of decks)if(a<=l&&h<=b)y=Math.min(y,top)
      if(!Number.isFinite(y))continue
      const prev=visible.at(-1)
      if(prev&&prev.h===l&&prev.y===y)prev.h=h
      else visible.push({l,h,y})
    }
    const result=[]
    for(const {l,h,y} of visible){
      const raised=y<baseline,edge=raised?4:0
      const depth=raised?Math.min(26,baseline-y-4):39
      if(depth>=6&&h-l>=6+edge*2)result.push({l:l+edge,h:h-edge,y,depth})
    }
    return result
  }
  function guards(r){
    if(r===shaft.upper)return [
      [shaft.left-45,shaft.lip,45,12],[shaft.right,shaft.lip,45,12]
    ]
    if(r===shaft.lower)return [[shaft.low,shaft.floor,shaft.high-shaft.low+1,7]]
    return []
  }
  function surfaceAt(runs,x,y,radius=0){
    return runs.find(s=>s.y===y&&s.l<=x-radius&&x+radius<s.h)
  }

  // Adjacent bands meet at one rounded source boundary. In the painter
  // the origin is the lip and positive Z is mirrored down the wall.
  function bands(depth){
    const cuts=[]
    let z=0,from=0
    while(z<depth){
      const end=Math.min(depth,z+(cuts.length%2?4:2))
      const to=Math.round(end*sampleHeight/depth)
      cuts.push({z,h:end-z,from,to})
      z=end;from=to
    }
    return cuts
  }
  const tables=new Map()
  function slices(depth){
    if(!tables.has(depth))tables.set(depth,bands(depth))
    return tables.get(depth)
  }
  function ripple(z,depth,floorY,t,impact){
    const f=z/depth
    const fast=Math.sin(floorY+1.31*z-4.6*t)
    const slow=.45*Math.sin(2*t+.49*z)
    return Math.round((fast+slow)*(.33+1.55*f+2.2*impact))
  }
  function impulse(prints,run){
    let amount=0
    for(const q of prints){
      if(q.dir||q.y!==run.y||q.x<run.l||q.x>=run.h)continue
      amount=Math.max(amount,1-q.age/(60*landTime))
    }
    return amount
  }

  // One reusable copy, made before ANY water is drawn. Each shifted row
  // reads the dry scene even if a higher platform has already been painted.
  let buffer
  function snapshot(c,top,bottom){
    if(!buffer)buffer=Paint.sheet(W,H,()=>{}).getContext('2d')
    const y=Math.max(0,top),height=Math.min(H,bottom)-y
    if(height<=0)return null
    buffer.clearRect(0,0,W,H)
    buffer.drawImage(c.canvas,0,y,W,height,0,y,W,height)
    return buffer.canvas
  }

  function limit(c,x,y,w,h){
    c.beginPath();c.rect(x,y,w,h);c.clip()
  }
  function protect(c,x,y,w,h){
    // Two successive clips make overlapping protected regions safe.
    c.beginPath();c.rect(-W,-H,W*3,H*3);c.rect(x,y,w,h);c.clip('evenodd')
  }

  // A room may be one moving side of a doorway. Keep both source and
  // destination inside its own viewport and the same piece of pavement.
  function mirror(c,src,s,view,t,stage,prints){
    const {rect}=Paint.pen(c)
    const {l,h,y,depth}=s
    const x0=Math.max(view.left,l+view.ox),x1=Math.min(view.right,h+view.ox)
    const rim=y+view.oy
    if(x1<=x0||rim+2>=view.bottom||rim+depth+2<=view.top)return
    const shock=stage===4?impulse(prints,s):0
    c.save()
    limit(c,x0,rim+2,x1-x0,depth)
    c.translate(0,rim+2);c.scale(1,-1)
    if(stage>=3)rect(x0,-depth,x1-x0,depth,'#431f38cd')
    for(const {z,h:height,from,to} of slices(depth)){
      const shift=stage>=2?ripple(z,depth,y,t,shock):0
      c.globalAlpha=stage>=3?.87-.36*z/depth:1
      // Clamp the sample at the edge. Extend its last column into any
      // exposed pixels instead of dragging a neighboring wall into the water.
      const readY=rim-to,readH=to-from
      const left=Math.max(x0,x0-shift),right=Math.min(x1,x1-shift)
      if(right>left)c.drawImage(src,left,readY,right-left,readH,left+shift,-z-height,right-left,height)
      if(shift!==0){
        const size=Math.min(Math.abs(shift),x1-x0)
        const edge=shift>0?x0:x1-1
        c.drawImage(src,edge,readY,1,readH,shift>0?x0:x1-size,-z-height,size,height)
      }
    }
    c.restore()
    if(stage<3)return
    rect(x0,rim+2,x1-x0,depth,view.gold?'#ff9d171b':'#ff8a6b1c')
    rect(x0,rim+2,x1-x0,2,'#2f102a6b')
    rect(x0,rim+2,x1-x0,1,view.gold?'#fff770aa':'#ffdfa574')
    // Glints are indexed in world coordinates. Include the preceding
    // interval so an entering glint never pops in at the left edge.
    for(let i=Math.floor((x0-view.ox)/29)-1;i*29+view.ox<x1+5;i++){
      const origin=29*i+view.ox+Math.round(5*Math.sin(2*t+i))
      const a=Math.max(x0,origin),b=Math.min(x1,origin+8+wrap(31*i,18))
      const row=4+wrap(i*17,depth-4)
      if(a<b)rect(a,rim+2+row,b-a,1,i%3?'#ffd39565':'#ffefbbb0')
    }
  }

  function spray(c,q,view){
    const {rect}=Paint.pen(c)
    const landing=!q.dir,life=q.age/(landing?60*landTime:9)
    if(life>=1)return
    const x=q.x+view.ox,y=q.y+view.oy,col=view.gold?'#fff76c':'#fff1c7'
    const directions=landing?[-1,1]:[-q.dir]
    for(const d of directions){
      for(const size of landing?[10,5]:[7,4]){
        const u=x+d*(5+size*life),rise=4*life*(1-life)*size
        rect(u,y-rise-2,size>6?2:1,2,col)
        rect(u+2*d,y-rise*.5-1,1,1,col)
      }
    }
  }
  function rings(c,view,t,prints){
    const {rect}=Paint.pen(c),{r,ox,oy,runs,gold}=view
    const roofs=weather.roofs(r)
    weather.lanes(r,view.cam,t,(drop,f)=>{
      const {x,y}=drop,rad=Math.round(2+10*f)
      // The entire ring must fit. Canopy impacts only have a crown.
      if(!surfaceAt(runs,x,y,rad))return
      if([x-rad,x,x+rad].some(u=>weather.hit(roofs,u,0)?.[1]!==y))return
      const col=gold?(f<.5?'#fff754ca':'#ffcd2766'):(f<.5?'#fff1c69c':'#ffc8a851')
      rect(x+ox-rad,y+oy+5,3,1,col)
      rect(x+ox+rad-3,y+oy+5,3,1,col)
      rect(x+ox-rad/2,y+oy+6+Math.round(f),rad,1,col)
    })
    for(const q of prints){
      const run=surfaceAt(runs,q.x,q.y)
      if(!run)continue
      const life=q.age/13,radius=Math.round(5+life*(q.dir?14:25))
      c.save()
      limit(c,run.l+ox,q.y+oy+2,run.h-run.l,run.depth)
      c.globalAlpha=1-life
      const x=q.x+ox,y=q.y+oy,col=gold?'#fff353':'#ffefbb'
      for(const d of [-1,1]){
        rect(x+d*radius-3,y+4,6,1,col)
        rect(x+d*radius*.65-2,y+6,4,1,col)
        if(!q.dir)rect(x+d*radius-6,y+9+life*2,11,1,col)
      }
      rect(x-5,y+7,11,1,col)
      c.restore()
    }
  }

  function viewport({r,cam,at=[0,0]}){
    const [x,y]=at
    return {r,cam,ox:x-cam.x,oy:y-cam.y,
      left:Math.max(0,x),right:Math.min(W,x+W),top:Math.max(0,y),bottom:Math.min(H,y+H),
      gold:weather.forecast(r)==='gold',runs:spans(r)}
  }
  // 0 dry, 1 mirror, 2 waves, 3 wet finish, 4 contacts. Walk uses 4.
  function draw(c,rooms,t,hero=null,stage=4){
    if(!stage||!weather.options.contact)return
    const views=rooms.filter(v=>weather.wet(weather.forecast(v.r))).map(viewport)
      .filter(v=>v.left<v.right&&v.top<v.bottom)
    if(!views.length)return
    const feet=v=>hero?.p.r===v.r?hero.p.prints||[]:[]
    let lo=H,hi=0
    for(const v of views){
      for(const s of v.runs){
        lo=Math.min(lo,v.oy+s.y-sampleHeight)
        hi=Math.max(hi,v.oy+s.y)
      }
      if(stage===4){
        c.save()
        limit(c,v.left,v.top,v.right-v.left,v.bottom-v.top)
        for(const q of feet(v))if(surfaceAt(v.runs,q.x,q.y))spray(c,q,v)
        c.restore()
      }
    }
    const src=snapshot(c,lo,hi)
    if(!src)return
    for(const v of views){
      c.save()
      c.imageSmoothingEnabled=false
      limit(c,v.left,v.top,v.right-v.left,v.bottom-v.top)
      for(const [x,y,w,h] of guards(v.r))protect(c,x+v.ox,y+v.oy,w,h)
      // A falling actor may cross the face of a higher wet ledge.
      if(hero&&v.runs.some(s=>hero.y>s.y+v.oy+2))
        protect(c,hero.x-28,hero.y-70,56,72)
      for(const run of v.runs)mirror(c,src,run,v,t,stage,feet(v))
      if(stage===4)rings(c,v,t,feet(v))
      c.restore()
    }
  }
  return {spans,guards,surfaceAt,bands,ripple,impulse,draw}
})()
if(typeof module!=='undefined')module.exports=Reflections
