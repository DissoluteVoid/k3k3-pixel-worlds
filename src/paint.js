// Original pixel art for Last Light Line. All art is drawn at 1x.
// Bake each plate once. The preview, game and downloadable PNGs share pixels.
const Paint = (() => {
  const {width:W,height:H} = LINE
  const ink='#1c1023', lamp='#ffdc78', cream='#fff1bb'
  function sheet(w,h,draw) {
    const s = document.createElement('canvas')
    s.width=w; s.height=h
    const c=s.getContext('2d')
    c.imageSmoothingEnabled=false
    draw(c)
    return s
  }
  function pen(c) {
    function rect(x,y,w,h,col) {
      c.fillStyle=col
      c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
    }
    function line(ax,ay,bx,by,color,size=1) {
      const count=Math.max(1,Math.ceil(Math.max(Math.abs(ax-bx),Math.abs(ay-by))))
      for (let i=0;i<=count;i++)
        rect(ax+(bx-ax)*i/count, ay+(by-ay)*i/count,size,size,color)
    }
    function disc(x,y,r,color) {
      for (let k=-r;k<=r;k++){
        const radius=Math.floor(Math.sqrt(r*r-k*k))
        rect(x-radius,y+k,1+radius*2,1,color)
      }
    }
    return {rect,line,disc}
  }
  function dice(seed) {
    let n=seed
    return span => {
      n=(Math.imul(n,1664525)+1013904223)>>>0
      return Math.floor(n/4294967296*span)
    }
  }
  function tint(a,b,p) {
    const channels=[1,3,5].map(i => {
      const from=parseInt(a.slice(i,i+2),16),to=parseInt(b.slice(i,i+2),16)
      return Math.round(from+(to-from)*p)
    })
    return 'rgb('+channels.join(',')+')'
  }
  function atlas(r) {
    // Corners never repeat. Keep every center strip periodic at 32 pixels.
    return sheet(96,96,c=>{
      const {rect,line}=pen(c)
      const [black,deep,body,rim,light]=r.metal
      rect(0,0,96,96,black)
      for(let j=0;j<3;j++) for(let i=0;i<3;i++){
        const x=i*32,y=j*32
        rect(x,y,31,31,deep)
        rect(x+1,y,29,1,body)
        rect(x+2,y+2,27,26,black)
        rect(x+3,y+3,25,24,deep)
        rect(x+3,y+3,25,2,body)
        for(let v=6;v<26;v+=4)rect(x+4,y+v,23,1,black)
        for(let k=0;k<2;k++){
          line(x+3,y+6+k,x+25,y+27+k,black,3)
          line(x+3,y+4+k,x+26,y+26+k,k?deep:body,2)
        }
      }
      for(const x of [0,79]){
        rect(x,0,17,96,black);rect(x+2,0,13,96,body)
        rect(x+3,0,2,96,rim);rect(x+7,0,6,96,deep)
        for(let y=0;y<96;y+=16){
          rect(x+1,y+2,15,7,black);rect(x+1,y+2,15,5,body)
          rect(x+2,y+2,13,1,rim);rect(x+6,y+3,4,3,deep);rect(x+6,y+3,2,1,light)
        }
      }
      rect(0,80,96,16,black);rect(1,82,94,11,deep);rect(2,83,92,2,body)
      for(let x=0;x<96;x+=16)rect(x+5,88,7,2,black)
      rect(0,0,96,24,black);rect(1,1,94,5,rim);rect(0,0,96,2,light)
      rect(1,7,94,14,deep);rect(1,7,94,1,body);rect(0,21,96,1,rim)
      for (let x=0;x<96;x+=32){
        rect(x+1,2,2,4,body);rect(x+5,3,14,1,light)
        rect(x+1,9,30,10,black);rect(x+2,10,28,8,body)
        rect(x+3,11,26,6,deep)
        for(const k of [4,26]){rect(x+k,12,2,3,black);rect(x+k,12,2,1,light)}
        for(let i=0;i<3;i++)line(x+9+i*5,15,x+12+i*5,12,rim)
      }
    })
  }
  function plate(r,j) {
    const rand=dice(r.seed*101+j),night=r.landmark==='dish'
    const [a,b,d,e]=r.haze
    // Bleed above and below the live crop for the height of the climb.
    const bleed=32
    return sheet(W,H+2*bleed,c=>{
      c.translate(0,bleed)
      const {rect,line,disc}=pen(c)
      const repeat=(x,draw)=>{for(const offset of [-W,0,W])draw(x+offset)}
      if(j===0){
        for(let y=-32;y<392;y+=5){
          const t=Rail.clamp((y+22)/85,0,2.999)
          const part=Math.floor(t)
          rect(0,y,W,5,tint(r.sky[part],r.sky[part+1],t-part))
        }
        for(let i=0;i<(night?128:30);i++){
          const x=rand(W),y=rand(142)
          rect(x,y,1,1,'#ffdaa4a0')
          if(i%12===0){rect(x-1,y,3,1,cream);rect(x,y-2,1,5,cream)}
        }
        const orb=night?146:474
        for(const radius of [63,52,43])disc(orb,111,radius,'#ffdc7720')
        disc(orb,111,36,night?'#ffdfb6':'#ffec9b')
        if(night){disc(orb+12,101,29,r.sky[1]);disc(orb-17,128,4,'#fcbe86')}
        for(let i=0;i<17;i++){
          const x=rand(W),y=40+rand(101),size=10+rand(52)
          repeat(x,u=>{
            rect(u-size,y,2*size,2,'#ffd69546')
            rect(u-size*.55,y-3,size,3,'#ffd69536')
            rect(u+size*.15,y+5,size,1,'#fff0a04d')
          })
        }
        for(let l=0;l<2;l++){
          for(let x=0;x<W;x+=2){
            const f=x/W*2*Math.PI
            const y=Math.round(163+26*l+Math.sin(f*3+l)*15+Math.cos(f*8)*8+Math.sin(f*13)*3+rand(3))
            rect(x,y,2,392-y,l?b:a)
          }
        }
      } else if (j===1) {
        // Low-contrast skyline. The open sky is reserved for the landmark.
        for(let i=0;i<38;i++){
          const x=rand(W),y=163+rand(60),w=12+rand(31),roof=rand(4)
          repeat(x,u=>{
            rect(u,y,w,392-y,d)
            rect(u+1,y+2,w-3,3,b)
            rect(u-1,y-2,w+2,2,d)
            if(roof===0){rect(u+3,y-13,6,11,d);rect(u+1,y-14,10,2,d)}
            if(roof===1){rect(u+w-5,y-24,1,22,d);rect(u+w-9,y-20,10,1,d)}
            for(let k=3;k<w-4;k+=7)for(let t=9;t<45;t+=11){
              const lit=((x+k*7+t*11)%17)<3
              rect(u+k,y+t,3,5,lit?'#ffd179':b)
            }
          })
        }
        rect(0,230,W,162,d)
        for(let y=229;y<281;y+=4)rect(0,y,W,2,'#ff93631c')
      } else {
        // A repeatable railway trestle, then wires that close at both seams.
        for(let x=0;x<W;x+=80){
          rect(x,242,80,7,e);rect(x,243,80,1,d)
          rect(x,232,80,2,e)
          for(let k=0;k<8;k++)rect(x+10*k,234,2,8,e)
          for(let k=0;k<2;k++){
            rect(x+4+64*k,248,8,144,e)
            line(x+8,250+52*k,x+70,301+52*k,e,4)
            line(x+70,250+52*k,x+8,301+52*k,e,4)
          }
        }
        for(let x=0;x<W;x+=160){
          rect(x+17,153,5,161,e);rect(x+6,159,28,4,e)
          for(let j=0;j<3;j++)rect(x+8+9*j,155,3,6,e)
          for(let u=0;u<160;u++){
            const dip=Math.round(16*Math.sin(u*Math.PI/160))
            rect((x+u+20)%W,159+dip,1,1,e)
            rect((x+u+20)%W,164+Math.round(dip*.61),1,1,e)
          }
        }
        for(let i=0;i<170;i++){
          const x=rand(W),y=268+rand(42),w=6+rand(17)
          repeat(x,u=>rect(u,y,w,392-y,e))
        }
      }
    })
  }
  function landmark(c,r,camera,t) {
    const {rect,line,disc}=pen(c)
    const [,edge,base,shade]=r.haze
    const x=Math.round(323-camera.x*.28),y=120
    c.save(); c.translate(x,Math.round(y-camera.y*.06))
    for(const side of [-1,1])line(side*8,5,side*24,133,base,5)
    for(let i=0;i<4;i++){
      const scale=10+i*3
      line(-scale,18+24*i,scale+3,42+24*i,base,3)
      line(scale,18+24*i,-scale-3,42+24*i,base,3)
    }
    rect(-23,12,50,5,base);rect(-22,12,48,1,lamp)
    if(r.landmark==='rotor'){
      rect(-5,-15,10,32,shade)
      for(let k=0;k<8;k++){
        const a=t*.39+k*Math.PI/4
        const u=Math.cos(a),v=Math.sin(a)
        line(0,0,u*47,v*47,shade,2)
        for(let i=20;i<47;i++){
          const w=i*.16
          line(i*u,i*v,i*u-v*w,i*v+u*w,base)
        }
        line(u*43,v*43,u*43-v*6,v*43+u*6,edge,2)
        line(u*39,v*39,39*Math.cos(a+.785),39*Math.sin(a+.785),shade)
      }
      disc(0,0,7,shade);disc(0,0,4,lamp)
    } else if(r.landmark==='stacks'){
      for(let i=-1;i<=1;i++){
        const u=i*38,v=-62+26*Math.abs(i)
        rect(u-9,v,18,141-v,base);rect(u-8,v,3,133-v,edge)
        rect(u-12,v,24,6,shade);rect(u-10,v+8,20,4,lamp)
        for(let k=0;k<7;k++){
          const z=(t*14+10*k)%70
          disc(u+Math.round(z*.55),v-7-Math.round(z),6+Math.floor(z/8),'#59203942')
        }
      }
      rect(-59,30,116,6,shade)
      for(let u=-59;u<56;u+=9)rect(u,21,2,10,shade)
      rect(-59,20,115,2,shade)
    }else{
      for(let k=-49;k<=49;k++){
        const v=Math.round(4-k*k/100-k*.49)
        rect(k,v,1,Math.max(1,Math.round((50-Math.abs(k))*.24)),shade)
        rect(k,v-2,1,2,edge)
      }
      line(-46,4,-26,-51,base,2);line(48,-44,-26,-51,base,2)
      disc(-26,-51,4,lamp);rect(-4,4,9,9,shade)
    }
    c.restore()
  }
  return {sheet, pen, atlas, plate, landmark, ink, lamp, cream}
})()
