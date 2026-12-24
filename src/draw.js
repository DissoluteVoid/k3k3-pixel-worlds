// The same scene pass paints live rooms and clean, actor-free door snapshots.
const Draw = (() => {
  const {sheet,pen,ink,lamp,cream} = Paint
  const {width:W,height:H} = LINE
  const flags={far:true,mid:true,near:true,solid:true,collision:false}
  const cache=new Map()
  function assets(r) {
    if(!cache.has(r.id))cache.set(r.id,{
      tile:Masonry.atlas(r),
      plates:LINE.rates.map((_,i)=>Distance.plate(r,i))
    })
    return cache.get(r.id)
  }
  function wall(c, tile, x,y,w,h,debug=false) {
    for(const [u,v,sw,sh,dx,dy] of Rail.patches(w,h)){
      c.drawImage(tile,u,v,sw,sh,x+dx,y+dy,sw,sh)
      if(debug){
        const col=u===32&&v===32?'#d0ff8f':'#ffdda5'
        const {rect}=pen(c)
        rect(x+dx,y+dy,sw,1,col);rect(x+dx,y+dy,1,sh,col)
      }
    }
  }
  function stamp(c,x,y,t) {
    const {rect,line,disc}=pen(c)
    y+=Math.round(3*Math.sin(t*3))
    Paint.glow(c,x,y,34,lamp,.48)
    for(let j=0;j<3;j++){
      const a=t*2+j*2.09
      const u=x+Math.sin(a)*19,v=y+Math.cos(a)*14
      rect(u-1,v,3,1,cream);rect(u,v-1,1,3,cream)
    }
    disc(x,y,22,'#ffd05c14');disc(x,y,16,'#ffe47229')
    rect(x-11,y-8,22,16,ink);rect(x-9,y-6,18,12,lamp)
    for(const side of [-1,1]){
      line(x,y+1,x+side*8,y-5,ink,2);line(x,y,x+side*8,y-6,cream)
      rect(x+side*14-2,y+1,4,1,lamp)
    }
    rect(x-1,y,4,3,'#d34239')
  }
  // A little courier with a swinging satchel. Draw from the feet outward.
  function courier(c,x,y,dir,stride,air,t=0,braced=false) {
    const {rect,line}=pen(c)
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
    const gait=braced?1:air?5:Math.round(5*Math.sin(stride))
    const lift=air?0:Math.round(Math.abs(gait)*.37)+(Math.sin(t*2.6)>.55?1:0)
    for (const s of [-1,1]){
      const dx=s*(3+gait),dy=braced?(s<0?-8:0):s*(air?-2:0)
      line(-3+s*3,-14-lift,dx-2,-6+dy,ink,6)
      rect(dx-3,-5+dy,9,5,ink);rect(dx-1,-5+dy,6,2,'#bc5140')
    }
    c.translate(0,-lift)
    rect(-9,-28,19,18,ink);rect(-7,-27,14,14,'#6a3342')
    rect(1,-24,6,10,'#d45f3e');rect(5,-23,2,8,lamp)
    rect(-13,-23,11,12,ink);rect(-11,-21,7,8,'#b94930')
    rect(-11,-20,7,2,lamp);rect(-9,-19,3,2,cream)
    line(-5,-24,4,-15,'#522234',2)
    line(-5,-24,4,-15,'#ed8b4f')
    rect(-7,-16,2,2,'#ef783b')
    const flap=Math.round(Math.sin(stride+t*5)*2)
    if(braced){
      line(-9,-27,-10,-12,'#cc2837',3)
      rect(-11,-12,4,5,lamp)
    }else{
      line(-7,-27,-19,-24+flap,'#ff403c',4);line(-15,-24+flap,-23,-27+flap,'#ce2d37',3)
    }
    rect(-10,-39,20,12,ink);rect(-6,-41,14,3,ink)
    rect(-10,-31,21,5,ink);rect(-9,-30,19,3,'#ff533c')
    rect(-7,-40,14,6,'#ed7332');rect(-5,-41,11,2,lamp)
    rect(-10,-36,24,3,ink);rect(-8,-36,21,1,lamp)
    rect(1,-33,8,4,'#ff9862');rect(5,-33,4,3,cream)
    rect(-6,-38,4,2,'#af3835');rect(4,-39,2,3,'#ffca68')
    rect(-8,-29,8,1,'#ff9770');rect(1,-32,2,3,'#d56339')
    rect(6,-33,1,3,ink)
    if(t%4>3.84)rect(5,-33,4,2,'#cf6841')
    rect(-9,-33,5,5,ink);rect(-8,-32,3,3,lamp)
    rect(6+Math.round(gait/2),-19,5,5,ink);rect(7+Math.round(gait/2),-18,3,3,cream)
    c.restore()
  }
  function lift(c,x,y,dir,r,t,open=1,portal=false) {
    const {rect,line,disc}=pen(c),[black,shade,mid,edge,light]=r.metal
    c.save();c.translate(x,y)
    rect(-40,-105,80,105,black)
    rect(-42,-108,84,4,black);rect(-41,-108,82,1,light)
    for(let j=0;j<8;j++)rect(-35,-81+10*j,70,2,shade)
    for(const d of [-1,1]){
      c.save();c.scale(d,1)
      for(let i=0;i<5;i++){
        const w=28-i*3
        rect(w,-83+4*i,2,81-4*i,i===0?edge:shade)
        line(w,-82+4*i,w-3,-78+4*i,mid)
        line(w,-2-i,w-3,-3-i,mid)
        rect(29,-76+i*15,10,6,mid)
        rect(30,-76+i*15,8,1,edge)
        rect(32,-74+i*15,4,2,light)
      }
      rect(29,-81,1,79,light);rect(37,-81,1,79,edge)
      rect(26,-8,15,8,black);rect(27,-7,13,4,mid)
      rect(27,-7,13,1,edge)
      rect(2,-70,13,62,'#33162d')
      rect(1,-67,1,66,mid)
      for(let i=0;i<3;i++)rect(5+i*3,-66,1,61,shade)
      c.restore()
    }
    for(const [dy,w,col] of [[-106,80,mid],[-104,76,edge],[-103,74,black],[-84,78,mid],[-82,82,light]]){
      rect(-w/2,dy,w,2,col)
    }
    Paint.frame(c,-37,-102,74,18,shade,edge)
    for(let j=0;j<5;j++)rect(-35,-101+j*3,70,1,'#432039')
    // Illuminated wings either side of an enamel diamond.
    for(const d of [-1,1]){
      for(let k=0;k<3;k++){
        const w=16-k*3
        rect(d<0?-10-w:10,-97+k*3,w,1,'#ff8399')
      }
      for(const f of [-1,1])line(d*7,-94,0,-94+f*6,'#ffc0ae',2)
      disc(d*31,-94,2,edge);disc(d*31,-94,1,cream)
      rect(d*14-4,-80,9,3,cream)
      Paint.glow(c,d*14,-78,30,lamp,.68)
    }
    Passage.recess(c,22,73,r.metal,t)
    Passage.liftLeaves(c,open,r)
    if(!portal){
      rect(-13,-57,27,27,black);Paint.frame(c,-13,-57,27,27,mid,shade)
      const y0=-45+Math.round(Math.sin(t*4)*2)
      for(const s of [-1,1])line(-1,y0+8*dir,-1+8*s,y0,cream,3)
      rect(-1,y0-8,3,18,cream)
    }
    Paint.glow(c,0,-94,36,'#ff568b',.65)
    rect(-27,-3,54,3,edge);rect(-27,-3,54,1,cream)
    c.restore()
  }
  function posts(c,pt,dx=0,dy=0) {
    if(!flags.solid)return
    const {r,cam}=pt,{rect}=pen(c)
    for(const side of [-1,1]){
      if(!(side<0?r.left:r.right))continue
      const x=(side<0?0:Rail.width(r))-cam.x+dx
      const y=(side<0?r.decks[0]:r.decks.at(-1))[2]-cam.y+dy
      Passage.post(c,x,y,side,r)
    }
  }
  function base(c,pt,t,collected) {
    const {r,cam}=pt, {plates,tile,custom}=assets(r)
    const mode=Weather.forecast(r)
    const {rect,line,disc}=pen(c)
    c.imageSmoothingEnabled=false
    rect(0,0,W,H,ink)
    for(let j=0;j<3;j++){
      if(!flags[['far','mid','near'][j]])continue
      const [rx,ry]=LINE.rates[j]
      const x=Rail.shift(cam.x,rx,0)
      const y=-32-Math.round(cam.y*ry)
      c.globalAlpha=[1,.93,.81][j]
      c.drawImage(plates[j],x-W,y);c.drawImage(plates[j],x,y)
      c.globalAlpha=1
      if(j===1)Motion.landmark(c,r,cam,t)
      if(j===2&&r.landmark==='rotor')Motion.train(c,cam,t)
    }
    if(flags.near)Weather.air(c,r,cam,t,mode)
    c.save();c.translate(-cam.x,-cam.y)
    if(flags.solid){
      if(Weather.options.detail)Motion.props(c,r,cam,t)
      for(const [a,b,y] of Rail.solids(r)) {
        if(b<=cam.x||a>=cam.x+W)continue
        // Bottom crop is fixed in world space. No retiling as the camera climbs.
        wall(c,tile,a,y,b-a,H-y)
        if(Weather.options.detail&&!custom)Masonry.inlay(c,r,a,y,b-a,H-y,t)
      }
      for(const side of [-1,1]){
        if(!(side<0?r.left:r.right))continue
        const x=side<0?0:Rail.width(r)
        const y=(side<0?r.decks[0]:r.decks.at(-1))[2]
        Passage.sideDoor(c,x,y,side,t,r,Rail.aperture(pt,x-side*LINE.gate.center,y))
      }
      if(r.lift){
        const {x,direction}=r.lift,y=Rail.floor(r,x)
        lift(c,x,y,direction,r,t,Rail.aperture(pt,x,y,true),pt.portal)
      }
      if(flags.near){
        c.save();c.translate(cam.x,cam.y)
        Weather.contact(c,r,cam,t,mode)
        c.restore()
      }
      ShaftArt.room(c,r,t,flags.collision)
      if(!collected.has(r.id))stamp(c,...r.stamp,t)
    }
    if(flags.collision){
      for(const [a,b,y] of Rail.solids(r)) {
        rect(a,y,b-a,360-y,'#caff8522');rect(a,y,b-a,2,'#caff85')
        for(const x of [a,b-1])rect(x,y,1,H-y,'#caff85')
      }
    }
    c.restore()
  }
  function finish(c,rooms,t,hero=null,stage=4){
    if(flags.solid&&flags.near)Reflections.draw(c,rooms,t,hero,stage)
  }
  function scene(c,pt,t,collected){
    base(c,pt,t,collected)
    finish(c,[pt],t)
  }
  function actor(c,p,t,sx,sy){
    if(p.ground)pen(c).rect(sx-11,sy,23,2,'#230d2c7a')
    courier(c,sx,sy,p.dir,p.step/11,!p.ground,t,!!p.wall)
  }
  function live(c,p,t,collected,portal=false,stage=4) {
    const pt={r:p.r,x:p.x,y:p.y,cam:Rail.camera(p.r,p.x),portal}
    const stacked=p.fall||p.climbing
    let rooms=[pt]
    if(stacked){
      pt.cam=ShaftArt.stack(c,p,t,collected,base,posts,flags)
      rooms=[
        {r:Chute.upper,cam:Rail.camera(Chute.upper,Chute.mouth),at:pt.cam.above},
        {r:Chute.lower,cam:Rail.camera(Chute.lower,Chute.landing),at:pt.cam.below}
      ]
    }else base(c,pt,t,collected)
    const sx=p.x-pt.cam.x,sy=p.y-pt.cam.y
    if(stacked)ShaftArt.cue(c,p,sx,sy)
    actor(c,p,t,sx,sy)
    if(!stacked)posts(c,pt)
    finish(c,rooms,t,{p,x:sx,y:sy},stage)
    if(flags.collision){
      const {rect}=pen(c)
      rect(sx-7,sy-42,14,42,'#caff8555')
      rect(sx-7,sy-1,14,2,cream)
    }
  }
  function capture(link,t,collected) {
    const still=pt=>sheet(W,H,c=>{
      const view={...pt,portal:link.portal}
      base(c,view,t,collected)
      // A vertical trip never passes through a side jamb.
      if(link.vertical)posts(c,view)
    })
    return {link,t,out:still(link.from),into:still(link.to)}
  }
  function slide(c,pair,i) {
    const {link,out,into,t}=pair,{rect}=pen(c)
    const pose=Rail.pose(link,i),{x,y,a,b}=pose
    const p=Rail.rider(link,i),endpoint=i===0||i===link.frames-1
    c.imageSmoothingEnabled=false
    if(link.portal){
      c.drawImage(pose.enter?into:out,0,0)
      if(endpoint)actor(c,p,t,x,y)
      else{
        c.save();c.translate(x,y);c.scale(pose.scale,pose.scale)
        courier(c,0,0,p.dir,Math.floor(15*pose.f)*Math.PI/4,false,t)
        c.restore()
      }
      finish(c,[pose.enter?link.to:link.from],t,{p,x,y})
      Passage.curtain(c,pose.close)
    }else if(link.vertical){
      Passage.landing(c,out,a);Passage.landing(c,into,b)
      const views=[{...link.from,at:a},{...link.to,at:b}]
      if(endpoint){
        actor(c,p,t,x,y)
        finish(c,views,t,{p,x,y})
      }else{
        finish(c,views,t)
        Passage.shaft(c,link,pose)
        // Keep the feet on the deck while the body settles into the ride.
        const squash=Math.sin(Math.PI*pose.u)*.04
        c.save();c.translate(x,y);c.scale(1+squash,1-squash)
        courier(c,0,0,p.dir,p.step/11,false,t)
        c.restore()
      }
    }else{
      c.drawImage(out,...a);c.drawImage(into,...b)
      actor(c,p,t,x,y)
      posts(c,link.from,...a);posts(c,link.to,...b)
      finish(c,[{...link.from,at:a},{...link.to,at:b}],t,{p,x,y})
    }
    if(flags.collision){
      for(let j=0;j<W;j+=8)rect(j,y,4,1,'#deff88')
      if(!link.vertical){
        const seam=link.dir>0?b[0]:a[0]
        for(let j=0;j<y;j+=8)rect(seam,j,1,3,'#ffdc78')
        rect(x-1,y-4,3,5,cream)
      }
    }
  }
  // Transparent study sheet. The upper cell is a single landmark pose.
  // Below it, each prop gets its own slot, including room for the halo.
  function props(r,t){
    return sheet(320,384,c=>{
      c.save()
      c.beginPath();c.rect(0,0,320,256);c.clip()
      c.translate(160-341,107-112)
      Motion.landmark(c,r,{x:0,y:0},t,false)
      c.restore()
      c.save();c.beginPath();c.rect(0,256,128,128);c.clip()
      lift(c,64,376,r.lift?.direction??-1,r,t);c.restore()
      c.save();c.beginPath();c.rect(128,256,96,128);c.clip()
      Passage.sideDoor(c,143,376,-1,t,r);c.restore()
      c.save();c.beginPath();c.rect(224,256,96,128);c.clip()
      Passage.sideDoor(c,304,376,1,t,r);c.restore()
    })
  }
  return {assets,flags,wall,live,capture,slide,scene,posts,props}
})()
