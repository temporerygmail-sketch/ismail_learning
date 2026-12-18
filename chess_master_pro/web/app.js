'use strict';
const C=window.ChessCore;
const ACCESS_CODE='2008,06,08';
const $=id=>document.getElementById(id);
const KEYS={robot:'cmp-robot-v1',friend:'cmp-friend-v1',review:'cmp-review-v1',progress:'cmp-learning-v1',stats:'cmp-stats-v1'};
const glyph={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
let activeView='home',worker=null,workerBusy=false,workerResolve=null,toastTimer=null;
let games={robot:newGame(),friend:newGame(),review:newGame()};
let orientations={robot:'w',friend:'w',review:'w'};
let selections={robot:-1,friend:-1,review:-1};
let legalSelections={robot:[],friend:[],review:[]};
let recommendations={robot:null,review:null};
let stats=load(KEYS.stats,{games:0,reviews:0});
let completedLessons=new Set(load(KEYS.progress,[]));
function load(k,fallback){try{const x=localStorage.getItem(k);return x?JSON.parse(x):fallback;}catch{return fallback;}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}}
function newGame(){return {state:C.parseFen(C.START_FEN),moves:[],last:null};}
function addMove(game,m){const before=game.state;game.state=C.pushState(before,m);game.moves.push(C.uci(m));game.last={from:m.from,to:m.to};}
function rebuildGame(moves){const g=newGame();for(const u of moves){const m=C.moveFromText(g.state,u);addMove(g,m);}return g;}
function persistGame(key,game){save(KEYS[key],{moves:game.moves,orientation:orientations[key]});}
function restoreGame(key){const d=load(KEYS[key],null);if(!d)return newGame();try{orientations[key]=d.orientation||'w';return rebuildGame(d.moves||[]);}catch{return newGame();}}
games.robot=restoreGame('robot');games.friend=restoreGame('friend');games.review=restoreGame('review');
function toast(message){const t=$('toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600);}
function switchView(name){activeView=name;document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+name));document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===name));const labels={home:'OVERVIEW',learn:'LEARNING LIBRARY',robot:'PLAY VS ROBOT',friends:'PLAY WITH FRIENDS',review:'MOVE REVIEW'};$in('breadcrumb').textContent='YOUR STUDIO / '+labels[name];if(name==='robot')renderGame('he