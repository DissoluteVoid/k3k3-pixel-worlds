// Threshold art for Last Light Line. Work in whole native pixels.
// A doorway has three depths: the distant landing, the moving shutter,
// and a solid return on the camera side of the courier.
const Passage=(()=>{
  const {pen,ink,lamp,cream,glow,frame,polygon}=Paint
  const {width:W,height:H,gate}=LINE

  function recess(c,half,h,paint,t){
    const {rect,line}=pen(c),[,shade,mid,edge,lit]=paint
    rect(-half,-h,2*half,h,ink)
    // The vanishing point is inside a tiny lit landing. Keep the left and
    // right rails converging on it, even when the room behind is very bright.
    rect(-8,13-h,16,h-26,shade)
    rect(-6,16-h,12,h-30,mid)
    rect(-6,16-h,12,2,lit)
    for(let i=0;i<4;i++){
      const top=-21-[5,13,3,8][i]
      rect(-6+3*i,top,3,-14-top,shade)
      rect(-5+3*i,top+2,1,2,lit)
    }
    polygon(c,[[-8,-13],[8,-13],[half,0],[-half,0]],mid)
    for(let j=0;j<3;j++){
      const width=half-j*4,dy=5*j
      rect(-width,dy-h,width*2,3,shade)
      rect(-6+j,dy+1-h,12-j*2,1,lit)
      rect(-width,-dy-3,width*2,1,edge)
      rect(-width,-dy-2,width*2,1,ink)
      for(const side of [-1,1]){
        const u=side===1?width-3:-width
        rect(u,dy-h,3,h-2*dy,shade)
        rect(u+1,dy+5-h,1,h-12-2*dy,mid)
        rect(u+1,dy+10-h,1,8-j*2,lit)
      }
    }
    for(const side of [-1,1]){
      line(side*half,-15,side*8,-24,ink,3)
      line(side*(half-1),-16,side*8,-24,edge)
    }
    glow(c,0,21-h,17,lit,.4+.09*Math.sin(t*4))
  }

  // Signed local coordinates allow the same drawing at the east and west
  // edges. Anchor 0 is always the room boundary, not the center of the art.
  function sideDoor(c,x,y,side,t,r,open=1){
    const [black,shade,mid,edge,lit]=r.metal
    const {rect,line}=pen(c)
    c.save();c.translate(x,y);c.scale(-side,1)
    rect(0,-gate.roof,gate.width,gate.roof,ink)
    rect(1,-101,58,28,shade);frame(c,1,-101,58,28,edge,mid)
    rect(2,-101,55,2,lit)
    rect(3,-97,52,20,black);frame(c,4,-96,49,17,ink,mid)
    for(let j=0;j<4;j++)rect(6,-94+j*4,45,1,shade)
    // Direction remains legible even with the blind fully closed.
    for(let j=0;j<3;j++){
      const u=12+j*13,bright=(Math.floor(4*t)+j)%3===0
      for(const d of [-1,1])line(u,-88,u+5,-88+d*5,bright?cream:edge,2)
    }
    glow(c,26,-88,21,lit,.4+open*.45)
    c.translate(gate.center,0)
    recess(c,18,gate.opening,r.metal,t)
    const shut=Math.round(gate.opening*(1-open))
    if(shut){
      c.save();c.beginPath();c.rect(-18,-gate.opening,36,shut);c.clip()
      const bottom=shut-gate.opening
      rect(-18,-gate.opening,36,shut,black)
      for(let v=bottom-11;v>=-gate.opening-6;v-=6){
        rect(-17,v,34,5,mid);rect(-17,v,34,1,edge)
        rect(-16,v+1,3,4,shade);rect(13,v+1,3,4,shade)
        rect(-11,v+3,22,1,shade)
      }
      rect(-17,bottom-4,34,4,ink);rect(-15,bottom-4,30,2,lit)
      c.restore()
    }
    rect(-18,-73,36,2,lit);rect(-18,-1,36,1,lit)
    rect(19,-73,14,73,black);rect(20,-70,11,69,mid)
    rect(20,-69,1,68,edge);rect(28,-69,2,68,shade)
    for(let j=0;j<4;j++){
      const v=-68+j*17
      rect(20,v,11,3,ink);rect(21,v+2,9,1,edge)
      rect(22,v+5,5,9,black)
      rect(23,v+6,3,7,j<Math.ceil(open*4)?cream:shade)
    }
    rect(18,-7,15,7,ink);rect(19,-6,13,4,mid)
    rect(20,-6,11,1,edge)
    c.restore()
  }

  function post(c,x,y,side,r){
    const {rect}=pen(c),[black,shade,mid,edge,lit]=r.metal
    c.save();c.translate(x,y);c.scale(-side,1)
    rect(0,-76,11,76,ink);rect(1,-75,8,74,mid)
    rect(2,-74,2,73,edge);rect(7,-74,2,73,shade)
    for(let j=0;j<4;j++){
      const v=j*17-68
      rect(0,v,11,3,black);rect(1,v+1,9,1,edge)
      rect(4,v+6,3,3,shade);rect(4,v+6,2,1,lit)
      rect(10,v+6,1,6,edge)
    }
    for(const top of [-76,-9]){
      rect(0,top,14,9,ink);rect(1,top+1,12,6,mid)
      rect(2,top+1,10,1,edge);rect(3,top+2,2,1,lit)
    }
    c.restore()
  }

  function liftLeaves(c,open,r){
    const {rect}=pen(c),[,shade,mid,edge,lit]=r.metal
    const w=Math.round(22*(1-open))
    if(!w)return
    for(const d of [-1,1]){
      c.save();c.scale(d,1)
      const x=22-w
      rect(x,-73,w,72,shade)
      rect(x,-72,w,2,edge)
      for(let j=0;j<3;j++)rect(x,-20+j*5,w,2,ink)
      if(w>4){
        rect(x+2,-67,w-3,43,mid)
        for(let u=x+3;u<21;u+=4)rect(u,-67,1,43,shade)
      }
      rect(x,-73,1,72,lit)
      c.restore()
    }
  }

  // Each lift landing can have a different X. Cover the strip exposed
  // by its offset with a wall that scrolls with that particular room.
  function landing(c,image,[dx,dy]){
    const {rect}=pen(c)
    c.drawImage(image,dx,dy)
    if(!dx)return
    const x=dx>0?0:W+dx, width=Math.abs(dx),rim=dx>0?dx-7:x
    c.save();c.translate(x,dy)
    c.beginPath();c.rect(0,0,width,H);c.clip()
    rect(0,0,width,H,'#32192d')
    for(let v=0;v<H;v+=32){
      rect(0,v,width,2,ink);rect(0,v+2,width,1,'#683447')
      for(let u=v%64?24:56;u<width;u+=64){
        rect(u,v,2,32,ink);rect(u+2,v+3,1,29,'#55263a')
        rect(u+6,v+6,2,2,'#7d434b')
      }
    }
    rect(rim-x,0,7,H,'#75364a')
    for(let v=3;v<H;v+=24)rect(rim-x+2,v,3,3,'#d38154')
    c.restore()
  }

  function shaft(c,link,pose){
    const {a,b,u,x,y}=pose,{rect,line}=pen(c)
    const start=link.from.sy+a[1],end=link.to.sy+b[1]
    const roof=Math.min(start,end)-64,base=Math.max(start,end)+6
    const fade=Math.min(1,10*u,10*(1-u))
    if(!fade)return
    c.save();c.globalAlpha=fade
    rect(x-31,roof,62,base-roof,'#1a0e20f2')
    for(let v=roof;v<base;v+=24){
      rect(x-25,v,50,3,'#522036')
      rect(x-25,v,50,1,'#853c4b')
      for(const s of [-21,18])rect(x+s,v,3,2,'#b35b4d')
    }
    for(const u of [x-31,x+25]){
      rect(u,roof,6,base-roof,ink)
      rect(u+2,roof,2,base-roof,'#b44e62')
      for(let v=roof+11;v<base-4;v+=37)rect(u+1,v,4,5,lamp)
    }
    rect(x-30,y,60,9,ink);rect(x-28,y,56,3,lamp)
    for(let u=x-27;u<x+23;u+=7)line(u,y+6,u+3,y+3,'#bd5c37',2)
    c.restore()
  }

  // A change of set is hidden behind a pair of full-height shutters.
  function curtain(c,width){
    const {rect}=pen(c)
    if(!width)return
    for(const d of [-1,1]){
      c.save();c.translate(d===1?0:W,0);c.scale(d,1)
      rect(0,0,width,H,ink)
      for(let v=0;v<H;v+=36){
        rect(0,v+2,width,29,'#46223a');rect(0,v+2,width,2,'#794052')
        rect(0,v+28,width,3,'#31172b')
        for(let u=width-18;u>0;u-=66)rect(u,v+6,2,2,'#b26a58')
      }
      rect(width-7,0,7,H,'#24101e');rect(width-5,0,3,H,lamp)
      c.restore()
    }
  }

  return {sideDoor,post,recess,liftLeaves,landing,shaft,curtain}
})()
