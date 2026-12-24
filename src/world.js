// Edit this file first. All lengths are native pixels. Decks share solid edges.
// Each [left, right, walkY] interval owns its left edge and excludes its right.
const LINE = {
  width: 640, height: 360, baseline: 316, inset: 10, arrival: 40,
  // Cut one hole in an otherwise continuous deck. The same width belongs
  // to the two climbable faces in the receiving room.
  chute: {above:'orchard',mouth:976,below:'kiln',landing:216,width:112,rise:420},
  gate: {center:26, roof:102, width:60, opening:71},
  rates: [[0.065, 0.025], [0.195, 0.049], [0.48, 0.09]],
  rooms: [
    {
      id: 'orchard', name: 'Windmill Orchard', seed: 17, landmark: 'rotor', weather: 'rain',
      sky: ['#432446','#a64e64','#f5987d','#ffda96'],
      haze: ['#e58c76','#ad555e','#803c55','#46223f'],
      metal: ['#241427','#55223b','#94404b','#d86b4e','#ffd578'],
      decks: [[0,422,316],[422,564,268],[564,746,316],[746,846,284],[846,1216,316]],
      stamp: [492,222], right: 'kiln',
      lift: {x:164, to:'dome', direction:-1}
    },
    {
      id: 'kiln', name: 'Copper Works', seed: 38, landmark: 'stacks', weather: 'cinders',
      sky: ['#411d35','#a33d39','#f27238','#ffcb67'],
      haze: ['#c46040','#913938','#62253a','#381b2a'],
      metal: ['#251322','#4c212a','#8f3630','#d85734','#ffcb56'],
      decks: [[0,370,316],[370,552,260],[552,716,204],[716,796,244],[796,1280,204]],
      stamp: [672,154], left: 'orchard', right: 'dome'
    },
    {
      id: 'dome', name: 'Moon Relay', seed: 73, landmark: 'dish', weather: 'stars',
      sky: ['#1b1033','#52244d','#b45272','#f99575'],
      haze: ['#974664','#703055','#4d2145','#32182f'],
      metal: ['#190e24','#381a34','#703250','#b14c61','#ffb876'],
      decks: [[0,338,316],[338,480,268],[480,613,215],[613,750,267],[750,1118,316]],
      stamp: [540,168], left:'kiln',
      lift: {x:944, to:'orchard', direction:1}
    }
  ]
}
if (typeof module !== 'undefined') module.exports = LINE
