// Static environment plates. Paint in viewport coordinates with 32 px bleed.
// Repeat the silhouettes across the seam before scrolling either copy.
const Distance=(()=>{
  const {sheet,pen,polygon,glow,dice,tint}=Paint
  const W=LINE.width
  function tile(c,draw){
    for(const dx of [-W,0,W]){
      c.save();c.translate(dx,0);draw();c.restore()
    }
  }
  function sky(c,r){
    const {rect,line,disc}=pen(c),rand=dice(r.seed)
    const night=r.landmark==='dish', smog=r.landmark==='stacks'
    const [a,b,,e]=r.sky
    for(let y=-32;y<392;y+=2){
      const s=Math.max(0,Math.min(2.99,(y+12)/74))
      const i=Math.floor(s)
      rect(0,y,W,2,tint(r.sky[i],r.sky[i+1],Math.floor(s%1*24)/24))
    }
    if(night)for(let i=0;i<370;i++){
      const x=rand(W),y=rand(176)
      rect(x,y,1,1,i%5?'#ffc6ab89':'#ffecbf')
      if(i%29===0){rect(x-1,y,3,1,'#ffe4b591');rect(x,y-1,1,3,'#ffe4b591')}
    }
    const x=night?150:470,y=night?80:smog?107:119,size=night?35:smog?46:34
    glow(c,x,y,138,e,.75)
    disc(x,y,size,e);disc(x,y,size-2,night?'#fff2cf':'#fff3ae')
    if(night){
      for(const [dx,dy,n] of [[-12,12,8],[-19,-6,3],[15,-13,7],[-2,22,3],[9,-19,3]]){
        disc(x+dx,y+dy,n,'#fbd6b5');disc(x+dx+1,y+dy+1,n-1,'#ffe5bc')
      }
    }
    // A bank of stepped cloud lobes. Leave the horizon open for roof shapes.
    tile(c,()=>{
      const rand=dice(r.seed+20)
      for(let i=0;i<15;i++){
        const px=rand(W),py=i<8?rand(39):62+rand(78)
        const col=i<8?a:b
        c.globalAlpha=(i<8?.25:.12)*(night?.5:1)
        for(let j=0;j<8;j++){
          const u=px+rand(130),v=py+rand(9),h=3+rand(14)
          for(let k=0;k<h;k+=2){
            const w=Math.floor(1.8*Math.sqrt(h*h-k*k))
            rect(u-w,v-k,w*2,2,col)
          }
          rect(u-j*8,v,38+rand(53),1,col)
        }
        c.globalAlpha=1
        for(let j=0;j<6;j++)rect(px+rand(120),py+rand(14),4+rand(68),1,j%3?'#ffcc961c':'#ffedb933')
      }
    })
    // Distant hills. The last sample equals the first by construction.
    for(let j=0;j<3;j++){
      const rand=dice(r.seed+12*j)
      const heights=Array.from({length:20},(_,i)=>167+30*j+
        18*Math.sin((i+j)*Math.PI/5)+rand(22)-(night?35:0))
      for(let x=0;x<W;x+=2){
        const i=x>>5
        const h=heights[i]+(heights[(i+1)%20]-heights[i])*(x%32)/32+rand(j+2)
        rect(x,h,2,300,tint(r.haze[0],r.haze[1],j*.33))
        if(!smog&&rand(6)===0)rect(x,h+10+rand(15),2,1,'#ffd18e8f')
      }
    }
    // A second, paler city with a few antennas or cypress spires.
    for(let i=0;i<94;i++){
      const x=rand(W),y=rand(47)+145,w=rand(18)+6
      if(night){
        polygon(c,[[x,y-28],[x-6,y+43],[x+6,y+43]],r.haze[1])
      }else{
        rect(x,y,w,134,r.haze[1]);rect(x+1,y+1,2,90,'#ffae773b')
        if(i%3===0)rect(x+2,y-12,1,14,r.haze[1])
      }
    }
    for(let i=0;i<15;i++)rect(0,154+i*6,W,6,'#ffb67b'+(12+i*3).toString(16).padStart(2,'0'))
  }

  function city(c,r){
    const {rect,line,disc}=pen(c),[,fog,roof,deep]=r.haze
    const night=r.landmark==='dish',hot=r.landmark==='stacks'
    tile(c,()=>{
      const rand=dice(r.seed+8)
      for(let x=0;x<W;){
        const w=22+rand(46),y=175+rand(57)-(hot?24:0)
        const shade=tint(fog,roof,.35+rand(6)*.1)
        if(hot){
          for(let i=0;i<(x%3===0?2:1);i++){
            const dx=x+rand(w),h=25+rand(60)
            rect(dx,y-h,6,h+2,fog);rect(dx+4,y-h,2,h,roof)
            for(let k=0;k<3;k++)rect(dx-1,y-h+k*8,8,3,roof)
            rect(dx+1,y-h-2,3,2,'#ffd772')
          }
        }else if(night){
          const cx=x+(w>>1)
          disc(cx,y,Math.floor(w*.42),shade)
          rect(cx-1,y-w*.45,3,w*.45,roof)
          rect(cx,y-w*.53,1,4,'#ffc075')
        }else{
          rect(x+4,y-8,w-11,10,shade);rect(x+9,y-13,6,6,shade)
          if(rand(2))rect(x+6,y-24,1,22,roof)
        }
        rect(x,y,w,200,shade);rect(x,y,Math.floor(w*.31),200,'#ffb37d24')
        rect(x-2,y,w+4,3,roof);rect(x-2,y,w+4,1,'#ffcb884f')
        for(let v=y+6;v<302;v+=10){
          rect(x,v,w,1,'#410e3626')
          for(let u=x+4;u<x+w-3;u+=7){
            const lit=rand(11)===0
            rect(u,v+2,3,4,lit?'#ffd491a1':'#44163447')
            if(lit)rect(u,v+2,3,1,'#ffebad')
          }
        }
        x+=w+rand(8)
      }
      if(hot){
        // Gantry crane. Empty air between truss members is part of the shape.
        for(let i=0;i<2;i++){
          const x=i?559:84,y=i?61:93
          c.save();c.translate(x,y);c.scale(i?-1:1,1)
          rect(-43,0,176,3,roof);rect(-36,10,164,2,roof)
          for(let k=-34;k<124;k+=12){
            line(k,1,k+6,10,roof);line(k+6,10,k+12,1,roof)
          }
          for(const dx of [-8,6])rect(dx,-23,3,185,roof)
          for(let j=14;j<173;j+=14)line(-7,j,7,j+12,roof,2)
          line(-41,0,0,-28,roof);line(0,-28,120,0,roof)
          rect(-14,-3,31,17,roof);rect(7,0,8,7,fog)
          rect(96,10,2,48,roof);disc(97,59,5,roof);disc(97,59,3,fog)
          c.restore()
        }
      }else if(!night){
        for(const x of [96,542]){
          const y=x===96?122:107
          for(const k of [0,25])rect(x+k,y+21,3,64,roof)
          line(x,y+24,x+26,y+54,roof,2);line(x,y+54,x+26,y+24,roof,2)
          rect(x-4,y,36,27,roof);rect(x-1,y,14,27,fog)
          for(let k=0;k<3;k++)rect(x-5,y+1+11*k,38,2,roof)
          polygon(c,[[x-8,y],[x+14,y-11],[x+35,y]],roof)
          rect(x+14,y-17,1,8,roof)
        }
      }else{
        for(const x of [58,516]){
          const y=x===58?184:155
          disc(x,y,42,roof);disc(x,y,40,fog);disc(x+5,y+2,36,roof)
          rect(x-6,y-41,10,42,deep);rect(x+5,y-40,2,42,'#efac81')
          rect(x-44,y-1,88,63,roof)
          rect(x-45,y,90,3,deep);rect(x-44,y+7,88,2,fog)
          for(let i=-36;i<=36;i+=9)rect(x+i,y+13,3,8,'#ffb06994')
        }
      }
    })
    for(let j=0;j<25;j++)rect(0,179+j*5,W,5,'#ff9972'+(13+j*2).toString(16).padStart(2,'0'))
  }

  function cable(c,x,y,x2,y2,sag,col,bulbs=false){
    const {rect}=pen(c)
    for(let i=x;i<x2;i++){
      const p=(i-x)/(x2-x),v=y+(y2-y)*p+4*sag*p*(1-p)
      rect(i,v,1,1,col)
      if(bulbs&&i%19===0){
        rect(i-1,v,3,4,col);rect(i-1,v+3,3,3,'#ffcc74');rect(i,v+3,1,2,'#fff7bc')
        glow(c,i,v+4,12,'#ff924e',.75)
      }
    }
  }
  function palm(c,x,y,scale,col,rim,seed){
    const {rect,line}=pen(c),rand=dice(seed)
    for(let j=0;j<215;j++){
      const dx=x+Math.round(Math.sin(j/70)*11)
      rect(dx-2,y+j,5+Math.floor(j/26),1,col)
      rect(dx-2,y+j,1+(j%9===1?2:0),1,rim)
    }
    for(let i=0;i<14;i++){
      const dir=i%2?-1:1,len=(28+rand(46))*scale
      const slope=(i/14-.7)*1.55
      for(let k=0;k<=len;k++){
        const u=k/len,a=x+k*dir,b=y+(slope*u+u*u*.71)*len
        const h=(2+Math.sin(u*Math.PI)*10)*scale
        line(a,b,a+dir*3,b+h*(rand(5)?1:.5),col)
        if(k%5!==1)rect(a,b,1,1,rim)
      }
    }
  }
  function near(c,r){
    const {rect,line,disc}=pen(c),[,,rim,col]=r.haze
    tile(c,()=>{
      if(r.landmark==='rotor'){
        palm(c,40,79,1.14,col,rim,31);palm(c,589,161,.87,col,rim,83)
        for(const [x,y,x2,y2] of [[47,147,227,185],[227,185,602,133],[602,133,687,147]]){
          rect(x,y-9,5,191,col);rect(x-9,y,23,3,col)
          cable(c,x,y,x2,y2,22,col);cable(c,x,y+5,x2,y2+5,27,col)
          cable(c,x,y+16,x2,y2+16,42,col,true)
        }
        // Viaduct with masonry arches, cast rim, rail ties and weep holes.
        for(let x=0;x<W;x+=128){
          rect(x,248,128,144,col)
          c.save();c.globalCompositeOperation='destination-out'
          disc(x+64,313,51,col);rect(x+13,313,103,80,col)
          c.restore()
          for(let u=0;u<128;u+=8)rect(x+u,248,1,10,rim)
          rect(x,244,128,3,col);rect(x,248,128,1,rim)
          rect(x,254,128,2,rim)
          for(let j=0;j<4;j++)rect(x-8,279+j*7,16,1,rim)
        }
      }else if(r.landmark==='stacks'){
        for(let x=0;x<W;x+=160){
          rect(x+13,210,8,150,col);rect(x+122,210,8,150,col)
          for(let j=0;j<12;j++)rect(x+14,226+j*8,36,2,col)
          rect(x+47,207,3,140,col)
          for(let j=0;j<4;j++){
            const y=211+j*11
            rect(x,y,160,9,col);rect(x,y+2,160,2,rim)
            for(let k=9;k<160;k+=58)rect(x+k,y-1,5,11,col)
          }
          for(let k=0;k<160;k+=16)rect(x+k,193,2,18,col)
          rect(x,193,160,2,col);rect(x,199,160,1,col)
          cable(c,x+14,256,x+174,256,29,col)
        }
      }else{
        const rand=dice(47)
        for(let i=0;i<44;i++){
          const x=rand(W),y=183+rand(115),h=62+rand(106)
          rect(x-2,y,4,h+50,col)
          for(let j=0;j<10;j++){
            const w=3+j*1.9,v=y+j*10
            polygon(c,[[x-w,v+24],[x,v-6],[x+w,v+24],[x,v+17]],col)
            line(x,v,x-w,v+23,rim)
          }
        }
        for(let x=0;x<W;x+=80){
          rect(x,268,80,8,col);rect(x,270,80,1,rim)
          rect(x,256,80,2,col);rect(x,255,3,102,col)
          line(x,313,x+38,274,col,3);line(x+79,313,x+41,274,col,3)
        }
      }
    })
  }
  function plate(r,j){
    return sheet(W,LINE.height+64,c=>{
      c.translate(0,32)
      ;[sky,city,near][j](c,r)
    })
  }
  return {plate,cable,palm}
})()
