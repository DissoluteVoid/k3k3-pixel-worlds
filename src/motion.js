// Moving scenery is separate from the baked strips. Everything reads the
// same clock, so the door inspector can reproduce a frame without a particle log.
const Motion=(()=>{
  const {pen,glow,polygon,dice,ink,lamp,cream}=Paint
  function mill(c,t,dark,mid,rim){
    const {rect,line,disc}=pen(c)
    polygon(c,[[-13,-4],[13,-4],[26,158],[-26,158]],dark)
    polygon(c,[[0,1],[12,1],[23,158],[5,158]],mid)
    for(let i=0;i<12;i++)rect(-13-i,8+i*12,27+2*i,1,'#390f3040')
    for(let j=0;j<3;j++){
      const y=25+j*36
      rect(-6,y,11,16,dark);rect(-4,y+2,7,11,'#ffbe73')
      rect(-1,y,1,14,dark);rect(-5,y+6,9,1,dark)
      glow(c,0,y+6,20,'#ff934e',.5)
    }
    rect(-31,64,62,6,dark);rect(-30,53,60,2,dark)
    for(let i=-30;i<=30;i+=6)rect(i,54,1,10,dark)
    polygon(c,[[-22,7],[0,-19],[22,7]],dark)
    line(0,-19,22,7,rim,2);rect(-23,7,46,3,rim)
    // Project the wooden spars and cloth separately. No rotating bitmaps.
    for(let i=0;i<4;i++){
      const a=t*.52+i*Math.PI/2+.46,cs=Math.cos(a),sn=Math.sin(a)
      const uv=(u,v)=>[u*cs-v*sn,u*sn+v*cs]
      const beam=(u,v,b,d,col,w)=>line(...uv(u,v),...uv(b,d),col,w)
      polygon(c,[uv(21,0),uv(82,0),uv(82,16),uv(27,10)],dark)
      polygon(c,[uv(24,3),uv(80,3),uv(80,14),uv(29,9)],mid)
      beam(0,0,84,0,dark,3);beam(10,0,82,0,rim,1)
      for(let j=25;j<=82;j+=7)beam(j,-1,j,7+j/8,dark,1)
      beam(81,-1,81,16,rim,2)
    }
    disc(0,0,8,dark);disc(0,0,5,mid);disc(0,0,3,lamp)
  }
  function works(c,t,dark,mid,rim){
    const {rect,line,disc}=pen(c)
    for(const [x,y,w] of [[-52,13,15],[57,-7,21],[0,-37,24]]){
      for(let k=14;k>=0;k--){
        const life=(t*.31+k/15)%1,u=x+life*86+Math.sin(k*25)*6
        disc(u,y-126*life-7,5+Math.round(life*24),'#59203352')
      }
      polygon(c,[[x-w,y],[x+w,y],[x+w+9,208],[x-w-9,208]],dark)
      rect(x-w+4,y,6,203,mid);rect(x+w-4,y,7,203,mid)
      for(let j=0;j<5;j++){
        rect(x-w-4,y+j*29,2*w+8,6,dark)
        rect(x-w-4,y+j*29,2*w+8,2,rim)
      }
      for(let j=-1;j<=1;j++){
        rect(x+7*j-1,y+10,4,14,'#f7662d');rect(x+7*j,y+14,2,10,lamp)
      }
      rect(x-w,y-2,w*2,3,lamp)
      for(let k=0;k<18;k++){
        const age=(t*(.7+k%4*.12)+k*k*.173)%1
        rect(x-w+2*w*k/18+age*6,y-3-age*(9+k%5*2),1,3,age>.7?'#ff9739':'#ffc04b')
      }
      glow(c,x,y+3,60,'#ff681d',.75+.2*Math.cos(t*11))
    }
    rect(-97,87,197,11,dark);rect(-97,72,197,2,dark)
    for(let x=-96;x<104;x+=14)rect(x,72,2,16,dark)
    for(let j=0;j<12;j++)line(-60,100+j*6,55,100+j*6,mid)
  }
  function relay(c,t,dark,mid,rim){
    const {rect,line,disc}=pen(c),a=.53+.22*Math.sin(t*.73)
    const project=(x,y)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
    for(const d of [-1,1]){
      line(d*8,23,d*38,145,dark,6)
      for(let j=0;j<5;j++)line(d*(7+5*j),33+j*23,-d*(15+5*j),55+j*23,dark,2)
      line(...project(d*50,-16),...project(0,-56),mid,2)
    }
    for(let u=-76;u<=76;u++){
      const y=27-u*u/106
      line(...project(u,y),...project(u,-26),dark,2)
      line(...project(u,y-5),...project(u,y-4),mid,2)
      rect(...project(u,-27),2,2,rim)
    }
    for(let k=-3;k<=3;k++)line(...project(0,23),...project(k*19,-24),mid)
    line(...project(0,-55),...project(0,-65),dark,5)
    const [x,y]=project(0,-65)
    disc(x,y,4,dark);disc(x,y,2,lamp)
    glow(c,x,y,28,'#ff8c78',.58+.4*Math.sin(t*4))
    disc(0,26,14,dark);disc(0,26,10,mid);disc(0,26,7,dark)
    disc(0,26,4,'#ffb783')
    const fan=t%4.6
    if(fan<1.8){
      c.save()
      c.globalAlpha=(1-fan/1.8)*.76
      for(let j=0;j<3;j++){
        const radius=12+40*fan-j*11
        if(radius<8)continue
        for(let k=-radius*.6;k<=radius*.6;k++){
          const p=project(k,-65-Math.sqrt(radius*radius-k*k))
          rect(...p,2,1,'#ffb68e')
        }
      }
      c.restore()
    }
    rect(-46,112,94,8,dark);rect(-41,120,82,85,dark)
    for(let k=-4;k<=4;k++)rect(k*8-2,128,4,6,'#e58075')
  }
  function landmark(c,r,cam,t,flock=true){
    const {rect,line}=pen(c)
    const x=Math.round(341-cam.x*.28),y=Math.round(112-cam.y*.058)
    c.save();c.translate(x,y)
    const paint={rotor:mill,stacks:works,dish:relay}[r.landmark]
    paint(c,t,r.haze[2],r.haze[1],r.sky[2])
    c.restore()
    if(flock&&r.landmark==='rotor'){
      for(let i=0;i<7;i++){
        const u=Rail.wrap(556+i*16-18*t-cam.x*.19,690)-20,v=54+Math.sin(i)*11+Math.sin(i+t)*3
        for(const s of [-1,1])line(u,v,u+4*s,v-3*Math.sin(t*5+i),r.haze[2])
      }
    }
  }
  function train(c,cam,t){
    const {rect,line}=pen(c),y=222-Math.round(cam.y*.09)
    const nose=Math.round((t*67+170)%1120-cam.x*.48)
    for(let j=0;j<3;j++){
      const x=nose-j*83-80
      rect(x,y,81,21,'#4e243b');rect(x+1,y-2,76,3,'#722f43')
      rect(x+1,y+2,79,12,'#953849');rect(x,y+15,81,2,'#e57c64')
      for(let i=0;i<8;i++){
        rect(x+4+i*9,y+4,7,8,'#351c36');rect(x+5+i*9,y+5,5,5,'#ffc67d')
        rect(x+5+i*9,y+5,5,2,'#fff2b7')
      }
      rect(x+5,y+20,70,4,'#371932');rect(x+20,y-4,34,2,'#46223f')
      if(j===0){
        rect(x+79,y+12,3,3,cream);glow(c,x+80,y+13,25,lamp,.76)
        line(x+40,y-4,x+32,y-10,ink);line(x+32,y-10,x+43,y-15,ink)
      }
    }
  }
  // Narrow accents tied to the route. Low plants never hide a landing.
  function props(c,r,cam,t){
    const {rect,line,disc}=pen(c)
    for(const [a,b,y] of Rail.solids(r)){
      if(a>cam.x+640||b<cam.x||b-a<160)continue
      const rand=dice(r.seed+a)
      let x=b-(b===Rail.width(r)?114:53)
      if(Math.abs(r.stamp[0]-x)<52)x=a+52
      if(r.landmark==='stacks'){
        for(let k=0;k<3;k++){
          const u=x-k*12,h=18+rand(28)
          rect(u,y-h,9,h,r.haze[3]);rect(u+2,y-h,2,h,r.haze[2])
          rect(u-2,y-h,13,3,ink);rect(u-1,y-h,11,1,r.metal[3])
          for(let j=0;j<11;j++){
            const age=(t*.62+j/11+k*.3)%1
            disc(u+3+age*13+Math.sin(j)*3,y-h-age*40,2+Math.round(age*6),'#ffcc8a21')
          }
        }
      }else{
        for(const side of [a+(a===0&&r.left?98:64),b-(b===Rail.width(r)&&r.right?100:29)]){
          for(let j=0;j<18;j++){
            const u=side+rand(48)-24, v=y-rand(25)-3
            const sway=Math.round(Math.sin(t*2+j)*1.5)
            const leaf=r.landmark==='rotor'?['#302337','#484230','#90813b','#d9b256']:['#2b1434','#552041','#9f435d','#f59877']
            const tip=u+sway+(u-side)*.44
            line(u,y,tip,v,leaf[0],2)
            for(const d of [-1,1]){
              const dx=d*(6+rand(5)),dy=4+rand(7)
              const base=tip-dx*.24
              polygon(c,[[base,v+5],[base+dx*.3,v+1],[base+dx,v+3-dy],[base+dx*.84,v+5],[base,v+9]],leaf[0])
              polygon(c,[[base,v+5],[base+dx,v+4-dy],[base+dx*.73,v+4],[base,v+7]],leaf[1])
              line(base,v+4,base+dx,v+3-dy,j%4===1?leaf[3]:leaf[2])
            }
            if(j%5===0){
              disc(u+3,v+9,4,ink);disc(u+3,v+9,3,'#f4783f');rect(u+2,v+7,2,1,cream)
            }
          }
        }
      }
    }
  }
  return {landmark,train,props}
})()
