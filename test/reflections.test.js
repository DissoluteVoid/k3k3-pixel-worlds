const {test}=require('node:test')
const assert=require('node:assert/strict')
const R=require('../src/reflections.js')
const Rail=require('../src/geometry.js')
const Weather=require('../src/weather.js')
const Shaft=require('../src/chute.js')
const {rooms,baseline}=require('../src/world.js')

test('reflection bands cover all 70 source rows once, with no skipped or repeated boundaries',()=>{
  for(let depth=6;depth<=39;depth++){
    let source=0,target=0
    for(const [i,b] of R.bands(depth).entries()){
      assert.equal(b.from,source)
      assert.equal(b.z,target)
      assert.equal(b.h,Math.min(i%2?4:2,depth-b.z))
      assert.ok(b.to>b.from)
      source=b.to
      target+=b.h
    }
    assert.equal(target,depth)
    assert.equal(source,70)
  }
})

test('wet spans follow each support and preserve raised edges and the open shaft',()=>{
  for(const r of rooms){
    const spans=R.spans(r)
    for(const [a,b,y] of Rail.solids(r)){
      const trim=y===baseline?0:4
      for(let x=a;x<b;x++){
        const run=R.surfaceAt(spans,x,y)
        assert.equal(!!run,x>=a+trim&&x<b-trim,r.id+' at '+x)
        if(run)assert.equal(run.depth,trim?Math.min(26,baseline-y-4):39)
      }
    }
  }
  const upper=R.spans(Shaft.upper)
  for(let x=Shaft.left;x<Shaft.right;x++)assert.equal(R.surfaceAt(upper,x,Shaft.lip),undefined)
  assert.ok(R.surfaceAt(upper,Shaft.left-13,Shaft.lip,12))
  assert.equal(R.surfaceAt(upper,Shaft.left-12,Shaft.lip,12),undefined)
  assert.equal(R.guards(Shaft.upper).length,2)
  assert.equal(R.guards(Shaft.lower).length,1)
})

test('a buried deck edge cannot split the mirror and a dry cut never receives it',()=>{
  const decks=[[18,82,296],[0,120,316],[52,101,310]]
  const dry=[[90,106]]
  const expected=[
    {l:0,h:18,y:316,depth:39},
    {l:22,h:78,y:296,depth:16},
    {l:106,h:120,y:316,depth:39}
  ]
  assert.deepEqual(R.spans({decks,dry}),expected)
  assert.deepEqual(R.spans({decks:decks.reverse(),dry}),expected)
  assert.deepEqual(R.spans({decks:[[0,300,316]],dry:[[30,70],[55,90]]}),
    [{l:0,h:30,y:316,depth:39},{l:90,h:300,y:316,depth:39}])
})

test('a drop striking the side of the first step cannot splash on the floor behind it',()=>{
  const r=rooms[0],roofs=Weather.roofs(r)
  assert.deepEqual(Weather.cast(r,roofs,609,-.15),{x:564,y:300,side:true})
  assert.deepEqual(Weather.cast(r,roofs,225,-.15),{x:193,y:208,side:false})
  assert.deepEqual(Weather.cast(r,roofs,1000,-.15),null)
})

test('landing impulse only affects the matching slab and decays within 105 ms',()=>{
  const [run]=R.spans(rooms[0])
  const mark={x:64,y:316,dir:0,age:0}
  const strength=change=>R.impulse([{...mark,...change}],run)
  assert.equal(strength({}),1)
  assert.ok(strength({age:6})>0&&strength({age:6})<.05)
  for(const change of [{age:7},{dir:1},{y:268},{x:run.h}])assert.equal(strength(change),0)
  const rows=shock=>R.bands(39).map(b=>R.ripple(b.z,39,316,1.25,shock))
  assert.ok(rows(1).every(Number.isInteger))
  assert.notDeepEqual(rows(0),rows(1))
  assert.deepEqual(rows(1),rows(1))
})

test('movement leaves finite world-space wakes without changing an earlier replay frame',()=>{
  const p=Rail.spawn(rooms[0],74)
  const tick=(v,j=false)=>Rail.move(p,v,j)
  for(let i=0;i<9;i++)tick(1)
  const saved=p.prints
  assert.deepEqual(saved,[{x:p.x,y:316,age:0,dir:1}])
  tick(1)
  assert.equal(saved[0].age,0)
  assert.equal(p.prints[0].age,1)
  assert.equal(p.prints[0].x,p.x-4)
  tick(0,true)
  for(let i=0;!p.ground&&i<80;i++)tick(0)
  assert.deepEqual(p.prints,[{x:p.x,y:316,age:0,dir:0}])
  for(let i=0;i<13;i++)tick(0)
  assert.deepEqual(p.prints,[])
  const blocked=Rail.spawn(rooms[0],415)
  for(let i=0;i<20;i++)Rail.move(blocked,1,false)
  assert.deepEqual(blocked.prints,[])
})
