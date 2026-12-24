// The same piece of ironwork crosses both rooms. Paint it in lower-room
// coordinates, clipping each visible portion to its own part of the world.
const ShaftArt=(()=>{
  const {west,east,landing,top,bottom,floor,offsetX,offsetY,upper,lower}=Chute
  const {width:W,height:H}=LINE
  const {pen,frame,ink,lamp,cream,glow,sheet}=Paint
  const buffers=[]

  function arrow(c,x,y,d,col){
    const {line}=pen(c)
    for(const s of [-1,1])line(x-1,y+4*d,x+7*s-1,y-2*d,col,2)
  }
  function iron(c,t,guides){
    const {rect,line}=pen(c)
    rect(west,top,east-west,bottom-top,'#1c1024')
    for(let v=top+9;v<bottom-16;v+=44){
      rect(west+4,v,east-west-8,36,'#2e162a')
      frame(c,west+7,v+1,east-west-14,34,'#442034','#150e1d')
      rect(west+4,v+37,east-west-8,4,'#532337')
      for(let x=west+16;x<east;x+=20)rect(x,v+38,2,1,'#aa5343')
      for(let i=0;i<5;i++)rect(landing-14+i*6,v+10,3,15,'#1d1022')
    }
    for(const side of [-1,1]){
      const edge=side<0?west:east
      c.save();c.translate(edge,0);c.scale(-side,1)
      rect(-16,top,16,bottom-top,ink)
      rect(-14,top,10,bottom-top,'#702b39')
      rect(-11,top,4,bottom-top,'#a5463d')
      rect(0,top,1,bottom-top,'#e58147')
      rect(4,top+7,2,bottom-top-12,'#552236')
      for(let v=top+3;v<bottom-12;v+=28){
        rect(-16,v,15,8,ink);rect(-15,v+1,14,5,'#a54b3e')
        rect(-13,v+1,10,1,'#ffbd66');rect(-9,v+3,2,2,ink)
        rect(-3,v+8,3,13,lamp);rect(-2,v+8,2,6,cream)
      }
      rect(-16,bottom-8,16,8,ink);rect(-15,bottom-6,14,3,lamp)
      for(let i=0;i<3;i++)line(-13+i*4,top+21,-9+i*4,top+16,'#f78e53')
      c.restore()
    }
    // Two downward chevrons on the open rim. The lower socket points up.
    for(let j=0;j<2;j++){
      arrow(c,landing,top+12+j*9+Math.round(2*Math.sin(t*4)),1,j?lamp:cream)
      arrow(c,landing,bottom-13-j*9,-1,j?lamp:cream)
    }
    for(let j=0;j<3;j++){
      const u=landing+(j%2?1:-1)*24,v=top+73+j*78
      arrow(c,u,v,-1,'#a44d44')
      glow(c,u,v,15,'#e06d38',.42)
    }
    if(guides){
      rect(west,top,1,bottom-top,'#caff85');rect(east-1,top,1,bottom-top,'#caff85')
      for(let x=west;x<east;x+=6)rect(x,top,3,1,lamp)
    }
  }
  function room(c,r,t,guides){
    if(r!==upper&&r!==lower)return
    c.save()
    if(r===upper)c.translate(offsetX,offsetY)
    iron(c,t,guides)
    if(r===lower){
      const {rect,line}=pen(c)
      rect(Chute.low,floor,Chute.high-Chute.low+1,7,ink)
      for(let x=Chute.low;x<Chute.high-4;x+=8)line(x,floor+4,x+4,floor,lamp,2)
      glow(c,landing,floor-1,27,'#ff9629',.36)
      if(guides)rect(Chute.low,floor-1,Chute.high-Chute.low+1,2,'#caff85')
    }
    c.restore()
  }

  // The 60 px between viewports is a real section of the shaft. The lift
  // landing helper also fills lateral strips from the unequal camera pans.
  function bridge(c,t,guides,solid){
    const {rect,line}=pen(c)
    const v=H-offsetY
    rect(-W,v,W*3,-v,'#291126')
    if(!solid)return
    for(let j=0;j<3;j++){
      const y=v+j*19
      for(let x=-W+j%2*26;x<W*2;x+=52){
        rect(x,y,51,18,'#462039')
        rect(x,y,50,1,'#6a3043')
        rect(x+4,y+3,4,1,'#7e3942')
      }
    }
    for(const y of [v+4,-14]){
      rect(-W,y,W*3,11,ink);rect(-W,y+1,W*3,7,'#8f3c3e')
      rect(-W,y+2,W*3,2,'#c26245')
      for(let x=-W;x<2*W;x+=48){
        rect(x,y-1,7,13,ink);rect(x+2,y,3,9,'#81343d')
        rect(x+2,y+1,3,2,lamp)
      }
    }
    for(const s of [-1,1]){
      const x=landing+s*96
      for(let k=0;k<4;k++)line(x+s*k*8,-17,x+s*(k*8+18),v+16,'#1e1024',4)
      rect(x-9,v+17,18,8,ink);rect(x-6,v+19,12,3,lamp)
      glow(c,x,v+22,27,'#ff873c',.72)
    }
    c.save();c.beginPath();c.rect(west-16,v,east-west+32,-v);c.clip()
    iron(c,t,guides)
    c.restore()
  }

  function stack(c,p,t,mail,scene,posts,flags){
    const view=Chute.view(p,Rail.camera)
    for(const [index,r,x,offset] of [[0,upper,Chute.mouth,view.above],[1,lower,landing,view.below]]){
      if(Math.abs(offset[1])>=H)continue
      const buffer=buffers[index]??=sheet(W,H,()=>{})
      const ctx=buffer.getContext('2d'),pt={r,cam:Rail.camera(r,x)}
      scene(ctx,pt,t,mail)
      posts(ctx,pt)
      Passage.landing(c,buffer,offset)
    }
    c.save();c.translate(-view.x,-view.y)
    bridge(c,t,flags.collision,flags.solid)
    c.restore()
    return view
  }
  function cue(c,p,x,y){
    const {rect,line}=pen(c)
    if(p.wall&&p.grip){
      const sx=x+Chute.body*p.wall
      rect(sx-1,y-40,3,39,cream);glow(c,sx,y-20,29,lamp,.78)
      for(let k=0;k<3;k++)line(sx,y-9-k*5,sx-6*p.wall,y-6-k*5,lamp)
    }
    if(p.kick&&p.vy< -330){
      const age=(490+p.vy)/160
      for(let i=0;i<5;i++)rect(x-p.kick*(10+i*3),y-15+i*4+age*8,2,2,i%2?cream:lamp)
    }
    if(p.climbing){
      rect(x-19,y-56,38,8,ink)
      for(let j=0;j<Chute.grips;j++)rect(x-16+j*9,y-54,6,4,j<p.grip?lamp:'#633044')
    }
  }
  return {room,stack,cue}
})()
