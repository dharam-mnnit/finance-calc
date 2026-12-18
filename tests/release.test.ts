import test from 'node:test';
import assert from 'node:assert/strict';
import {defs,validate,defaults,slabTax} from '../lib/engine';
import {tools,categories} from '../lib/catalog';
const close=(actual:number,expected:number)=>assert.ok(Math.abs(actual-expected)<=Math.max(1e-7,Math.abs(expected)*1e-9),`Expected ${expected}, received ${actual}`);
const result=(slug:string,overrides:Record<string,number>={})=>validate(defs[slug],{...defaults(defs[slug]),...overrides});
function finiteAndConsistent(slug:string,r:ReturnType<typeof result>){
 assert.ok(r.metrics.length>0,slug);
 for(const m of [...r.metrics,...(r.series||[])])assert.ok(Number.isFinite(m.value)&&m.label.trim(),slug);
 for(const row of r.schedule||[]){
  close(row.payment,row.interest+row.principal);
  close(row.opening-row.principal,row.closing);
  assert.ok(row.closing>=-1e-7);
 }
 if(r.textOutput)assert.ok(r.textOutput.value.trim());
}
// Independent reference scenarios across all 20 categories: expected values are computed
// directly from simple arithmetic / cash-flow identities, not from calculator helpers.
const benchmarks:{slug:string;input:Record<string,number>;expected:number[]}[]=[
 {slug:'sip',input:{monthly:1234,rate:0,years:3},expected:[44424,44424,0]},
 {slug:'emi',input:{principal:120000,rate:0,months:12},expected:[10000,0,120000]},
 {slug:'simple-interest',input:{principal:80000,rate:7.5,years:4},expected:[104000,80000,24000]},
 {slug:'fixed-deposit-fd',input:{principal:50000,rate:8,years:2,frequency:4},expected:[50000*1.02**8,50000,50000*(1.02**8-1)]},
 {slug:'ppf',input:{annual:50000,rate:0},expected:[750000,750000,0]},
 {slug:'income-tax',input:{salary:1500000,deductions:150000},expected:[97500,210600,113100,1425000]},
 {slug:'salary-hike',input:{salary:600000,hike:25},expected:[750000,62500,150000]},
 {slug:'retirement-4-rule',input:{principal:12000000,withdrawal:3,expense:40000},expected:[30000,360000,16000000,10000]},
 {slug:'stock-average-price',input:{q1:10,p1:100,q2:30,p2:200},expected:[175,7000,40]},
 {slug:'net-worth',input:{cash:10000,invest:90000,property:500000,otherAsset:0,loans:250000,cards:10000,otherDebt:40000},expected:[300000,600000,300000]},
 {slug:'credit-utilization',input:{limit1:100000,bal1:25000,limit2:50000,bal2:10000,limit3:0,bal3:0},expected:[35/150*100,150000,35000,115000]},
 {slug:'rental-yield',input:{price:3000000,purchaseCosts:0,rent:20000,vacancy:2,costs:20000},expected:[6,8,180000,240000]},
 {slug:'gross-profit-margin',input:{revenue:200000,cogs:150000},expected:[25,50000,150000]},
 {slug:'gst',input:{price:1180,rate:18,inclusive:1},expected:[1180,1000,180,90]},
 {slug:'real-interest-rate',input:{nominal:12,inflation:4,amount:10000},expected:[(1.12/1.04-1)*100,12,11200,11200/1.04]},
 {slug:'insurance-deductible',input:{claim:100000,excluded:10000,deductible:20000,copay:10,limit:500000},expected:[37000,63000,20000,7000]},
 {slug:'wedding-budget',input:{guests:100,catering:500,venue:50000,attire:0,services:0,other:0,buffer:5,budget:110000},expected:[105000,5000,5000]},
 {slug:'gold-purity-value',input:{weight:10,purity:750,quote:100000,ref:1000},expected:[75000,7.5,18,75]},
 {slug:'currency-converter',input:{amount:850,rate:85,reverse:1},expected:[10,850,85,1/85]},
 {slug:'google-adsense-revenue',input:{views:100000,rpm:40,costs:500},expected:[4000,48000,3500]},
 {slug:'percentage-difference',input:{a:60,b:100},expected:[50,40,80]},
 {slug:'cagr',input:{start:100,end:121,years:2},expected:[10,21,21]},
];
for(const b of benchmarks)test('known-answer: '+b.slug,()=>{const r=result(b.slug,b.input);b.expected.forEach((v,i)=>close(r.metrics[i].value,v));});
test('known-answer coverage of all 20 categories',()=>{assert.equal(new Set(benchmarks.map(x=>tools.find(t=>t.slug===x.slug)!.category)).size,categories.length);});
test('income tax year-specific slab and rebate reference cases',()=>{
 // AY 2026–27 normal-rate resident individual model; amounts are taxable income.
 close(slabTax(400000),0);close(slabTax(1200000),0);
 close(slabTax(1201000),1040); // marginal relief before 4% cess
 close(slabTax(1600000),124800);close(slabTax(2400000),312000);
 close(slabTax(500000,true),0);close(slabTax(1000000,true),117000);
});
test('loan schedule reconciles independently month by month',()=>{
 const p=240000,annual=12,n=24,rate=annual/1200;
 const expected=p*rate/(1-(1+rate)**(-n));
 const r=result('loan-amortization',{principal:p,rate:annual,months:n});
 close(r.metrics[0].value,expected);
 assert.equal(r.schedule!.length,n);let opening=p,interest=0,principal=0;
 for(const row of r.schedule!){close(row.opening,opening);close(row.interest,opening*rate);interest+=row.interest;principal+=row.principal;opening=row.closing;}
 close(opening,0);close(principal,p);close(r.metrics[1].value,interest);
});
test('IRR and XIRR discount to zero under stated timing',()=>{
 for(const slug of ['irr','xirr']){
  const v=defaults(defs[slug]),rate=result(slug).metrics[0].value/100;
  const times=slug==='irr'?[1,2,3]:[v.d1/365,v.d2/365,v.d3/365];
  const npv=-v.initial+[v.a,v.b,v.c].reduce((a,b,i)=>a+b/(1+rate)**times[i],0);
  assert.ok(Math.abs(npv)<0.001,slug+': '+npv);
 }
});
// Bounds are not necessarily valid combinations (debt-payment constraints, for example).
// Expected domain rejections must be deliberate Error messages; programmer/runtime errors fail.
const domainMessages=new Set([
 'A zero-limit card cannot have an entered balance in this model.',
 'Amount subject to withholding cannot exceed gross amount.',
 'Completed payments cannot exceed loan term.',
 'Current age must be below retirement age, which must be below final planning age.',
 'Deductions cannot exceed entered gross maturity benefit.',
 'Deductions cannot exceed gross wages.',
 'Deductions cannot exceed monthly salary.',
 'Deposit exceeds the modeled account limit.',
 'EMI is too low for a non-negative interest rate.',
 'Each active debt minimum must exceed its first-month interest.',
 'Enter strictly increasing whole-day offsets.',
 'Entry, stop and target must be ordered consistently with trade direction.',
 'Excluded expense cannot exceed total claim.',
 'For this long-trade model, stop must be below entry.',
 'Implied annual rate exceeds 100%.',
 'Monthly payment must exceed accrued interest.',
 'Municipal taxes above gross annual value are outside this model.',
 'New APY enrollment is not available for current or former income-tax payers under the modeled rule.',
 'Offer deductions cannot exceed gross compensation.',
 'Part-payment cannot exceed outstanding principal.',
 'Payment must cover interest and tax and reduce principal. Increase repayment.',
 'Payment must exceed monthly interest to repay the loan.',
 'Payoff exceeds the supported 1,200-month horizon. Increase repayment.',
 'Prior close must lie between high and low.',
 'Receipts must cover entered receipts split and expenses; losses are not supported.',
 'Receiver must receive a positive amount after fees.',
 'Residual must not exceed cost and elapsed years must not exceed useful life.',
 'Return is outside the supported range.',
 'Selling deductions cannot exceed sale proceeds in this model.',
 'Selling price must exceed variable cost to break even.',
 'Sender fee cannot exceed available INR.',
 'Served plus waived days cannot exceed required days.',
 'Target margin must be below 100%.',
 'Taxable income above ₹50 lakh requires surcharge calculation; outside this model.',
 'Term premium exceeds equal annual budget.',
 'Total deductions and excluded components must not exceed CTC.',
 'Use whole-day periods totaling 1 to 366 days.',
]);
const isDomainError=(err:unknown)=>err instanceof Error&&err.constructor===Error&&domainMessages.has(err.message);
let accepted=0,rejected=0;
for(const [slug,d] of Object.entries(defs)){
 test('boundary scenarios: '+slug,()=>{
  const base=defaults(d);
  for(const f of d.fields)for(const v of [f.min,f.max]){
   let r:ReturnType<typeof result>|undefined;
   try{r=result(slug,{...base,[f.key]:v});}catch(e){assert.ok(isDomainError(e),slug+' '+f.key+': '+String(e));rejected++;}
   if(r){finiteAndConsistent(slug,r);accepted++;}
  }
 });
}
test('full boundary run count and accepted results',()=>{assert.equal(accepted+rejected,Object.values(defs).reduce((n,d)=>n+d.fields.length*2,0));assert.ok(accepted>2000);console.log(`Boundary cases: ${accepted} accepted, ${rejected} deliberate domain rejections`);});
