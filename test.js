const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const nodes={}
const document={createElement(){return {querySelector(){return {}}}},getElementById:id=>nodes[id]??={add(){},value:id==='round'?113:12,selectedIndex:0,
 append(){},replaceChildren(){},insertRow(){return {insertCell(){return {}}}}}}
const ctx=vm.createContext({document,Option:class{}})
for(const f of ['labels','sales','history','app','model'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),ctx)
const run=s=>vm.runInContext(s,ctx)
assert.equal(run('selected.length'),214200)
assert.equal(run('csv().split("\\n").length'),214201)
assert(run('pred.every(x=>Number.isFinite(x)&&x>=0&&x<=20)'))
assert(Math.abs(run('Math.sqrt(valid.reduce((v,p,i)=>v+(p-actual[i][11])**2,0)/valid.length)-score'))<1e-6)
nodes.store.selectedIndex=1
nodes.store.onchange()
assert.equal(run('selected.length'),5100)
nodes.item.selectedIndex=1
nodes.item.onchange()
assert.equal(run('selected.length'),1)
assert(!nodes.graph.innerHTML.includes('NaN'))
assert(nodes.score.textContent.includes('0.91688'))
console.log(run('csv()'),nodes.evaluation.innerHTML)
