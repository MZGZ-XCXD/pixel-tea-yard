const assert=require('node:assert/strict')
const {log,serve}=require('../src/world')
const menu=require('../src/menu')
const workshop=require('../src/workshop')

// Long guest stories must still ring up each order after the starter stock runs out.
function supplyFor(s,k,n=3){
 const q=workshop.quote(s,k,0,n)
 if(q.cost)assert.ok(workshop.buy(s,k,0,n,log))
 assert.ok(workshop.finish(s,k,0,n))
}
function serveWithStock(s,k,...args){
 if(!menu.select(s,k))supplyFor(s,k)
 const sale=serve(s,k,...args)
 assert.ok(sale)
 return sale
}
module.exports={serveWithStock,supplyFor}
