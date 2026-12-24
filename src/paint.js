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
// Scan just the integer rows. Even the blades of the mill use hard edges.
  function polygon(c,points,color) {
    const ys=points.map(p=>p[1])
    c.fillStyle=color
    for(let y=Math.ceil(Math.min(...ys));y<Math.max(...ys);y++){
      const xs=[]
      for(let i=0;i<points.length;i++){
        const [x1,y1]=points[i],[x2,y2]=points[(i+1)%points.length]
        if((y1>y)!==(y2>y))xs.push(Math.round(x1+(x2-x1)*(y-y1)/(y2-y1)))
      }
      xs.sort((a,b)=>a-b)
      for(let i=0;i<xs.length;i+=2)c.fillRect(xs[i],y,xs[i+1]-xs[i]+1,1)
    }
  }
  const lamps=new Map()
  function glow(c,x,y,r,col,strength=1){
    const key=r+col
    if(!lamps.has(key))lamps.set(key,sheet(r*2+1,r*2+1,d=>{
      for(let i=1;i<=12;i++){
        d.globalAlpha=.16*(1-i/14)
        pen(d).disc(r,r,Math.round(r*i/12),col)
      }
    }))
    const alpha=c.globalAlpha
    c.globalAlpha*=strength
    c.drawImage(lamps.get(key),Math.round(x)-r,Math.round(y)-r)
    c.globalAlpha=alpha
  }
  function frame(c,x,y,w,h,top,bottom){
    const {rect}=pen(c)
    rect(x,y,w,1,top);rect(x,y,1,h,top)
    rect(x,y+h-1,w,1,bottom);rect(x+w-1,y,1,h,bottom)
  }
  return {sheet,pen,polygon,glow,frame,dice,tint,ink,lamp,cream}
})()
