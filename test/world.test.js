const { test } = require('node:test')
const assert = require('node:assert/strict')
const world = require('../src/world.js')
const R = require('../src/geometry.js')

test('every destination pixel has exactly one source texel',()=>{
  for (const w of [1,2,15,23,46,47,78,79,173,175,421,1216])
    for (const h of [1,23,24,25,40,41,72,105,360]) {
      const touched=new Uint8Array(w*h)
      for(const [u,v,a,b,x,y] of R.patches(w,h)){
        assert.ok(a>0 && b>0 && u>=0 && v>=0 && u+a<=96 && v+b<=96)
        assert.ok(x>=0 && y>=0 && x+a<=w && y+b<=h)
        for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)touched[j*w+i]++
      }
      assert.ok(touched.every(n=>n===1),w+' × '+h)
    }
  const top=R.patches(175,44).filter(p=>p[5]===0).map(p=>p[2])
  assert.deepEqual(top,[23,32,32,32,32,1,23])
})

test('background phase wraps for both travel directions',()=>{
  for (const [rx] of world.rates){
    let last=R.shift(-12000,rx,511)
    for(let x=-11999;x<=12000;x++){
      const now=R.shift(x,rx,511)
      assert.ok(now>=0&&now<world.width)
      assert.ok([0,1].includes(R.wrap(last-now,world.width)))
      last=now
    }
  }
})

test('each room is reachable and has continuous source decks before cutting the opening',()=>{
  const seen=new Set(), visit=r=>{
    if(seen.has(r.id))return
    seen.add(r.id)
    let prev=0
    assert.ok(R.width(r)>world.width)
    for(const [a,b,y] of r.decks){
      assert.ok([a,b,y].every(Number.isInteger))
      assert.equal(a,prev);assert.ok(a<b&&y>=96&&y<=world.baseline)
      prev=b
    }
    if(r.lift){
      const other=R.get(r.lift.to)
      assert.equal(other.lift.to,r.id)
      assert.equal(other.lift.direction,-r.lift.direction)
      assert.equal(R.floor(r,r.lift.x-37),R.floor(r,r.lift.x+37))
      visit(other)
    }
    for(const [key,back] of [['left','right'],['right','left']]){
      if(r[key]){
        const other=R.get(r[key])
        assert.equal(other[back],r.id)
        visit(other)
      }
    }
  }
  visit(world.rooms[0])
  assert.equal(seen.size,world.rooms.length)
})

for(const r of world.rooms){
  test(r.id+' / approach from either bank and take the letter',()=>{
    for(const dir of [1,-1]){
      const start=dir===1?world.inset:R.width(r)-world.inset
      const p=R.spawn(r,start)
      let letter=false
      for(let i=0;i<2*R.width(r);i++){
        const ahead=p.x+dir*36
        const gap=ahead>=0&&ahead<R.width(r)&&R.floor(r,ahead)===Infinity
        const jump=p.ground&&(gap||R.solids(r).some(([a,b,y])=>{
          const distance=dir*((dir===1?a:b)-p.x)
          return p.y>y && distance>0 && distance<79
        }))
        R.move(p,dir,jump)
        assert.equal(p.r,r,'normal traversal should jump over the shaft')
        if(Math.abs(p.x-r.stamp[0])<23&&Math.abs(p.y-r.stamp[1]-24)<33)letter=true
        for(const [a,b,y] of R.solids(r))assert.ok(p.x+7<=a||p.x-7>=b||p.y<=y,'inside a wall')
        if(p.x===R.width(r)-start&&p.ground)break
      }
      assert.equal(p.x,R.width(r)-start)
      assert.ok(letter,'missed mail from '+dir)
    }
  })
  test(r.id+' / threshold contact and exact first and last frames',()=>{
    const links=[R.link(r,-1),R.link(r,1)]
    if(r.lift)links.push(R.link(r,r.lift.direction,true))
    for(const l of links.filter(Boolean)){
      const first=R.pose(l,0),last=R.pose(l,l.frames-1)
      assert.deepEqual(first.a.map(v=>v+0),[0,0])
      assert.deepEqual(last.b.map(v=>v+0),[0,0])
      assert.equal(first.x,l.from.sx);assert.equal(last.x,l.to.sx)
      for(let i=0;i<l.frames;i++){
        const {a,b,x,y}=R.pose(l,i)
        assert.equal(y,world.baseline)
        assert.ok([...a,...b,x,y].every(Number.isInteger))
        if(l.vertical){
          assert.equal(b[1]-a[1],world.height*l.dir)
          assert.equal(a[0]+l.from.sx,x);assert.equal(b[0]+l.to.sx,x)
        } else {
          assert.equal(b[0]-a[0],world.width*l.dir)
          assert.equal(a[1]+l.from.sy,y);assert.equal(b[1]+l.to.sy,y)
        }
      }
    }
  })
}
