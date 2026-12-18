const assert=require('node:assert/strict');
const C=require('../web/chess-core.js');
function test(name,fn){try{fn();console.log('PASS',name);}catch(e){console.error('FAIL',name,e.stack||e);process.exitCode=1;}}
test('starting position legal moves',()=>assert.equal(C.legalMoves(C.parseFen(C.START_FEN)).length,20));
test('starting position perft depth 2',()=>assert.equal(C.perft(C.parseFen(C.START_FEN),2),400));
test('starting position perft depth 3',()=>assert.equal(C.perft(C.parseFen(C.START_FEN),3),8902));
const kiwi='r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';
test('Kiwipete legal moves',()=>assert.equal(C.legalMoves(C.parseFen(kiwi)).length,48));
test('Kiwipete perft depth 2',()=>assert.equal(C.perft(C.parseFen(kiwi),2),2039));
test('Kiwipete perft depth 3',()=>assert.equal(C.perft(C.parseFen(kiwi),3),97862));
const ep='8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1';
test('en-passant and pin ede-case perft',()=>{const s=C.parseFen(ep);assert.equal(C.perft(s,1),14);assert.equal(C.perft(s,2),191);assert.equal(C.perft(s,3),2812);});
test('castling available when path is safe',()=>{const s=C.parseFen('r3k2r/8/8/8/8/8/R3K2R w KQkq - 0 1');const m=C.legalMoves(s);assert(m.some(x=>x.flags==='castleK'));assert(m.some(x=>x.flags==='castleQ'));});
test('castling forbidden through attacked square',()=>{const s=C.parseFen('r3k2r/8/8/8/8/5r2/8/R3K2R w KQkq - 0 1');const m=C.legalMoves(s);assert(!m.some(x=>x.flags==='castleK'));});
test('promotion generates all four promotion pieces',()=>{const s=C.parseFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');const m=C.legalMoves(s).filter(x=>x.from===C.squareIndex('a7')&&x.to===C.squareIndex('a8'));assert.deepEqual(m.map(x=>x.promotion).sort(),['b','n','q','r']);});
test('PGN import validates sequence',()=>{const s=C.importPgn('1. e4 e5 2. Nf3 Nc6 3. Bb5 a6');assert.deepEqual(s.uci,['e2e4','e7e5','g1f3','b8c6','f1b5','a7a6']);});
test('SAN move and UCI input are both accepted',()=>{const s=C.parseFen(C.START_FEN);assert.equal(C.uci(C.moveFromText(s,'e4')),'e2e4');assert.equal(C.uci(C.moveFromText(s,'d2d4')),'d2d4');});
test('threefold position state remains reversible through move list',()=>{let s=C.parseFen(C.START_FEN);for(const u of ['g1f3','g8f6','f3g1','f6g8','g1f3','g8f6','f3g1','f6g8'])s=C.pushState(s,C.moveFromText(s,u));assert.equal(s.uci.length,8);});
