const {test}=require('node:test')
const assert=require('node:assert/strict')
const R=require('../src/geometry.js')
const S=require('../src/chute.js')
const map=require('../src/world.js')

test('one cut yields matching banks and a permanent receiving shaft',()=>{
  assert.equal(S.right-S.left,S.east-S.west)
  assert.equal(S.west+S.offsetX,S.left)
  assert.equal(S.east+S.offsetX,S.right)
  assert.equal(S.top+S.offsetY,S.lip)
  for(let x=0;x<R.width(S.upper);x++){
    assert.equal(!Number.isFinite(R.floor(S.upper,x)),x>=S.left&&x<S.right)
  }
  for(let x=S.west-16;x<=S.east+16;x++)assert.equal(R.floor(S.lower,x),S.floor)
  for(const x of [S.left-1,S.right])assert.equal(R.floor(S.upper,x),S.lip)
})

test('drop from either bank carries the offset through 28 frames and lands',()=>{
  for(const dir of [-1,1])for(const approach of [0,7,15]){
    const p=R.spawn(S.upper,S.mouth-dir*108)
    let firstAir=-1
    for(let i=0;i<80&&!p.fall;i++){
      if(!p.ground&&firstAir<0)firstAir=i
      const before=p.x
      const axis=firstAir<0||i-firstAir<approach?dir:0
      R.move(p,axis,false)
      if(p.fall)assert.equal(p.x+S.offsetX,before+axis*4)
    }
    assert.ok(p.fall&&S.inside(p.x))
    const x=p.x
    let n=0
    while(p.fall&&n<50){
      const oldY=p.y
      assert.equal(p.fall.tick,n++)
      R.move(p,-dir,true)
      assert.equal(p.x,x)
      assert.ok(p.y>oldY)
    }
    // The final pose already belongs to the live, airborne motor.
    assert.ok(p.climbing)
    assert.equal(n+1,28)
    assert.equal(p.y,S.floor-76)
    assert.equal(p.vy,528)
    assert.equal(p.ground,false)
    for(let i=0;i<15;i++)R.move(p,0,false)
    assert.equal(p.r,S.lower)
    assert.equal(p.y,S.floor)
    assert.ok(p.ground)
  }
})

test('every pixel of the pad allows four alternating kicks from either direction',()=>{
  for(let x=S.low;x<=S.high;x++)for(const dir of [-1,1])for(const delay of [2,10,18]){
    // Start below without visiting the opening first.
    const p=R.spawn(S.lower,x)
    const sides=[]
    let wait=0
    for(let i=0;i<280&&p.r===S.lower;i++){
      wait=p.wall?wait+1:0
      if(wait===delay)sides.push(p.wall)
      const before={...p}
      R.move(p,dir,i===0||wait===delay)
      if(p.r===S.upper){
        assert.ok(p.y<=S.lip)
        assert.ok(p.x<=S.left-S.body||p.x>=S.right+S.body)
        assert.equal(p.x-S.offsetX,before.x+dir*4)
        assert.ok(Math.abs(p.vy-before.vy-1100/60)<.001)
        assert.equal(p.grip,0)
        assert.equal(p.ground,false)
      }
    }
    assert.deepEqual(sides,[dir,-dir,dir,-dir])
    assert.equal(p.r,S.upper)
    for(let i=0;i<45;i++)R.move(p,0,false)
    assert.equal(p.y,S.lip)
    assert.equal(p.grip,S.grips)
  }
})

test('the same camera transform aligns both rims throughout both transfers',()=>{
  const take=S.record(R,'round')
  const top=R.camera(S.upper,S.mouth)
  const base=R.camera(S.lower,S.landing)
  let prev
  for(const {p} of take){
    let view=R.camera(p.r,p.x)
    if(p.fall||p.climbing){
      view=S.view(p,R.camera)
      const {above:a,below:b}=view
      assert.equal(a[0]+S.mouth-top.x,b[0]+S.landing-base.x)
      assert.equal(a[1]+S.lip-top.y,b[1]+S.top-base.y)
      assert.equal(b[1]-a[1]-map.height,S.offsetY-map.height)
    }
    const x=p.x-view.x,y=p.y-view.y
    assert.ok(x>0&&x<map.width&&y>42&&y<map.height)
    if(prev){
      assert.ok(Math.abs(x-prev.x)<14,'camera X discontinuity')
      assert.ok(Math.abs(y-prev.y)<16,'camera Y discontinuity')
    }
    prev={x,y}
  }
})

test('grazing the underside does not pull the actor through a beam',()=>{
  for(const dir of [-1,1]){
    const x=S.landing+dir*(S.half+5)
    const p=R.spawn(S.lower,x)
    for(let i=0;i<48;i++){
      R.move(p,0,i===0)
      assert.ok(p.y>=S.under)
      assert.equal(p.x,x)
      assert.ok(!p.climbing)
    }
    assert.ok(p.ground)
  }
})

test('missed kick, replay, repeat visit and ordinary bypass all use live physics',()=>{
  for(const mode of ['round','below','miss','leap']){
    const frames=S.record(R,mode)
    const last=frames.at(-1)
    assert.equal(last.phase,'end')
    assert.ok(last.p.ground)
    assert.equal(last.p.grip,4)
    assert.equal(last.p.r,mode==='miss'?S.lower:S.upper)
    if(mode==='leap')assert.ok(frames.every(({p})=>p.r===S.upper&&!p.fall))
    if(mode==='miss')assert.ok(frames.some(({p})=>p.grip===2))
    if(mode==='round'){
      const p={...last.p}
      for(let i=0;i<55;i++)R.move(p,-1,false)
      assert.equal(p.r,S.lower)
    }
    // Each Play from here state must have enough information for the next tick.
    for(let i=1;i<frames.length;i++){
      const prior=frames[i-1].p
      const p={...prior,fall:prior.fall?{...prior.fall}:prior.fall}
      const next=frames[i]
      R.move(p,next.axis,next.jump)
      for(const prop of ['x','y','r','wall','grip','vy','kick','ground'])
        assert.equal(p[prop],next.p[prop],mode+' '+i+' '+prop)
    }
  }
})
