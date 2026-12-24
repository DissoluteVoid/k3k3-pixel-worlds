const {test}=require('node:test')
const assert=require('node:assert/strict')
const {rooms,chute}=require('../src/world.js')
const {width,floor}=require('../src/geometry.js')
const {roofs,hit,wet,forecast,options}=require('../src/weather.js')

test('each forecast is distinct and an override never edits room data',()=>{
  assert.deepEqual(rooms.map(forecast),['rain','cinders','stars'])
  try{
    options.mode='gold'
    for(const r of rooms) assert.equal(forecast(r),'gold')
    assert.ok(wet('rain')&&wet('gold')&&!wet('stars')&&!wet('clear'))
  }finally{options.mode='room'}
  assert.deepEqual(rooms.map(forecast),['rain','cinders','stars'])
})

test('vertical rain stops on the first visible roof in every column',()=>{
  for(const r of rooms){
    const surfaces=roofs(r)
    for(let x=0;x<width(r);x++){
      let y=floor(r,x)
      if(r.lift&&x>=r.lift.x-42&&x<r.lift.x+42)y-=108
      if(r.left&&x<60||r.right&&x>=width(r)-60)y-=102
      const gap=r.id===chute.above&&x>=chute.mouth-chute.width/2&&x<chute.mouth+chute.width/2
      assert.equal(!Number.isFinite(y),gap)
      assert.deepEqual(hit(surfaces,x,0),gap?null:[x,y],r.id+' at '+x)
    }
  }
})

test('slanted rain clears an edge or lands above the floor on the correct roof',()=>{
  const s=roofs(rooms[0])
  assert.deepEqual(hit(s,225,-.15),[193,208])
  assert.deepEqual(hit(s,243,-.15),[195,316])
  assert.deepEqual(hit(s,475,-.15),[434,268])
  assert.deepEqual(hit(s,12,-.15),null)
  assert.deepEqual(hit(s.reverse(),225,-.15),[193,208])
})
