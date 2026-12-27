/* Pure game rules. No browser or network calls. */
(function(root,factory){const game=factory();if(typeof module==='object')module.exports=game;else root.Kingdoms=game})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const UNIT={guard:{name:'Страж',icon:'🛡',atk:4,hp:12,cost:[22,0,8],desc:'Крепкий пехотинец'},archer:{name:'Лучник',icon:'🏹',atk:7,hp:8,cost:[30,10,8],desc:'Большой урон, слабая броня'},knight:{name:'Рыцарь',icon:'⚔',atk:8,hp:19,cost:[48,15,12],desc:'Тяжёлая элита'},healer:{name:'Лекарь',icon:'✚',atk:2,hp:10,cost:[30,8,15],desc:'Лечит 3 здоровья за раунд'}};
const BUILD={farm:{name:'Ферма',icon:'🌾',cost:[24,18,0],income:[0,0,8]},mill:{name:'Лесопилка',icon:'🪵',cost:[22,15,0],income:[0,7,0]},market:{name:'Рынок',icon:'🪙',cost:[30,20,0],income:[9,0,0]},fort:{name:'Форт',icon:'🏰',cost:[35,30,0],income:[0,0,0]},barracks:{name:'Казарма',icon:'⚒',cost:[35,16,0],income:[0,0,0]}};
const LAYOUT=[
['Хребет','mountain'],['Лес короны','forest'],['Северный мост','plain'],['Крепость Ворона','mountain'],['Чёрный трон','capital'],
['Берёзовая','forest'],['Мельница','plain'],['Перевал','mountain'],['Бурый лес','forest'],['Рубеж Ворона','plain'],
['Золотой луг','plain'],['Кладовая','gold'],['Костяной холм','mountain'],['Серебряный луг','plain'],['Чаща','forest'],
['Речной берег','plain'],['Лес Мисы','forest'],['Ореховый сад','plain'],['Брод','plain'],['Рудник','gold'],
['Корона Мисы','capital'],['Уютный двор','plain'],['Сосновый бор','forest'],['Большой курган','mountain'],['Яблоневый край','plain']];
const CAP=[20,4],TERRAIN={plain:{name:'Луг',icon:'🌾',inc:[2,0,3],def:0},forest:{name:'Лес',icon:'🌲',inc:[1,4,0],def:1},mountain:{name:'Горы',icon:'⛰',inc:[4,0,0],def:2},gold:{name:'Рудник',icon:'💎',inc:[7,0,0],def:1},capital:{name:'Столица',icon:'♛',inc:[10,5,8],def:2}};
function zero(){return {guard:0,archer:0,knight:0,healer:0}}
function count(a){return Object.values(a).reduce((x,y)=>x+y,0)}
function adj(a,b){if(a===b)return false;const ar=Math.floor(a/5),br=Math.floor(b/5),ac=a%5,bc=b%5;return Math.abs(ar-br)+Math.abs(ac-bc)===1}
function neighbors(id){return Array.from({length:25},(_,i)=>i).filter(i=>adj(i,id))}
function rand(seed){return ((Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
function start(dif='normal'){const s={version:1,difficulty:dif,turn:1,ap:3,resources:[[115,60,55],[dif==='hard'?125:85,45,38]],upgrades:[0,0],tiles:LAYOUT.map(([name,terrain],id)=>({id,name,terrain,owner:-1,army:{...zero(),guard:id===12?4:terrain==='mountain'?2:1},building:null})),winner:null,log:[],lastBattle:null};
for(const [owner,ids] of [[0,[20,21,15]],[1,[4,3,9]]])for(const id of ids){const t=s.tiles[id];t.owner=owner;t.army={...zero(),guard:id===CAP[owner]?4:2,archer:id===CAP[owner]?1:0};if(id===CAP[owner])t.building='barracks'}
s.log=['Корона Мисы ждёт приказа. Захвати Чёрный трон!'];return s}
function incomes(s,who){let val=[0,0,0];for(const t of s.tiles.filter(x=>x.owner===who)){let a=TERRAIN[t.terrain].inc,b=t.building?BUILD[t.building].income:[0,0,0];val=val.map((v,i)=>v+a[i]+b[i])}return val}
function power(a,lvl=0){return Object.keys(UNIT).reduce((n,k)=>n+a[k]*(UNIT[k].atk+UNIT[k].hp*.38)*(1+lvl*.16),0)}
function canPay(s,who,cost){return cost.every((v,i)=>s.resources[who][i]>=v)}
function spend(s,who,cost){s.resources[who]=s.resources[who].map((x,i)=>x-cost[i])}
function log(s,m){s.log.unshift(m);s.log=s.log.slice(0,40)}
function valid(s,who=0){return s&&s.winner===null&&(who===1||s.ap>0)}
function charge(s,who){if(who===0)s.ap--}
function error(msg){return {ok:false,msg}}
function build(s,who,id,k){const t=s.tiles[id],b=BUILD[k];if(!valid(s,who)||!t||t.owner!==who||!b)return error('Действие недоступно');if(t.building)return error('Здесь уже есть постройка');if(!canPay(s,who,b.cost))return error('Не хватает ресурсов');spend(s,who,b.cost);t.building=k;charge(s,who);log(s,(who?'Ворон строит: ':'Построено: ')+b.name+' • '+t.name);return {ok:true}}
function recruit(s,who,id,k){const t=s.tiles[id],u=UNIT[k];if(!valid(s,who)||!t||t.owner!==who||!u)return error('Действие недоступно');if((k==='knight'||k==='healer')&&t.building!=='barracks'&&t.terrain!=='capital')return error('Нужна казарма');if(count(t.army)>=14)return error('Лимит гарнизона: 14');if(!canPay(s,who,u.cost))return error('Не хватает ресурсов');spend(s,who,u.cost);t.army[k]++;charge(s,who);log(s,(who?'Ворон нанимает: ':'Нанят: ')+u.name+' • '+t.name);return {ok:true}}
function upgrade(s,who){const l=s.upgrades[who],cost=[65+35*l,35+15*l,15];if(!valid(s,who)||l>=3)return error('Уже максимум или нет действий');if(!canPay(s,who,cost))return error('Не хватает ресурсов');spend(s,who,cost);s.upgrades[who]++;charge(s,who);log(s,(who?'Ворон улучшает армию':'Армия улучшена')+' • уровень '+(l+1));return {ok:true}}
function fighters(a,lvl,boost=0){return Object.keys(UNIT).flatMap(k=>Array.from({length:a[k]},()=>({k,hp:Math.round(UNIT[k].hp*(1+.18*lvl)+boost),max:Math.round(UNIT[k].hp*(1+.18*lvl)+boost),atk:Math.round(UNIT[k].atk*(1+.18*lvl))})))}
function damage(a,n){while(n>0&&a.length){const target=a[0];target.hp-=n;if(target.hp<=0){n=-target.hp;a.shift()}else n=0}}
function heal(a){let n=a.filter(x=>x.k==='healer').length*3;for(const u of a){let v=Math.min(n,u.max-u.hp);u.hp+=v;n-=v;if(!n)break}}
function pack(a){let o=zero();for(const u of a)o[u.k]++;return o}
function combat(aa,da,al,dl,defense,seed){let a=fighters(aa,al),d=fighters(da,dl,defense),rounds=[];for(let i=0;i<20&&a.length&&d.length;i++){let ad=Math.max(1,Math.round(a.reduce((n,x)=>n+x.atk,0)*(.9+.2*rand(seed+i*11))));let dd=Math.max(1,Math.round(d.reduce((n,x)=>n+x.atk,0)*(.9+.2*rand(seed+3+i*11))));damage(d,ad);damage(a,dd);heal(a);heal(d);rounds.push({a:a.length,d:d.length,ad,dd})}
return {win:d.length===0&&a.length>0,attack:pack(a),defend:pack(d),rounds}}
function transfer(s,who,from,to,requested){const a=s.tiles[from],b=s.tiles[to];if(!valid(s,who)||!a||!b||a.owner!==who||!adj(from,to))return error('Выбирай соседнюю клетку');let move=zero();for(const k of Object.keys(UNIT)){const n=Number(requested?.[k]??a.army[k]);if(!Number.isInteger(n)||n<0||n>a.army[k])return error('Не хватает воинов');move[k]=n}
if(!count(move))return error('Нет армии');if(b.owner===who&&count(move)+count(b.army)>14)return error('Лимит гарнизона: 14');
for(const k of Object.keys(UNIT))a.army[k]-=move[k];charge(s,who);
if(b.owner===who){for(const k of Object.keys(UNIT))b.army[k]+=move[k];log(s,'Марш: '+a.name+' → '+b.name);return {ok:true}}
const old=b.owner,def=b.army,r=combat(move,def,s.upgrades[who],old<0?0:s.upgrades[old],TERRAIN[b.terrain].def+(b.building==='fort'?5:0),s.turn*7919+from*83+to);
if(r.win){b.owner=who;b.army=r.attack;log(s,(who?'Ворон захватил: ':'Захвачено: ')+b.name);if(to===CAP[1-who]){s.winner=who;log(s,who?'Чёрный Ворон занял Корону Мисы.':'Чёрный трон пал. Победа!')}}
else{b.army=r.defend;for(const k of Object.keys(UNIT))a.army[k]+=r.attack[k];log(s,(who?'Атака Ворона отражена: ':'Штурм не удался: ')+b.name)}
s.lastBattle={who,from,to,beforeA:count(move),beforeD:count(def),...r};return {ok:true,battle:s.lastBattle}}
function enemy(s){let moves=s.difficulty==='easy'?1:s.difficulty==='hard'?3:2;
for(let step=0;step<moves&&s.winner===null;step++){
 let candidates=[];for(const a of s.tiles.filter(t=>t.owner===1&&count(t.army)>0)){for(const id of neighbors(a.id)){const b=s.tiles[id];if(b.owner===1)continue;const ap=power(a.army,s.upgrades[1]),dp=power(b.army,b.owner===0?s.upgrades[0]:0)+count(b.army)*(TERRAIN[b.terrain].def+(b.building==='fort'?5:0))*.4;if(ap>dp*(s.difficulty==='hard'?1.12:1.55)&&!(a.id===4&&count(a.army)<5))candidates.push({a,b,score:(b.id===20?85:0)+(b.owner===0?18:8)+ap-dp-(Math.abs(Math.floor(b.id/5)-4)+b.id%5)*2})}}
 candidates.sort((a,b)=>b.score-a.score);if(candidates.length){let {a,b}=candidates[0],army={...a.army};if(a.id===4&&army.guard>1)army.guard--;transfer(s,1,a.id,b.id,army);continue}
 const own=s.tiles.filter(t=>t.owner===1),front=own.filter(t=>neighbors(t.id).some(id=>s.tiles[id].owner!==1)).sort((a,b)=>count(b.army)-count(a.army));
 let t=front.find(t=>count(t.army)<8)||own.find(t=>count(t.army)<10);
 if(t&&recruit(s,1,t.id,(t.building==='barracks'||t.terrain==='capital')&&canPay(s,1,UNIT.knight.cost)?'knight':canPay(s,1,UNIT.archer.cost)?'archer':'guard').ok)continue;
 const vacant=own.find(t=>!t.building);if(vacant&&build(s,1,vacant.id,'market').ok)continue;
 if(s.upgrades[1]<2&&upgrade(s,1).ok)continue;
}}
function endTurn(s){if(s.winner!==null)return error('Кампания завершена');s.lastBattle=null;for(let who=0;who<2;who++){let gain=incomes(s,who);s.resources[who]=s.resources[who].map((v,i)=>v+gain[i])}enemy(s);if(s.winner===null){s.turn++;s.ap=3;log(s,'Рассвет '+s.turn+' • ресурсы получены, 3 приказа')}return {ok:true,battle:s.lastBattle}}
function restore(raw){try{let s=JSON.parse(raw);if(s.version!==1||!Array.isArray(s.tiles)||s.tiles.length!==25||!Array.isArray(s.resources)||!Array.isArray(s.upgrades)||!Number.isInteger(s.turn)||!['easy','normal','hard'].includes(s.difficulty)||s.tiles.some((t,i)=>t.id!==i||![-1,0,1].includes(t.owner)||!TERRAIN[t.terrain]||!t.army||Object.keys(UNIT).some(k=>!Number.isInteger(t.army[k])||t.army[k]<0)||t.building&&!BUILD[t.building]))return null;return s}catch{return null}}
return {UNIT,BUILD,TERRAIN,CAP,zero,count,neighbors,adj,power,start,incomes,canPay,build,recruit,upgrade,transfer,endTurn,combat,restore};
});
