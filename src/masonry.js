// One repeatable material plus a second pass that knows the full span.
const Masonry=(()=>{
  const {ink,cream,sheet,pen,frame,dice,glow,polygon}=Paint
  function atlas(r){
    const [black,shade,body,edge,light]=r.metal
    return sheet(96,96,c=>{
      const {rect,line,disc}=pen(c)
      function stud(x,y){
        disc(x,y,2,black);rect(x-1,y-1,3,3,body)
        rect(x-1,y-1,2,1,light);rect(x,y+1,2,1,shade)
      }
      rect(0,0,96,96,black)
      for(let i=0;i<3;i++){
        const x=i*32
        // Top course, including the bright edge at the exact walk row.
        rect(x,0,32,23,shade)
        rect(x,0,32,1,cream);rect(x,1,32,2,edge)
        rect(x+2,1,21,1,light);rect(x+29,1,2,2,black)
        rect(x,3,32,2,black);rect(x,5,32,1,body)
        rect(x,19,32,4,black);rect(x,20,32,1,edge)
        rect(x,23,32,1,body)
        rect(x+1,6,30,12,black)
        frame(c,x+1,6,30,13,black,body)
        if(r.landmark==='rotor'){
          // Channel-set terracotta, alternating copper keystones and flutes.
          rect(x+3,7,26,9,body);rect(x+4,7,24,1,edge)
          for(let j=0;j<6;j++)rect(x+5+j*4,9,2,6,shade)
          polygon(c,[[x+9,6],[x+22,6],[x+18,16],[x+13,16]],shade)
          polygon(c,[[x+11,6],[x+20,6],[x+17,14],[x+14,14]],edge)
          rect(x+11,6,10,1,light);rect(x+15,8,2,5,light)
        }else if(r.landmark==='stacks'){
          for(let j=0;j<4;j++){
            line(x+j*6+3,14,x+8+j*6,8,body,2)
            line(x+j*6+3,13,x+8+j*6,7,edge)
          }
          rect(x+3,16,25,1,shade)
        }else{
          for(const k of [4,19]){
            rect(x+k,9,9,5,body);rect(x+k,9,9,1,light)
            rect(x+k,11,9,2,edge);rect(x+k+2,10,2,3,light)
          }
          rect(x+15,7,2,9,body)
        }
        for(let j=0;j<2;j++){
          const y=24+j*32
          if(r.landmark==='rotor'){
            for(let row=0;row<4;row++)for(let k=-1;k<2;k++){
              const u=x+k*16+(row%2)*8,v=y+row*8
              rect(u,v,16,8,black);rect(u,v,15,7,shade)
              rect(u,v,14,1,body);rect(u+2,v+1,4,1,'#743243')
              rect(u+10,v+5,4,1,'#3c1b32');rect(u+1,v+2,1,3,body)
            }
          }else if(r.landmark==='stacks'){
            rect(x+1,y+1,30,30,shade)
            frame(c,x+1,y+1,30,30,body,black)
            rect(x+6,y+6,20,20,black)
            for(let k=0;k<5;k++){
              rect(x+7,y+7+k*4,18,2,shade)
              rect(x+8,y+7+k*4,16,1,k===0?edge:body)
            }
            stud(x+4,y+4);stud(x+27,y+27)
          }else{
            rect(x+1,y+1,30,30,shade)
            for(const d of [-1,1]){
              line(x+16,y+2,x+16+14*d,y+16,body)
              line(x+16+14*d,y+16,x+16,y+30,black)
              line(x+16,y+7,x+16+9*d,y+16,black,2)
              line(x+16+9*d,y+16,x+16,y+25,body)
            }
            disc(x+16,y+16,3,black);rect(x+15,y+14,2,3,body)
          }
        }
      }
      for(const left of [0,73]){
        rect(left,23,23,64,black)
        for(const x of [left+1,left+17]){
          rect(x,23,5,63,body);rect(x+1,24,1,60,edge)
          rect(x+3,23,2,64,shade)
        }
        for(let y=25;y<83;y+=16){
          rect(left+7,y,9,14,shade);rect(left+8,y+1,7,3,body)
          stud(left+11,y+6)
        }
      }
      rect(0,80,96,16,black);rect(0,80,96,1,body)
      rect(0,82,96,5,shade);rect(0,83,96,1,edge)
      for(let i=0;i<6;i++){
        rect(i*16,87,15,6,shade);rect(i*16,87,15,1,body)
        rect(i*16+4,89,7,2,black)
      }
      return c
    })
  }

  // No extra collision. Keep fixtures inside the wall and plants behind it.
  function inlay(c,r,a,y,w,h,t){
    const [black,shade,body,edge,light]=r.metal
    const {rect,line,disc}=pen(c),rand=dice(r.seed+a)
    for(let x=a+9;x<a+w-8;x+=32){
      rect(x-3,y+3,6,1,body)
      if(rand(4)===0)rect(x-3,y+3,6,1,light)
      if(h<55||x<a+24||x>a+w-24)continue
      for(let i=0;i<4;i++)rect(x+rand(10),y+24,1+rand(3),5+rand(19),'#180e203d')
    }
    if(h<70||w<84)return
    const cx=a+Math.floor(w/2),cy=y+Math.min(55,Math.round((h+8)/2))
    if(r.landmark==='rotor'){
      for(const d of [-1,1]){
        const left=d<0?a+13:cx
        rect(left,cy-4,cx-a-13,9,black)
        rect(left,cy-2,cx-a-13,1,edge);rect(left,cy+1,cx-a-13,1,body)
      }
      for(const [radius,col] of [[22,black],[20,edge],[19,body],[16,black],[15,shade]])disc(cx,cy,radius,col)
      // Cast citrus slice with leaf and pith.
      disc(cx,cy+2,10,edge);disc(cx,cy+2,9,body)
      for(let k=0;k<8;k++)line(cx,cy+2,cx+Math.sin(k*.785)*9,cy+2+Math.cos(k*.785)*9,light)
      line(cx-8,cy-11,cx-2,cy-9,edge,2)
    }else if(r.landmark==='stacks'){
      for(const dy of [-9,8]){
        rect(a+9,cy+dy-2,w-18,14,black)
        rect(a+9,cy+dy,w-18,9,body)
        rect(a+9,cy+dy+1,w-18,2,edge)
        rect(a+9,cy+dy+7,w-18,2,shade)
        for(let x=a+17;x<a+w-16;x+=52){
          rect(x-2,cy+dy-1,6,12,black);rect(x,cy+dy,3,10,body)
          rect(x,cy+dy+1,3,2,light)
        }
      }
      rect(cx-17,cy-20,34,43,black);frame(c,cx-16,cy-19,32,40,edge,shade)
      for(let i=-2;i<=2;i++){
        rect(cx-11,cy+i*7-2,22,4,'#bc3728')
        rect(cx-10,cy+i*7,20,2,Math.sin(t*6+i*.56)>0?light:edge)
      }
      glow(c,cx,cy,40,'#ff6522',.6+.12*Math.sin(t*6))
    }else if(h<110){
      // The shorter piers chart different constellations on smoked glass.
      const x=a+26, length=w-52
      rect(x-2,cy-20,length+4,40,black)
      frame(c,x,cy-18,length,36,edge,body)
      frame(c,x+2,cy-16,length-4,32,shade,shade)
      let last
      for(let u=x+9;u<x+length-5;u+=14){
        const v=cy+rand(19)-9
        if(last)line(...last,u,v,body)
        last=[u,v]
        rect(u-2,v,5,1,light);rect(u,v-2,1,5,light);rect(u,v,1,1,cream)
        glow(c,u,v,10,'#ff8783',.55)
      }
    }else{
      for(const [radius,col] of [[25,black],[23,edge],[22,shade],[19,body],[18,black]])disc(cx,cy,radius,col)
      disc(cx-1,cy,12,light);disc(cx+4,cy-4,11,black)
      rect(cx+5,cy-7,1,11,cream);rect(cx+2,cy-2,7,1,cream)
      glow(c,cx,cy,32,'#ff899b',.36+.13*Math.sin(t*3))
    }
  }
  return {atlas,inlay}
})()
