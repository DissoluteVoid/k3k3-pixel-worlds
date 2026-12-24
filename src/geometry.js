// No DOM or art dependencies. Run this small model under Node or in a browser.
const Rail = (() => {
  const map = typeof module === 'undefined' ? LINE : require('./world.js')
  const {width: W, baseline: Y, inset} = map
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
  const ease = t => t * t * (3 - 2 * t)
  const width = r => r.decks.at(-1)[1]
  const get = id => map.rooms.find(r => r.id === id)
  const floor = (r,x) => r.decks.find(([a,b]) => a <= x && x < b)[2]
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
  function link(r,dir,vertical=false) {
    const to = get(vertical ? r.lift?.to : dir > 0 ? r.right : r.left)
    if (!to) return null
    const fromX = vertical ? r.lift.x : dir > 0 ? width(r)-inset : inset
    const toX = vertical ? to.lift.x : dir > 0 ? inset : width(to)-inset
    return {from:point(r,fromX), to:point(to,toX), dir, vertical, frames:vertical ? 27 : 23}
  }
  function pose(link,frame) {
    const {from:a,to:b,dir,frames,vertical} = link
    const u = ease(clamp(frame/(frames-1),0,1))
    const blend = (start,end) => Math.round(start + u*(end-start))
    const x = blend(a.sx,b.sx), y = blend(a.sy,b.sy)
    if (vertical) {
      const dy = map.height*dir, off = blend(0,dy)
      return {x,y,a:[x-a.sx,-off],b:[x-b.sx,dy-off]}
    }
    const dx = W*dir, off = blend(0,dx)
    return {x,y,a:[-off,0],b:[dx-off,0]}
  }
  function spawn(r,x) {
    return {r,x,y:floor(r,x),dir:1,vy:0,ground:true,step:0}
  }
  // One fixed tick. A 14 px wide body collides against the visible deck faces.
  function move(p,axis,jump) {
    const {r} = p
    if (jump && p.ground) { p.vy=-450; p.ground=false }
    const old = p.x
    if (axis) p.dir=axis
    p.x = clamp(old + axis*4, inset, width(r)-inset)
    for (const [a,b,y] of r.decks) {
      if (p.y <= y) continue
      if (old+7<=a && p.x+7>a) p.x=a-7
      if (old-7>=b && p.x-7<b) p.x=b+7
    }
    p.step += Math.abs(p.x-old)
    p.vy += 1100/60
    const nextY = p.y + p.vy/60
    p.ground=false
    let landing=Infinity
    for (const [a,b,y] of r.decks) {
      if (p.x+7>a && p.x-7<b && p.y<=y && nextY>=y) landing=Math.min(y,landing)
    }
    p.y=Math.min(nextY,landing)
    if (p.y===landing) { p.vy=0; p.ground=true }
    if (!p.ground || !axis) return null
    if (axis<0 && p.x===inset || axis>0 && p.x===width(r)-inset) return link(r,axis)
    return null
  }
  return {clamp, get, width, floor, camera, wrap, shift, patches, point, link, pose, spawn, move}
})()
if (typeof module !== 'undefined') module.exports = Rail
