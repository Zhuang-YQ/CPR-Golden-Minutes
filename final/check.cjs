const fs=require('fs'),vm=require('vm'),assert=require('assert');
let els={}, get=id=>els[id]??={style:{},classList:{add(){}},addEventListener(){},querySelectorAll(){return []}};
let ctx={window:{},document:{getElementById:get}};
vm.runInNewContext(fs.readFileSync('scenario.js','utf8').replaceAll('\r','').replace('  renderHome();\n  layer.', '  window.api={S,SCENARIOS,nodesFor,openScene,beginNode,choose,nextNode}; renderHome();\n  layer.'),ctx);
const {S,SCENARIOS,nodesFor,openScene,beginNode,choose,nextNode}=ctx.window.api;
for(let i=0;i<4;i++){
 const nodes=nodesFor(SCENARIOS[i]);assert.equal(nodes.length,11);
 for(let j=-1;j<3;j++){
 openScene(i);beginNode();
 function answer(n,ok){assert.equal(n.opts.filter(o=>o.ok).length,1);choose(n.opts.find(o=>o.ok===ok).k);assert(get('fbNextStep').textContent);nextNode()}
 nodes.forEach((n,k)=>{assert.equal(S.ni,k);answer(n,k!==j);if(k===j){assert(S.repair);answer(n.repair,false);assert(S.repair);answer(n.repair,true);assert(!S.repair)}});
 assert.equal(ctx.window.__DECISION.total,11);assert.equal(ctx.window.__DECISION.correct,j<0?11:10);
 }
 console.log(SCENARIOS[i].title,'4 paths OK')
}

