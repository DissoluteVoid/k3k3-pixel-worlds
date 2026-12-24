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
  function courier(c,x,y,dir,stride,air,t=0) {
    const {rect,line}=pen(c)
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1)
    const gait=air?5:Math.round(5*Math.sin(stride))
    const lift=air?0:Math.round(Math.abs(gait)*.37)+(Math.sin(t*2.6)>.55?1:0)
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
    line(-5,-24,4,-15,'#522234',2)
    line(-5,-24,4,-15,'#ed8b4f')
    rect(-7,-16,2,2,'#ef783b')
    const flap=Math.round(Math.sin(stride+t*5)*2)
    line(-7,-27,-19,-24+flap,'#ff403c',4);line(-15,-24+flap,-23,-27+flap,'#ce2d37',3)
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
  function door(c,x,y,side,t,r) {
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
    for(let j=0;j<4;j++){
      rect(0,-85+2*j,38,1,j%2?ink:'#b35e4a')
      rect(42,-87+j*4,12,2,r.metal[3])
    }
    for(let j=0;j<5;j++){
      rect(48,-65+j*13,3,2,cream)
      rect(2,-63+j*12,7,1,'#69314b')
    }
    Paint.glow(c,23,-45,36,r.metal[3],.63)
    const u=16+Math.round(2*Math.sin(t*5))
    for(const dy of [-1,1])line(u,-45,u+8,-45+8*dy,cream,3)
    rect(0,-3,46,3,lamp)
    c.restore()
  }
  function lift(c,x,y,dir,r,t) {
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
    rect(-13,-57,27,27,black);Paint.frame(c,-13,-57,27,27,mid,shade)
    const y0=-45+Math.round(Math.sin(t*4)*2)
    for(const s of [-1,1])line(-1,y0+8*dir,-1+8*s,y0,cream,3)
    rect(-1,y0-8,3,18,cream)
    Paint.glow(c,0,-94,36,'#ff568b',.65)
    rect(-27,-3,54,3,edge);rect(-27,-3,54,1,cream)
    c.restore()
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
      for(const [a,b,y] of r.decks) {
        if(b<=cam.x||a>=cam.x+W)continue
        // Bottom crop is fixed in world space. No retiling as the camera climbs.
        wall(c,tile,a,y,b-a,H-y)
        if(Weather.options.detail&&!custom)Masonry.inlay(c,r,a,y,b-a,H-y,t)
      }
      if(r.left)door(c,0,r.decks[0][2],-1,t,r)
      if(r.right)door(c,Rail.width(r),r.decks.at(-1)[2],1,t,r)
      if(r.lift)lift(c,r.lift.x,Rail.floor(r,r.lift.x),r.lift.direction,r,t)
      if(flags.near){
        c.save();c.translate(cam.x,cam.y)
        Weather.contact(c,r,cam,t,mode)
        c.restore()
      }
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
    const sx=p.x-pt.cam.x, sy=p.y-pt.cam.y
    if(p.ground){
      pen(c).rect(sx-11,sy,23,2,'#230d2c7a')
      if(flags.solid&&flags.near&&Weather.options.contact&&Weather.wet(Weather.forecast(p.r))){
        c.save();c.globalAlpha=.37
        c.translate(sx,sy+2);c.scale(1,-.36)
        courier(c,0,0,p.dir,p.step/11,false,t)
        c.restore()
        pen(c).rect(sx-14,sy+6,25,1,'#ffce9066')
      }
    }
    courier(c,sx,sy,p.dir,p.step/11,!p.ground,t)
    if(flags.solid&&flags.near)Weather.boots(c,p,p.x-pt.cam.x,p.y-pt.cam.y,Weather.forecast(p.r))
    posts(c,pt)
    if(flags.collision){
      const {rect}=pen(c)
      rect(p.x-pt.cam.x-7,p.y-pt.cam.y-42,14,42,'#caff8555')
      rect(p.x-pt.cam.x-7,p.y-pt.cam.y-1,14,2,cream)
    }
  }
  function capture(link,t,collected) {
    const still=pt=>sheet(W,H,c=>scene(c,pt,t,collected))
    return {link,t, out:still(link.from), into:still(link.to)}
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
    courier(c,x,y,link.vertical?1:link.dir,link.vertical?0:i*Math.PI*4/(link.frames-1),false,pair.t)
    posts(c,link.from,...a);posts(c,link.to,...b)
    if(flags.collision)for(let j=0;j<W;j+=8)rect(j,y,4,1,'#deff88')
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
      door(c,143,376,-1,t,r);c.restore()
      c.save();c.beginPath();c.rect(224,256,96,128);c.clip()
      door(c,304,376,1,t,r);c.restore()
    })
  }
  return {assets,flags,wall,live,capture,slide,scene,posts,props}
})()
