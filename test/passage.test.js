const {test}=require('node:test')
const assert=require('node:assert/strict')
const R=require('../src/geometry.js')
const {rooms,width,baseline}=require('../src/world.js')

test('the side blind rolls up over 68 px and ignores other floors',()=>{
  const gate=(dx,dy=0)=>R.aperture({x:26+dx,y:316+dy},26,316)
  assert.equal(gate(115),0)
  assert.equal(gate(81),.5)
  assert.equal(gate(-81),.5)
  assert.equal(gate(47),1)
  assert.equal(gate(16,-121),0)
  assert.equal(gate(16,85),0)
  assert.equal(R.aperture({x:74,y:316},0,316,true),0)
  assert.equal(R.aperture({x:22,y:316},0,316,true),1)
})

test('each approach runs behind both returns and carries stride into the next room',()=>{
  let count=0
  for(const r of rooms)for(const dir of [-1,1]){
    const l=R.link(r,dir)
    if(!l)continue
    count++
    const start=R.preview(l,-34)
    for(let j=0;j<34;j++){
      const result=R.move(start,dir,false)
      if(j!==33)assert.equal(result,null)
      else assert.equal(result.to.r,l.to.r)
    }
    assert.equal(start.x,l.from.x)
    assert.equal(dir>0?width-l.from.sx:l.from.sx,10)
    assert.equal(dir>0?l.to.sx:width-l.to.sx,40)
    assert.equal(l.frames,23)
    let behindOut=false,behindIn=false
    for(let j=0;j<l.frames;j++){
      const {x,y,a,b}=R.pose(l,j)
      const seam=dir>0?b[0]:a[0]
      const delta=dir*(x-seam)
      if(delta>=-11&&delta<0)behindOut=true
      if(delta>=0&&delta<=11)behindIn=true
      assert.equal(y,baseline)
    }
    assert.ok(behindIn&&behindOut)
    const p=R.rider(l,l.frames-1),last=p.step
    assert.equal(p.x,l.to.x)
    assert.equal(R.move(p,dir,false),null)
    assert.equal(p.x,l.to.x+4*dir)
    assert.equal(p.step,last+4)
    assert.equal(p.dir,dir)
    for(const i of [-34,0,l.frames-1,l.frames+33]){
      const q=R.preview(l,i)
      assert.equal(q.y-R.camera(q.r,q.x).y,baseline)
    }
  }
  assert.equal(count,4)
})

test('off-center rides align both landings and preserve the facing direction',()=>{
  for(const r of rooms.filter(q=>q.lift))for(const dx of [-26,0,26]){
    const l=R.link(r,r.lift.direction,true)
    l.face=-1
    l.from=R.point(r,r.lift.x+dx)
    for(let j=0;j<l.frames;j++){
      const {a,b,x,y}=R.pose(l,j)
      assert.equal(l.from.sx+a[0],x)
      assert.equal(l.to.sx+b[0],x)
      assert.equal(R.rider(l,j).dir,-1)
      assert.equal(y,baseline)
    }
    assert.equal(R.rider(l,26).x,l.to.r.lift.x)
  }
})

test('set-gate examples hide the room swap under both closed leaves',()=>{
  for(const r of rooms.filter(q=>q.lift)){
    const l={...R.link(r,r.lift.direction,true),portal:true}
    let last=R.pose(l,0)
    assert.equal(last.close,0)
    assert.equal(last.scale,1)
    assert.equal(last.enter,false)
    for(let j=1;j<l.frames;j++){
      const now=R.pose(l,j)
      if(now.enter!==last.enter){
        assert.equal(last.close,width/2)
        assert.equal(now.close,width/2)
      }
      assert.ok(now.scale>=.58&&now.scale<=1)
      last=now
    }
    assert.equal(last.close,0)
    assert.equal(last.scale,1)
    assert.equal(last.enter,true)
  }
})
