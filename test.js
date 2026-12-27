const assert=require('node:assert/strict'),G=require('./engine.js');
let s=G.start('normal');assert.equal(s.tiles.length,25);assert.equal(s.ap,3);assert.equal(G.count(s.tiles[20].army),5);
assert.equal(G.build(s,0,21,'farm').ok,true);assert.equal(s.ap,2);assert.equal(G.incomes(s,0)[2],22);
assert.equal(G.recruit(s,0,20,'knight').ok,true);assert.equal(s.ap,1);assert.equal(s.tiles[20].army.knight,1);
assert.equal(G.transfer(s,0,20,19).ok,false);const move={guard:3,archer:1,knight:1,healer:0};
assert.equal(G.transfer(s,0,20,15,move).ok,true);assert.equal(s.ap,0);assert.equal(s.tiles[15].army.knight,1);assert.equal(G.recruit(s,0,20,'guard').ok,false);
assert.equal(G.endTurn(s).ok,true);assert.equal(s.ap,3);assert.equal(s.turn,2);assert.deepEqual(G.restore(JSON.stringify(s)),s);
s=G.start();s.tiles[9].owner=0;s.tiles[9].army={guard:7,archer:4,knight:3,healer:0};s.tiles[4].army=G.zero();assert.equal(G.transfer(s,0,9,4).ok,true);assert.equal(s.winner,0);
s=G.start();s.tiles[15].owner=1;s.tiles[15].army={guard:7,archer:7,knight:0,healer:0};s.tiles[20].army=G.zero();assert.equal(G.transfer(s,1,15,20).ok,true);assert.equal(s.winner,1);
s=G.start();s.tiles[21].army={guard:1,archer:0,knight:0,healer:0};s.tiles[22].army={guard:10,archer:4,knight:0,healer:0};let res=G.transfer(s,0,21,22);assert.equal(res.battle.win,false);assert.equal(s.tiles[22].owner,-1);
for(const diff of ['easy','normal','hard']){s=G.start(diff);for(let n=0;n<40&&s.winner===null;n++){G.endTurn(s);for(let t of s.tiles)assert.ok(G.count(t.army)>=0&&G.count(t.army)<=14);assert.ok(s.resources.flat().every(v=>v>=0))}}
console.log('PASS: income, construction, recruit, AP, movement, battle, save, win/lose, AI, boundaries.');
