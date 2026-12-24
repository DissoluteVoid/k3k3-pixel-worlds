// No DOM or art dependencies. Run this small model under Node or in a browser.
const Rail = (() => {
  const map = typeof module === 'undefined' ? LINE : require('./world.js')
  const shaft=typeof module==='undefined'?Chute:require('./chute.js')
  const solids=shaft.solids
  const {width: W, baseline: Y, inset, arrival} = map
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
  const ease = t => t * t * (3 - 2 * t)
  const width = r => r.decks.at(-1)[1]
  const get = id => map.rooms.find(r => r.id === id)
  const floor = (r,x) => solids(r).find(([a,b]) => a <= x && x < b)?.[2] ?? Infinity
  const wrap = (x, span) => ((x % span) + span) % span
  const shift = (camera, rate, seed) => wrap(Math.round(-camera * rate) - seed, W)
  // The only height correction is in the camera. Both endpoint cameras
  // project the feet onto the same row even if their world Y differs.
  function camera(r,x) {
    const pan = Math.round(clamp(x - W / 2, 0, width(r) - W))
    const start = r.decks[0][2], end = r.decks.at(-1)[2]
    return {x:pan, y:Math.round(start - Y + (end - start) * ease(pan / (width(r) - W)))}
  }
  // Return [destination offset, atlas offset, length] triples for one axis.
  function cuts(n, start, end) {
    const a = Math.min(n, start), b = Math.min(n - a, end)
    const segments = []
    if (a) segments.push([0, 0, a])
    for (let p=a; p<n-b; p+=32) segments.push([p, 32, Math.min(32, n-b-p)])
    if (b) segments.push([n-b, 96-b, b])
    return segments
  }
  function patches(w,h) {
    const edge = Math.min(23, Math.floor(w/2))
    const out = []
    for (const [x,u,sw] of cuts(w,edge,edge))
      for (const [y,v,sh] of cuts(h,24,16))
        out.push([u,v,sw,sh,x,y])
    return out
  }
  function point(r,x) {
    const cam = camera(r,x), y = floor(r,x)
    return {r,x,y,cam,sx:x-cam.x,sy:y-cam.y}
  }
  // Measure the sill relative to the feet, independently of the camera.
  // The live renderer and BOTH snapshots must see the same shutter state.
  function aperture(feet,x,y,lift=false){
    if(feet?.x==null)return 0
    const distance=Math.abs(feet.x-x), height=y-feet.y
    const unit=n=>clamp(n,0,1)
    if(lift)return unit((74-distance)/52)*unit((93-Math.abs(height))/60)
    return unit((115-distance)/68)*unit((121-height)/53)*unit((85+height)/42)
  }
  function link(r,dir,vertical=false) {
    const to = get(vertical ? r.lift?.to : dir > 0 ? r.right : r.left)
    if (!to) return null
    const fromX = vertical ? r.lift.x : dir > 0 ? width(r)-inset : inset
    const toX = vertical ? to.lift.x : dir > 0 ? arrival : width(to)-arrival
    return {from:point(r,fromX), to:point(to,toX), dir, vertical,
      face:dir, step:0, frames:vertical ? 27 : 23}
  }
  function pose(link,frame) {
    const {from:a,to:b,dir,frames,vertical} = link
    const f = clamp(frame/(frames-1),0,1), u=ease(f)
    const blend = (start,end) => Math.round(start + u*(end-start))
    const x = blend(a.sx,b.sx), y = blend(a.sy,b.sy)
    if(link.portal){
      // Switch sets only during the complete blackout between the leaves.
      const close=clamp(Math.min(u,1-u)*2.5,0,1)
      const recede=ease(clamp(close/.84,0,1))
      const room=u<.5?a:b
      return {f,u,x:room.sx,y:room.sy-Math.round(11*recede),
        close:Math.round(W/2*close),scale:1-.42*recede,enter:u>=.5}
    }
    if (vertical) {
      const dy = map.height*dir, off = blend(0,dy)
      return {f,u,x,y,a:[x-a.sx,-off],b:[x-b.sx,dy-off]}
    }
    const dx = W*dir, off = blend(0,dx)
    return {f,u,x,y,a:[-off,0],b:[dx-off,0]}
  }
  function rider(link,frame){
    const p=spawn(link.from.r,link.from.x)
    const f=clamp(frame/(link.frames-1),0,1)
    if(frame>=link.frames-1)Object.assign(p,spawn(link.to.r,link.to.x))
    p.dir=link.face
    // Fourteen successive run poses on an eight-pose cycle. Preserve
    // the starting phase and pass the final stride back to normal play.
    const poseCount=Math.floor(14*f)
    p.step=link.step+(link.vertical?0:poseCount*Math.PI*11/4)
    p.running=!link.vertical
    return p
  }
  // In the inspector, negative ticks are the approach. After the last
  // slide tick, the matching landing has a clear run for the exit.
  function preview(link,i){
    const tick=clamp(i,0,link.frames-1)
    const p=rider(link,tick),away=i-tick
    if(!away)return p
    p.x+=link.face*4*away
    p.y=floor(p.r,p.x)
    p.step+=4*away
    p.running=true
    return p
  }
  function spawn(r,x) {
    const y=floor(r,x)
    if(!Number.isFinite(y))throw Error("Spawn requires a solid landing at "+r.id+" x="+x)
    return {r,x,y,dir:1,vy:0,ground:true,step:0,prints:[],strideTicks:0,grip:shaft.grips,wall:0,kick:0,buffer:0}
  }
  // Leave the wake at the contact, even when the camera follows the runner.
  // Replace the short list on each tick so saved study frames stay immutable.
  function move(p,axis,jump){
    const {x,ground,r}=p
    const link=advance(p,axis,jump)
    p.prints=r!==p.r?[]:p.prints.filter(q=>q.age<12).map(q=>({...q,age:q.age+1}))
    const dx=p.x-x
    p.running=r===p.r&&p.ground&&Math.abs(dx)*60>48
    const landed=p.ground&&!ground
    const phase=p.running&&!landed?p.strideTicks+7:0
    const step=phase>=60
    p.strideTicks=phase%60
    if(landed||step){
      const dir=landed?0:Math.sign(dx)
      p.prints.push({x:p.x,y:p.y,age:0,dir})
    }
    return link
  }
  // One fixed tick. A 14 px wide body collides against the visible deck faces.
  function advance(p,axis,jump) {
    const {r} = p
    if(p.fall){shaft.descend(p);return null}
    if(p.climbing){shaft.climb(p,axis,jump);return null}
    const previousY=p.y
    // A launch from the striped pad aims for the selected wall. Stop at
    // its inside edge until the head clears the lower beam.
    if(p.ground)p.launch=jump&&r===shaft.lower&&shaft.inside(p.x)?axis||p.dir:0
    if(p.launch)axis=p.launch
    if (jump && p.ground) { p.vy=-450; p.ground=false }
    const old = p.x
    if (axis) p.dir=axis
    p.x = clamp(old + axis*4, inset, width(r)-inset)
    if(p.launch)p.x=clamp(p.x,shaft.low,shaft.high)
    for (const [a,b,y] of solids(r)) {
      if (p.y <= y) continue
      if (old+7<=a && p.x+7>a) p.x=a-7
      if (old-7>=b && p.x-7<b) p.x=b+7
    }
    p.step += Math.abs(p.x-old)
    p.vy += 1100/60
    const nextY = p.y + p.vy/60
    p.ground=false
    let landing=Infinity
    for (const [a,b,y] of solids(r)) {
      if (p.x+7>a && p.x-7<b && p.y<=y && nextY>=y) landing=Math.min(y,landing)
    }
    p.y=Math.min(nextY,landing)
    if (p.y===landing) { p.vy=0; p.ground=true }
    shaft.contact(p,old,previousY,jump)
    if(p.climbing)p.launch=0
    if (!p.ground || !axis) return null
    if (axis<0 && p.x===inset || axis>0 && p.x===width(r)-inset) return link(r,axis)
    return null
  }
  return {solids, clamp, aperture, rider, preview, get, width, floor, camera, wrap, shift, patches, point, link, pose, spawn, move}
})()
if (typeof module !== 'undefined') module.exports = Rail
