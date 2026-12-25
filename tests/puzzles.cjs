const fs = require('node:fs'),
  vm = require('node:vm'),
  assert = require('node:assert');
const context = { assert, console, actions: {} };
vm.createContext(context);
for (const f of ['atlas', 'puzzles', 'studio'])
  vm.runInContext(fs.readFileSync(__dirname + '/../web/' + f + '.js', 'utf8'), context);
vm.runInContext(
  `
for(let seed=0;seed<100;seed++){
  for(let i=1;i<=32;i++){
    const steps=puzzle(i,seed);
    assert(steps.length>=2);
    for(let j=0;j<steps.length;j++){
      const s=steps[j];
      assert(s.choices.includes(s.answer));
      if(s.branch)s.branch(s.ok.at(-1));
    }
  }
}
const fixture=[5,3,8,2,4,6,9,null,null,null,null,null,7];
assert.deepStrictEqual(mirrored(mirrored(fixture)),fixture);
for(const x of fixture.filter(x=>x!==null)){
 const t=editTree(fixture.slice(),x,true);
 assert(analyze(t).bst);
 assert.deepStrictEqual(analyze(t).orders.in,analyze(fixture).orders.in.filter(y=>x!==y));
}
assert(analyze([1,2,2,3,4,4,3]).symmetric);
assert(!analyze([1,2,2,3,null,3]).symmetric);
assert.deepStrictEqual(puzzle(20)[1].ok,['C','D']);
assert.strictEqual(puzzle(32).length,7);
console.log("3200 个关卡实例与树操作校验通过");
`,
  context,
);
