// The same scene pass paints live rooms and clean, actor-free door snapshots.
const Draw = (() => {
  const {sheet,pen,ink,lamp,cream} = Paint
  const {width:W,height:H} = LINE
  const flags={far:true,mid:true,near:true,solid:true,collision:false}
  const cache=new Map()
  function assets(r) {
    if(!cache.has(r.id))cache.set(r.id,{
      tile:Paint.atlas(r),
      plates:LINE.rates.map((_,i)=>Paint.plate(r,i))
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
    disc(x,y,22,'#ffd05c14');disc(x,y,16,'#ffe47229')
    rect(x-11,y-8,22,16,ink);rect(x-9,y-6,18,12,lamp)
    for(const side of [-1,1]){
      line(x,y+1,x+side*8,y-5,ink,2);line(x,y,x+side*8,y-6,cream)
      rect(x+side*14-2,y+1,4,1,lamp)
    }
    rect(x-1,y,4,3,'#d34239')
  }
  // A little courier with a swinging satchel. Draw from the feet outward.
  function courier(c,x,y,dir,stride,air) {
    const {rect,line}=pen(c)
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
    const gait=air?5:Math.round(5*Math.sin(stride))
    const lift=air?0:Math.round(Math.abs(gait)*.37)
    for (const s of [-1,1]){
      const dx=s*(3+gait),dy=s*(air?-2:0)
      line(-3+s*3,-14-lift,dx-2,-6+dy,ink,6)
      rect(dx-3,-5+dy,9,5,ink);rect(dx-1,-5+dy,6,2,'#bc5140')
    }
    c.translate(0,-lift)
    rect(-9,-28,19,18,ink);rect(-7,-27,14,14,'#6a3342')
    rect(1,-24,6,10,'#d45f3e');rect(5,-23,2,8,lamp)
    rect(-13,-23,11,12,ink);rect(-11,-21,7,8,'#b94930')
    rect(-11,-20,7,2,lamp);rect(-9,-19,3,2,cream)
    const flap=Math.round(Math.sin(stride)*2)
    line(-7,-27,-19,-24+flap,'#ff403c',4);line(-15,-24+flap,-23,-27+flap,'#ce2d37',3)
    rect(-10,-39,20,12,ink);rect(-6,-41,14,3,ink)
    rect(-10,-31,21,5,ink);rect(-9,-30,19,3,'#ff533c')
    rect(-7,-40,14,6,'#ed7332');rect(-5,-41,11,2,lamp)
    rect(-10,-36,24,3,ink);rect(-8,-36,21,1,lamp)
    rect(1,-33,8,4,'#ff9862');rect(5,-33,4,3,cream)
    rect(-9,-33,5,5,ink);rect(-8,-32,3,3,lamp)
    rect(6+Math.round(gait/2),-19,5,5,ink);rect(7+Math.round(gait/2),-18,3,3,cream)
    c.restore()
  }
  function door(c,x,y,side,t) {
    c.save();c.translate(x,y);c.scale(-side,1)
    const {rect,line}=pen(c)
    rect(0,-93,58,93,ink);rect(0,-87,52,87,'#512138')
    rect(0,-80,45,80,ink)
    for(let u=0;u<=3;u++){
      rect(35-u*6,-71+u*5,3,71-u*5,'#4b1d36')
      rect(0,-71+u*5,35-u*6,2,'#63243b')
    }
    rect(0,-92,57,3,lamp);rect(0,-87,53,2,'#a94843')
    rect(46,-78,6,78,'#ac4a3c');rect(46,-76,1,74,lamp)
    for(let i=0;i<6;i++)rect(45,-71+i*13,9,4,ink)
    const u=16+Math.round(2*Math.sin(t*5))
    for(const dy of [-1,1])line(u,-45,u+8,-45+8*dy,cream,3)
    rect(0,-3,46,3,lamp)
    c.restore()
  }
  function lift(c,x,y,dir) {
    const {rect,line}=pen(c)
    rect(x-37,y-105,74,105,ink);rect(x-34,y-102,68,102,'#84384a')
    rect(x-29,y-96,58,96,ink)
    for(let u=0;u<4;u++){
      rect(x-25+u*13,y-79,10,73,'#502540')
      rect(x-25+u*13,y-79,2,73,'#73405b')
    }
    rect(x-18,y-64,36,36,ink)
    for(const s of [-1,1]){
      rect(x+31*s-1,y-87,2,84,lamp)
      line(x-1,y-46+8*dir,x-1+8*s,y-46,cream,3)
    }
    rect(x-1,y-54,3,18,cream);rect(x-22,y-90,44,4,lamp)
    rect(x-32,y-3,64,3,lamp)
  }
  function posts(c,pt,dx=0,dy=0) {
    if(!flags.solid)return
    const {r,cam}=pt,{rect}=pen(c)
    for(const side of [-1,1]){
      if(!(side<0?r.left:r.right))continue
      const x=(side<0?0:Rail.width(r)-11)-cam.x+dx
      const y=(side<0?r.decks[0]:r.decks.at(-1))[2]-cam.y+dy
      rect(x,y-88,11,88,ink);rect(x+2,y-85,7,85,r.metal[2])
      for(let y0=y-81;y0<y;y0+=17){
        rect(x+1,y0,9,6,ink);rect(x+3,y0+2,4,2,r.metal[4])
      }
    }
  }
  function scene(c,pt,t,collected) {
    const {r,cam}=pt, {plates,tile}=assets(r)
    const {rect,line,disc}=pen(c)
    c.imageSmoothingEnabled=false
    rect(0,0,W,H,ink)
    for(let j=0;j<3;j++){
      if(!flags[['far','mid','near'][j]])continue
      const [rx,ry]=LINE.rates[j]
      const x=Rail.shift(cam.x,rx,(r.seed*153%W)*(j+1))
      const y=-32-Math.round(cam.y*ry)
      c.globalAlpha=[1,.92,.62][j]
      c.drawImage(plates[j],x-W,y);c.drawImage(plates[j],x,y)
      c.globalAlpha=1
      if(j===1)Paint.landmark(c,r,cam,t)
    }
    if(flags.near) for(let k=0;k<9;k++){
      const x=Rail.wrap(Math.round(k*97+5*t-cam.x*.69),W)
      const y=262-Rail.wrap(Math.round(k*77+t*(5+k%4)),138)
      rect(x,y,1+k%2,1,'#ffdb77af')
    }
    c.save();c.translate(-cam.x,-cam.y)
    if(flags.solid){
      for(const [a,b,y] of r.decks) {
        if(b<=cam.x||a>=cam.x+W)continue
        // Bottom crop is fixed in world space. No retiling as the camera climbs.
        wall(c,tile,a,y,b-a,H-y)
        for(let j=a+56;j<b-24;j+=94){
          rect(j,y-3,17,3,ink);rect(j+2,y-4,13,2,r.metal[2])
        }
      }
      if(r.left)door(c,0,r.decks[0][2],-1,t)
      if(r.right)door(c,Rail.width(r),r.decks.at(-1)[2],1,t)
      if(r.lift)lift(c,r.lift.x,Rail.floor(r,r.lift.x),r.lift.direction)
      if(!collected.has(r.id))stamp(c,...r.stamp,t)
    }
    if(flags.collision){
      for(const [a,b,y] of r.decks) {
        rect(a,y,b-a,360-y,'#caff8522');rect(a,y,b-a,2,'#caff85')
        for(const x of [a,b-1])rect(x,y,1,H-y,'#caff85')
      }
    }
    c.restore()
  }
  function live(c,p,t,collected) {
    const pt={r:p.r,cam:Rail.camera(p.r,p.x)}
    scene(c,pt,t,collected)
    courier(c,p.x-pt.cam.x,p.y-pt.cam.y,p.dir,p.step/11,!p.ground)
    posts(c,pt)
    if(flags.collision){
      const {rect}=pen(c)
      rect(p.x-pt.cam.x-7,p.y-pt.cam.y-42,14,42,'#caff8555')
      rect(p.x-pt.cam.x-7,p.y-pt.cam.y-1,14,2,cream)
    }
  }
  function capture(link,t,collected) {
    const still=pt=>sheet(W,H,c=>scene(c,pt,t,collected))
    return {link, out:still(link.from), into:still(link.to)}
  }
  function slide(c,pair,i) {
    const {link,out,into}=pair,{rect}=pen(c)
    const {x,y,a,b}=Rail.pose(link,i)
    rect(0,0,W,H,ink)
    if(link.vertical){
      for(let u=0;u<W;u+=32)rect(u,0,30,H,'#361929')
    }
    c.drawImage(out,...a);c.drawImage(into,...b)
    if(link.vertical&&i>0&&i<link.frames-1){
      const y1=Math.min(link.from.sy+a[1],link.to.sy+b[1])
      rect(x-24,y1-65,48,H+64,'#190e20e0')
      for(let k of [-25,23])rect(x+k,y1-65,2,H+64,lamp)
      rect(x-25,y-1,50,4,lamp)
    }
    courier(c,x,y,link.vertical?1:link.dir,link.vertical?0:i*Math.PI*4/(link.frames-1),false)
    posts(c,link.from,...a);posts(c,link.to,...b)
    if(flags.collision)for(let j=0;j<W;j+=8)rect(j,y,4,1,'#deff88')
  }
  return {assets, flags, wall, live, capture, slide, scene, posts}
})()
