import test from 'node:test';
import assert from 'node:assert/strict';
import {defs,defaults,validate,annuity,emi,slabTax} from '../lib/engine';
import {categories,tools,liveTools} from '../lib/catalog';
const near=(a:number,b:number,tol=.01)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
test('catalog exactly 250 unique tools across 20 categories, 250 working definitions',()=>{assert.equal(categories.length,20);assert.equal(tools.length,250);assert.equal(new Set(tools.map(t=>t.slug)).size,250);assert.equal(liveTools.length,250);assert.equal(Object.keys(defs).length,250);assert.ok(liveTools.every(t=>t&&defs[t.slug]));});
for(const t of liveTools){test(t.name+' default and invalid input',()=>{const d=defs[t.slug];const v=defaults(d);const result=validate(d,v);assert.ok(result.metrics.length>=3);assert.throws(()=>validate(d,{...v,[d.fields[0].key]:NaN}));assert.throws(()=>validate(d,{...v,[d.fields[0].key]:d.fields[0].min-1}));});}
test('zero interest and known amortization',()=>{near(emi(120000,0,12),10000);near(emi(1000000,.09/12,120),12667.58);near(annuity(1000,0,12,true),12000);});
test('SIP, step-up, FD, RD checks',()=>{near(validate(defs.sip,{monthly:1000,rate:0,years:10}).metrics[0].value,120000);near(validate(defs['step-up-sip'],{monthly:1000,rate:0,years:2,step:10}).metrics[0].value,25200);near(validate(defs['fixed-deposit-fd'],{principal:100000,rate:10,years:2,frequency:1}).metrics[0].value,121000);near(validate(defs['recurring-deposit-rd'],{monthly:1000,rate:0,years:1}).metrics[0].value,12000);});
test('tax rebate and marginal relief; known ₹15L salary values',()=>{near(slabTax(1200000),0);near(slabTax(1201000),1040);near(slabTax(1425000),97500);near(slabTax(500000,true),0);});
test('GST inclusive and exclusive',()=>{near(validate(defs.gst,{price:118,rate:18,inclusive:1}).metrics[1].value,100);near(validate(defs.gst,{price:100,rate:18,inclusive:0}).metrics[0].value,118);});
test('prepayment saves interest and term',()=>{const v=defaults(defs['loan-prepayment']);let a=validate(defs['loan-prepayment'],v);assert.ok(a.metrics[0].value>0);assert.ok(a.metrics[1].value<v.months);near(validate(defs['loan-prepayment'],{...v,extra:0}).metrics[0].value,0);});
test('withdrawal cannot produce negative corpus',()=>{let r=validate(defs.swp,{principal:1000,monthly:500,rate:0,years:1});near(r.metrics[0].value,0);near(r.metrics[1].value,1000);});
test('SSA deposits only 15 years, grows for 21; PPF limit validation',()=>{let z=validate(defs['sukanya-samriddhi-yojana'],{annual:1000,rate:0});near(z.metrics[0].value,15000);assert.equal(z.series?.length,21);assert.throws(()=>validate(defs.ppf,{annual:150001,rate:7}));});
test('salary deductions cannot exceed CTC; stock weighted average',()=>{assert.throws(()=>validate(defs['ctc-to-in-hand-salary'],{ctc:1,employer:100,bonus:0,deductions:0,tax:0}));near(validate(defs['stock-average-price'],{q1:10,p1:100,q2:30,p2:200}).metrics[0].value,175);});
test('savings goal, zero rate',()=>{near(validate(defs['savings-goal'],{target:120000,balance:0,rate:0,years:1}).metrics[0].value,10000);});
test('gratuity rounding past six months',()=>{near(validate(defs.gratuity,{wage:26000,service:5,extra:6}).metrics[0].value,75000);near(validate(defs.gratuity,{wage:26000,service:5,extra:7}).metrics[0].value,90000);});
test('rent vs buy all cash zero growth and no ongoing expense',()=>{const z=validate(defs['rent-vs-buy'],{price:100000,down:100,mortgage:0,term:1,rent:0,rentGrowth:0,appreciation:0,return:0,maintenance:0,years:1});near(z.metrics[0].value,z.metrics[1].value);});

test('Phase 2 completes investment, banking and loan categories',()=>{
 for(const slug of ['investment','banking','loans'])assert.ok(categories.find(c=>c.slug===slug)!.tools.every(t=>t.live));
});
test('XIRR and IRR exact 10% one-period return; irregular date validation',()=>{
 near(validate(defs.irr,{initial:100000,a:110000,b:0,c:0}).metrics[0].value,10);
 near(validate(defs.xirr,{initial:100000,a:110000,b:0,c:0,d1:365,d2:730,d3:1095}).metrics[0].value,10);
 assert.throws(()=>validate(defs.xirr,{initial:100000,a:110000,b:0,c:0,d1:365,d2:365,d3:1095}));
 assert.throws(()=>validate(defs.irr,{initial:100000,a:0,b:0,c:0}));
 near(validate(defs.irr,{initial:100000,a:80000,b:0,c:0}).metrics[0].value,-20);
});
test('STP at zero return conserves principal and caps transfers',()=>{
 const z=validate(defs.stp,{principal:100000,transfer:10000,source:0,target:0,years:1});
 near(z.metrics[0].value,100000);near(z.metrics[1].value,0);near(z.metrics[2].value,100000);near(z.metrics[3].value,100000);
});
test('investment growth and goal, FV and PV at zero/positive return',()=>{
 near(validate(defs['investment-growth'],{principal:100000,contribution:10000,rate:0,years:2}).metrics[0].value,120000);
 near(validate(defs['investment-goal'],{target:121000,rate:10,years:2}).metrics[0].value,100000);
 near(validate(defs['future-value'],{principal:100000,annual:10000,rate:0,years:2}).metrics[0].value,120000);
 near(validate(defs['present-value'],{future:121000,rate:10,years:2}).metrics[0].value,100000);
});
test('real return and annualized return',()=>{
 near(validate(defs['inflation-adjusted-investment-return'],{principal:100000,rate:10,inflation:10,years:5}).metrics[0].value,0);
 near(validate(defs['annualized-return'],{initial:100000,final:121000,income:0,fees:0,years:2}).metrics[0].value,10);
 near(validate(defs['rule-of-72'],{rate:8,principal:100000}).metrics[0].value,9);
});
test('FD payout, penalty, senior premium and no-return comparison',()=>{
 near(validate(defs['monthly-interest-payout-fd'],{principal:120000,rate:10,years:2}).metrics[0].value,1000);
 const a=validate(defs['fd-premature-withdrawal'],{principal:100000,original:8,applicable:7,penalty:1,elapsed:12,frequency:1});
 near(a.metrics[0].value,106000);
 near(validate(defs['senior-citizen-fd'],{principal:100000,rate:7,years:1,frequency:1,premium:1}).metrics[0].value,108000);
 near(validate(defs['fd-vs-rd-comparison'],{monthly:10000,fd:0,rd:0,years:1}).metrics[3].value,0);
 near(validate(defs['fd-vs-sip-comparison'],{monthly:10000,fd:0,sip:0,years:1}).metrics[3].value,0);
});
test('daily account interest, APY, EAR',()=>{
 near(validate(defs['savings-account-interest'],{b1:100000,d1:365,b2:0,d2:0,rate:4}).metrics[0].value,4000);
 near(validate(defs['annual-percentage-yield-apy'],{principal:100000,rate:12,frequency:12}).metrics[0].value,(1.01**12-1)*100);
 near(validate(defs['effective-annual-interest-rate'],{principal:100000,periodic:1,frequency:12}).metrics[0].value,(1.01**12-1)*100);
});
test('education grace, collateral, eligibility and no capacity',()=>{
 near(validate(defs['education-loan-emi'],{principal:100000,rate:12,months:12,grace:12}).metrics[1].value,12000);
 near(validate(defs['gold-loan'],{value:100000,ltv:60,rate:12,months:12}).metrics[2].value,67200);
 near(validate(defs['loan-against-property'],{property:1000000,ltv:50,rate:0,months:10}).metrics[1].value,50000);
 near(validate(defs['loan-eligibility'],{income:100000,existing:0,limit:40,rate:0,months:12}).metrics[0].value,480000);
 near(validate(defs['personal-loan-eligibility'],{income:100000,existing:50000,limit:40,rate:0,months:12}).metrics[0].value,0);
});
test('zero and known loan interest rate, outstanding balance, tenure, negative amortization',()=>{
 near(validate(defs['loan-interest-rate'],{principal:120000,payment:10000,months:12}).metrics[0].value,0);
 near(validate(defs['loan-interest-rate'],{principal:500000,payment:emi(500000,.01,60),months:60}).metrics[0].value,12);
 near(validate(defs['outstanding-loan-balance'],{principal:120000,rate:0,months:12,paid:3}).metrics[0].value,90000);
 near(validate(defs['loan-tenure'],{principal:120000,rate:0,payment:10000}).metrics[0].value,12);
 assert.throws(()=>validate(defs['loan-tenure'],{principal:100000,rate:12,payment:1000}));
});
test('amortization schedule reconciles to total principal and interest',()=>{
 const a=validate(defs['loan-amortization'],{principal:500000,rate:10,months:60}),s=a.schedule!;
 assert.equal(s.length,60);near(s[59].closing,0);
 near(s.reduce((sum,x)=>sum+x.principal,0),500000);
 near(s.reduce((sum,x)=>sum+x.interest,0),a.metrics[1].value);
 near(s.reduce((sum,x)=>sum+x.payment,0),a.metrics[2].value);
});
test('immediate prepayment: zero, partial, full and invalid extra',()=>{
 const v={principal:500000,rate:10,months:60,extra:0};
 near(validate(defs['home-loan-prepayment'],v).metrics[0].value,0);
 assert.ok(validate(defs['home-loan-prepayment'],{...v,extra:100000}).metrics[0].value>0);
 near(validate(defs['home-loan-prepayment'],{...v,extra:500000}).metrics[1].value,0);
 assert.throws(()=>validate(defs['home-loan-prepayment'],{...v,extra:600000}));
});
test('transfer identical loan loses fee; flat rate equivalent; foreclosure simple',()=>{
 near(validate(defs['loan-balance-transfer'],{principal:500000,old:10,oldMonths:60,next:10,newMonths:60,fees:5000}).metrics[0].value,-5000);
 near(validate(defs['flat-vs-reducing-interest-rate'],{principal:100000,flat:0,months:12}).metrics[0].value,0);
 near(validate(defs['loan-foreclosure'],{principal:100000,rate:0,days:0,fee:2,tax:18,other:0}).metrics[0].value,102360);
});

test('Phase 3 completes government, tax and salary categories',()=>{for(const slug of ['government','tax','salary'])assert.ok(categories.find(c=>c.slug===slug)!.tools.every(t=>t.live));});
test('SCSS and MIS payouts and account ceiling',()=>{
 near(validate(defs['senior-citizen-savings-scheme'],{principal:1000000,rate:8}).metrics[0].value,20000);
 near(validate(defs['post-office-monthly-income-scheme'],{principal:600000,joint:0,rate:6}).metrics[0].value,3000);
 assert.throws(()=>validate(defs['post-office-monthly-income-scheme'],{principal:1000000,joint:0,rate:6}));
});
test('NSC and KVP maturity and time-deposit annual payout',()=>{
 near(validate(defs['national-savings-certificate'],{principal:100000,rate:10}).metrics[0].value,161051);
 near(validate(defs['kisan-vikas-patra'],{principal:100000,months:115}).metrics[0].value,200000);
 near(validate(defs['post-office-time-deposit'],{principal:100000,rate:8,years:5}).metrics[0].value,100000*(1.02**4-1));
 assert.throws(()=>validate(defs['post-office-time-deposit'],{principal:100000,rate:8,years:4}));
 near(validate(defs['post-office-rd'],{monthly:1000,rate:0}).metrics[0].value,60000);
});
test('APY contribution lookup, different tiers and eligibility',()=>{
 near(validate(defs['atal-pension-yojana'],{age:18,pension:1,taxpayer:0}).metrics[0].value,42);
 near(validate(defs['atal-pension-yojana'],{age:30,pension:5,taxpayer:0}).metrics[0].value,577);
 near(validate(defs['atal-pension-yojana'],{age:39,pension:5,taxpayer:0}).metrics[0].value,1318);
 assert.throws(()=>validate(defs['atal-pension-yojana'],{age:30,pension:5,taxpayer:1}));
 assert.throws(()=>validate(defs['atal-pension-yojana'],{age:30,pension:2.5,taxpayer:0}));
});
test('VPF at zero rate, EPS formula and SGB coupon on issue price',()=>{
 near(validate(defs.vpf,{balance:10000,monthly:1000,rate:0,years:1}).metrics[0].value,22000);
 near(validate(defs['employees-pension-scheme'],{salary:15000,service:28}).metrics[0].value,6000);
 near(validate(defs['sovereign-gold-bond-return'],{grams:10,issue:5000,paid:7000,redemption:8000,rate:2.5,years:8}).metrics[1].value,10000);
});
test('salary tax matches existing slab calculations, and senior old thresholds',()=>{
 near(validate(defs['salary-income-tax'],{gross:1275000,deductions:0,old:0}).metrics[0].value,0);
 near(validate(defs['old-vs-new-tax-regime'],{gross:1500000,deductions:150000}).metrics[0].value,97500);
 near(validate(defs['income-tax-for-senior-citizens'],{gross:650000,deductions:0,age:65,other:0}).metrics[1].value,31200);
 near(validate(defs['income-tax-for-senior-citizens'],{gross:650000,deductions:0,age:85,other:0}).metrics[1].value,20800);
});
test('HRA city/period and zero eligible rent',()=>{
 const v={salary:50000,hra:20000,rent:18000,metro:0,months:12};
 near(validate(defs['hra-exemption'],v).metrics[0].value,156000);
 near(validate(defs['hra-exemption'],{...v,rent:0}).metrics[0].value,0);
 assert.throws(()=>validate(defs['hra-exemption'],{...v,metro:.5}));
});
test('80C cap, 80D separate ceilings, home tax benefit',()=>{
 near(validate(defs['section-80c-tax-savings'],{income:1000000,existing:120000,additional:100000}).metrics[0].value,30000);
 near(validate(defs['section-80d-deduction'],{income:1000000,family:40000,familySenior:0,parents:70000,parentsSenior:1}).metrics[0].value,75000);
 near(validate(defs['home-loan-tax-benefit'],{income:1000000,interest:250000,higher:1,principal:150000,existing:100000}).metrics[0].value,250000);
 near(validate(defs['standard-deduction'],{gross:20000}).metrics[0].value,20000);
});
test('presumptive professional and business minimum, threshold validation',()=>{
 const v={receipts:1000000,expenses:900000,cashReceipts:0,presumptive:1,other:0,old:0,deduction:0};
 near(validate(defs['income-tax-for-freelancers'],v).metrics[1].value,500000);
 near(validate(defs['income-tax-for-businesses'],{...v,expenses:980000,cashReceipts:50000}).metrics[1].value,61000);
 assert.throws(()=>validate(defs['income-tax-for-freelancers'],{...v,receipts:8000000}));
});
test('TDS/TCS, advance tax threshold, presumptive and ordinary schedule',()=>{
 near(validate(defs.tds,{gross:100000,base:50000,rate:10}).metrics[0].value,5000);
 near(validate(defs.tcs,{gross:100000,base:50000,rate:10}).metrics[1].value,105000);
 const v={liability:100000,credits:0,paid:0,presumptive:0,exempt:0};
 near(validate(defs['advance-tax'],v).metrics[2].value,15000);
 near(validate(defs['advance-tax'],{...v,presumptive:1}).metrics[2].value,0);
 near(validate(defs['advance-tax'],{...v,liability:9999}).metrics[0].value,0);
});
test('equity capital gains taxes and annual LTCG threshold shared',()=>{
 const v={purchase:100000,sale:300000,expenses:0};
 near(validate(defs['short-term-capital-gains-tax'],v).metrics[0].value,41600);
 near(validate(defs['long-term-capital-gains-tax'],{...v,prior:0}).metrics[0].value,9750);
 near(validate(defs['mutual-fund-tax'],{...v,long:1,prior:125000}).metrics[0].value,26000);
 near(validate(defs['short-term-capital-gains-tax'],{...v,sale:50000}).metrics[0].value,0);
});
test('rental, FD incremental tax and refund',()=>{
 const a=validate(defs['rental-income-tax'],{rent:360000,municipal:20000,interest:100000,income:0,old:0});
 near(a.metrics[0].value,138000);
 near(validate(defs['fd-interest-tax'],{income:1500000,interest:100000,old:0}).metrics[0].value,15600);
 near(validate(defs['income-tax-refund-estimator'],{liability:100000,tds:120000,tcs:0,advance:0,self:0}).metrics[0].value,20000);
});
test('gross net, bonus, increment and overtime',()=>{
 near(validate(defs['gross-to-net-salary'],{gross:100000,pf:2000,pt:200,tds:5000,other:800}).metrics[0].value,92000);
 near(validate(defs['salary-increment-percentage'],{old:1000000,next:1200000}).metrics[0].value,20);
 near(validate(defs.bonus,{pay:1000000,target:10,achievement:80}).metrics[0].value,80000);
 near(validate(defs['overtime-pay'],{hourly:200,hours:10,multiplier:2}).metrics[0].value,4000);
});
test('salary conversions, daily wages, leave and buyout',()=>{
 near(validate(defs['hourly-to-monthly-salary'],{hourly:100,hours:40,weeks:48}).metrics[0].value,16000);
 near(validate(defs['monthly-to-annual-salary'],{monthly:50000,months:12,bonus:10000}).metrics[0].value,610000);
 near(validate(defs['annual-to-hourly-salary'],{annual:240000,weeks:48,hours:40}).metrics[0].value,125);
 near(validate(defs['daily-wage'],{daily:1000,days:20,deductions:1000}).metrics[0].value,19000);
 near(validate(defs['leave-encashment'],{salary:30000,divisor:30,leave:15}).metrics[0].value,15000);
 near(validate(defs['notice-period-buyout'],{salary:60000,divisor:30,required:60,served:30,waived:10}).metrics[0].value,40000);
});
test('job offer comparison and full and final settlement',()=>{
 near(validate(defs['job-offer-salary-comparison'],{a:1000000,ab:0,ad:100000,b:1200000,bb:100000,bd:150000}).metrics[2].value,250000);
 near(validate(defs['full-and-final-settlement'],{wages:50000,leave:10000,bonus:5000,gratuity:0,reimbursement:0,recovery:20000,deductions:5000}).metrics[0].value,40000);
});

const p4=(slug:string,overrides:Record<string,number>={})=>validate(defs[slug],{...defaults(defs[slug]),...overrides}).metrics.map(x=>x.value);
test('Phase 4 completes retirement, stock market, personal finance and debt categories',()=>{
 for(const slug of ['retirement','stocks','personal','debt'])assert.ok(categories.find(c=>c.slug===slug)!.tools.every(t=>t.live));
});
test('retirement corpus zero rates, early retirement timeline and invalid age order',()=>{
 near(p4('retirement-corpus',{expense:1000,inflation:0,rate:0,years:10})[0],120000);
 near(p4('early-retirement',{age:35,retire:45,end:55,expense:1000,assets:0,inflation:0,rate:0,post:0})[0],1000);
 assert.throws(()=>p4('early-retirement',{age:50,retire:45}));
});
test('finite annuity at zero and negative returns; retirement withdrawal depletion',()=>{
 near(p4('annuity',{principal:120000,rate:0,years:1})[0],10000);
 assert.ok(p4('annuity',{principal:120000,rate:-10,years:1})[0]<10000);
 const w=p4('retirement-withdrawal',{principal:1000,withdrawal:100,rate:0,inflation:0,years:1});
 near(w[0],0);near(w[1],1000);near(w[2],200);near(w[3],10);
});
test('intraday brokerage with only STT and zero charges elsewhere',()=>{
 const z=p4('intraday-brokerage',{buy:100,sell:110,qty:100,broker:0,cap:0,flat:0,sttBuy:0,sttSell:.025,exchange:0,sebi:0,stamp:0,gst:0,other:0});
 near(z[0],997.25);near(z[1],2.75);near(z[2],1000);
});
test('position sizing and risk/reward direction checks',()=>{
 near(p4('position-sizing',{capital:100000,risk:1,entry:200,stop:190,cost:0})[0],100);
 assert.throws(()=>p4('position-sizing',{entry:100,stop:100}));
 near(p4('risk-reward-ratio',{entry:100,stop:90,target:120,short:0})[0],2);
 near(p4('risk-reward-ratio',{entry:100,stop:110,target:80,short:1})[0],2);
 assert.throws(()=>p4('risk-reward-ratio',{entry:100,stop:90,target:120,short:1}));
});
test('classic pivot and dividend yield',()=>{
 const p=p4('pivot-point',{high:120,low:80,close:100});near(p[0],100);near(p[1],120);near(p[2],80);
 assert.throws(()=>p4('pivot-point',{high:120,low:80,close:130}));
 const div=p4('dividend-yield',{price:100,dividend:5,qty:100});near(div[0],5);near(div[1],500);
});
test('option payoff for long call, long put and short call with fees',()=>{
 const v={strike:100,premium:10,expiry:120,qty:10,put:0,short:0,fees:5};
 const long=p4('options-payoff',v);near(long[0],95);near(long[3],110.5);
 near(p4('options-payoff',{...v,short:1})[0],-105);
 const put=p4('options-payoff',{...v,expiry:80,put:1});near(put[0],95);near(put[3],89.5);
});
test('monthly savings supports deficits and annualization',()=>{
 const a=p4('monthly-savings',{income:100000,living:60000,debt:50000,other:0});near(a[0],-10000);near(a[1],-120000);near(a[2],-10);
});
test('net worth supports negative equity',()=>{
 const a=p4('net-worth',{cash:100,invest:0,property:100,otherAsset:0,loans:300,cards:50,otherDebt:0});near(a[0],-150);near(a[1],200);near(a[2],350);
});
test('card minimum payment covers interest and tax, fixed payoff rejects non-amortization',()=>{
 near(p4('credit-card-minimum-payment',{principal:100000,rate:36,tax:18,min:5,floor:500})[0],8540);
 const a=p4('credit-card-payoff',{principal:120000,rate:0,tax:0,payment:10000});near(a[0],12);near(a[3],120000);
 assert.throws(()=>p4('credit-card-payoff',{principal:100000,rate:36,tax:18,payment:3540}));
});
test('debt strategies roll unused payments, clear zero-rate balances exactly',()=>{
 const a={p1:1000,r1:0,min1:100,p2:2000,r2:0,min2:100,p3:0,r3:0,min3:0,extra:300};
 for(const slug of ['debt-snowball','debt-avalanche']){const m=p4(slug,a);near(m[0],6);near(m[1],0);near(m[2],3000);}
 assert.throws(()=>p4('debt-avalanche',{...a,p1:0,p2:0}));
});
test('debt free date correctly rolls across calendar year',()=>{
 const a=p4('debt-free-date',{principal:12000,rate:0,payment:1000,startYear:2027,startMonth:2});near(a[0],12);near(a[1],2028);near(a[2],1);near(a[3],0);
});
test('credit utilization is weighted, requires a positive limit',()=>{
 near(p4('credit-utilization',{limit1:100000,bal1:20000,limit2:150000,bal2:45000,limit3:0,bal3:0})[0],26);
 assert.throws(()=>p4('credit-utilization',{limit3:0,bal3:1}));
 assert.throws(()=>p4('credit-utilization',{limit1:0,limit2:0,limit3:0,bal1:0,bal2:0,bal3:0}));
});

const p5=(slug:string,overrides:Record<string,number>={})=>validate(defs[slug],{...defaults(defs[slug]),...overrides}).metrics.map(x=>x.value);
test('Phase 5 completes property, business, GST and inflation categories',()=>{
 for(const slug of ['property','business','gst','inflation'])assert.ok(categories.find(c=>c.slug===slug)!.tools.every(t=>t.live));
});
test('property return includes acquisition, holding and selling costs, supports losses',()=>{
 const v={price:100000,acquire:10000,sale:150000,sellFee:10,rent:10000,holding:5000,years:1};
 const a=p5('property-investment-return',v);near(a[0],30000);near(a[1],30000/110000*100);near(a[2],a[1]);
 const b=p5('land-investment-return',{...v,sale:0,rent:0,holding:1000});near(b[0],-111000);near(b[1],-111000/110000*100);
});
test('rental yield accounts for vacancy, expenses and acquisition fees',()=>{
 const a=p5('rental-yield',{price:900000,purchaseCosts:100000,rent:10000,vacancy:2,costs:20000});near(a[0],8);near(a[1],12);near(a[2],80000);
});
test('stamp duty uses greater valuation and registration applies cap',()=>{
 const a=p5('stamp-duty',{price:100000,assessed:120000,rate:5,cap:4000,fixed:500});near(a[0],4500);near(a[1],120000);
 near(p5('property-registration-charges',{price:120000,assessed:100000,rate:1,cap:0,fixed:0})[0],1200);
});
test('construction contingency excludes land, property tax rebate floor',()=>{
 const a=p5('house-construction-cost',{area:1000,rate:2000,land:1000000,extras:100000,contingency:10});near(a[0],3310000);
 near(p5('property-tax-estimator',{base:10000,rate:10,levies:100,rebate:2000})[0],0);
});
test('home affordability zero interest and binding down payment constraint',()=>{
 const v={income:100000,allocation:40,existing:10000,cash:100000,down:20,rate:0,months:12};
 near(p5('home-affordability',v)[0],460000);near(p5('home-affordability',{...v,cash:50000})[0],250000);
 near(p5('home-affordability',{...v,allocation:0})[0],100000);
});
test('rent escalation timing and cumulative rent',()=>{
 const a=p5('rent-increase',{rent:10000,rate:10,years:2});near(a[0],11000);near(a[1],252000);
});
test('capital gains comparison only when enabled; losses produce no tax',()=>{
 const v={sale:1500000,cost:1000000,improvement:0,transfer:0,relief:0,rate:12.5,eligible:0,indexed:1400000,oldRelief:0,oldRate:20,surcharge:0,cess:4};
 near(p5('real-estate-capital-gains',v)[0],65000);near(p5('real-estate-capital-gains',{...v,eligible:1})[0],20800);
 near(p5('real-estate-capital-gains',{...v,sale:500000})[0],0);
 assert.throws(()=>p5('real-estate-capital-gains',{...v,eligible:.5}));
});
test('profit, margin, markup and rounded break-even',()=>{
 near(p5('profit',{revenue:1000,cogs:400,opex:200,other:100,tax:50})[0],250);
 near(p5('gross-profit-margin',{revenue:1000,cogs:400})[0],60);
 near(p5('net-profit-margin',{revenue:1000,expenses:1250})[0],-25);
 const a=p5('markup',{cost:100,price:125});near(a[0],25);near(a[1],20);
 near(p5('break-even-point',{fixed:100,price:15,variable:6})[0],12);
 assert.throws(()=>p5('break-even-point',{price:10,variable:10}));
});
test('valuation and indirect operating cash flow calculations',()=>{
 near(p5('business-valuation',{ebitda:100000,multiple:5,debt:80000,cash:30000})[0],450000);
 near(p5('operating-cash-flow',{net:100000,noncash:20000,adjust:-5000,assets:10000,liabilities:15000})[0],120000);
});
test('straight-line and reducing depreciation, no below residual',()=>{
 const v={cost:100000,residual:10000,life:3,elapsed:2,method:0,rate:50};
 near(p5('depreciation',v)[0],40000);near(p5('depreciation',{...v,method:1})[0],25000);
 near(p5('depreciation',{...v,method:1,elapsed:3})[0],10000);assert.throws(()=>p5('depreciation',{...v,elapsed:4}));
});
test('inventory turnover and financial return ratios',()=>{
 const a=p5('inventory-turnover',{cogs:100000,opening:10000,closing:30000,days:365});near(a[0],5);near(a[1],73);
 near(p5('return-on-equity',{net:10000,opening:80000,closing:120000})[0],10);
 near(p5('return-on-capital-employed',{profit:15000,opening:100000,closing:200000})[0],10);
 assert.throws(()=>p5('return-on-assets',{opening:0,closing:0}));
});
test('GST inclusive, exclusive, intra and inter-state calculations',()=>{
 near(p5('gst-inclusive-price',{price:1180,rate:18})[0],1000);
 near(p5('gst-exclusive-price',{price:1000,rate:18})[0],1180);
 const a=p5('cgst-sgst-and-igst',{base:1000,rate:18,inter:0});near(a[0],180);near(a[1],90);near(a[2],90);near(a[3],0);
 const b=p5('cgst-sgst-and-igst',{base:1000,rate:18,inter:1});near(b[1],0);near(b[2],0);near(b[3],180);
});
test('ITC respects head restrictions and conserves balances',()=>{
 const a=p5('input-tax-credit',{outI:0,outC:100,outS:100,inI:50,inC:150,inS:0});
 near(a[0],50);near(a[1],150);near(a[2],50);near(a[4],0);near(a[5],50);near(a[7],50);
 const b=p5('input-tax-credit',{outI:150,outC:100,outS:100,inI:100,inC:130,inS:140});
 near(b[0],0);near(b[1],350);near(b[2],20);near(b[8],20);
 const c=p5('input-tax-credit',{outI:0,outC:0,outS:100,inI:0,inC:100,inS:0});near(c[0],100);near(c[2],100);
});
test('GST late fee caps apply independently and zero days produce zero',()=>{
 const a=p5('gst-late-fee',{days:100,dailyC:25,dailyS:10,capC:1000,capS:500});near(a[0],1500);near(a[1],1000);near(a[2],500);
 near(p5('gst-late-fee',{days:0})[0],0);
});
test('discount, selling margin versus markup and wholesale tax',()=>{
 near(p5('discount',{price:1000,discount:10,tax:18})[0],1062);
 near(p5('selling-price',{cost:100,markup:0,target:20,tax:0})[0],125);
 near(p5('selling-price',{cost:100,markup:1,target:20,tax:0})[0],120);
 assert.throws(()=>p5('selling-price',{markup:0,target:100}));
 near(p5('wholesale-price',{qty:10,unit:100,discount:10,freight:100,tax:18})[0],1180);
 assert.throws(()=>p5('wholesale-price',{qty:2.5}));
});
test('inflation compound future cost and purchasing power',()=>{
 near(p5('future-cost',{amount:100000,inflation:10,years:2})[0],121000);
 near(p5('purchasing-power',{amount:121000,inflation:10,years:2})[0],100000);
 near(p5('future-cost',{amount:100000,inflation:-10,years:2})[0],81000);
});
test('Fisher exact real return, real salary and currency depreciation',()=>{
 near(p5('real-interest-rate',{nominal:10,inflation:5})[0],(1.1/1.05-1)*100);
 near(p5('real-salary-growth',{old:100000,new:121000,inflation:10,years:2})[0],0);
 near(p5('currency-depreciation',{start:80,end:100})[0],20);
 near(p5('currency-depreciation',{start:80,end:100})[1],25);
});
test('CPI fixed basket and inflation adjusted salary',()=>{
 const a=p5('consumer-price-index',{baseCost:10000,currentCost:12000,baseIndex:100,prior:110});near(a[0],120);near(a[1],(120/110-1)*100);
 near(p5('inflation-adjusted-salary',{salary:100000,inflation:10,increment:10,years:2})[0],121000);
 near(p5('inflation-adjusted-salary',{salary:100000,inflation:10,increment:10,years:2})[2],100000);
});

const p6=(slug:string,overrides:Record<string,number>={})=>validate(defs[slug],{...defaults(defs[slug]),...overrides});
const v6=(slug:string,overrides:Record<string,number>={})=>p6(slug,overrides).metrics.map(x=>x.value);
test('Phase 6 completes all 20 categories, no planned entries',()=>{
 assert.ok(categories.every(c=>c.tools.every(t=>t.live)));
 assert.equal(new Set(liveTools.map(t=>t.slug)).size,250);
});
test('term coverage zero discount and inflation, existing resources and zero gap',()=>{
 const a={monthly:1000,inflation:0,discount:0,years:10,debts:20000,goals:10000,assets:10000,cover:20000};
 near(v6('term-insurance-coverage',a)[0],120000);
 near(v6('term-insurance-coverage',{...a,cover:200000})[0],0);
});
test('life capital needs and human life value',()=>{
 near(v6('life-insurance-needs',{debt:100,immediate:100,education:100,reserve:100,other:100,assets:100,cover:200})[0],200);
 near(v6('human-life-value',{income:100000,personal:20000,growth:0,discount:0,years:5})[0],400000);
});
test('health scenario and premium budget allocations',()=>{
 near(v6('health-insurance-coverage-estimator',{hospital:100000,inflation:0,years:1,extras:20000,contingency:10,savings:10000,usable:100000})[0],22000);
 near(v6('insurance-premium-budget',{income:100000,allocation:5,life:10000,health:20000,motor:5000,other:5000})[2],20000);
});
test('deductible before copay, policy cap and excluded expense validation',()=>{
 const a={claim:100000,excluded:10000,deductible:20000,copay:10,limit:50000};
 const m=v6('insurance-deductible',a);near(m[0],50000);near(m[1],50000);near(m[2],20000);near(m[3],7000);near(m[4],13000);
 near(v6('insurance-deductible',{...a,deductible:100000})[1],0);
 assert.throws(()=>v6('insurance-deductible',{...a,excluded:100001}));
});
test('insurance maturity and equal-budget comparison',()=>{
 near(v6('insurance-maturity-value-estimator',{base:1000,vested:200,future:300,deduct:100,premium:100,term:10})[0],1400);
 const a={budget:12000,term:2000,maturity:50000,rate:0,years:5};
 near(v6('insurance-vs-investment-comparison',a)[0],50000);
 assert.throws(()=>v6('insurance-vs-investment-comparison',{...a,term:13000}));
});
test('future family goals zero returns, already funded and education inflation',()=>{
 for(const slug of ['child-education-planning','child-marriage-savings','family-financial-goal','vacation-savings']){
  near(v6(slug,{cost:120000,inflation:0,saved:0,rate:0,years:10})[0],1000);
  near(v6(slug,{cost:120000,inflation:0,saved:120000,rate:0,years:10})[0],0);
 }
 near(v6('higher-education-cost',{tuition:100000,living:50000,one:10000,inflation:10,wait:1,duration:2})[0],357500);
});
test('wedding budget includes guests, contingency and validates integer count',()=>{
 const a={guests:100,catering:1000,venue:50000,attire:20000,services:10000,other:20000,buffer:10,budget:250000};
 near(v6('wedding-budget',a)[0],220000);near(v6('wedding-budget',a)[1],30000);
 assert.throws(()=>v6('wedding-budget',{...a,guests:1.5}));
});
test('gold and silver quote weight conversion, purity ratio and jewellery GST',()=>{
 near(v6('gold-price',{quote:100000,weight:10,purity:916,ref:999,fees:0,tax:0})[1],100000*916/999);
 near(v6('silver-price',{quote:100000,weight:100,purity:999,ref:999,fees:0,tax:0})[1],10000);
 near(v6('gold-jewellery-cost',{quote:100000,weight:10,purity:999,ref:999,making:10,fixed:0,other:0,tax:3})[0],113300);
 near(v6('gold-purity-value',{quote:100000,weight:10,purity:916,ref:999})[1],9.16);
});
test('gold investment zero real return with matching appreciation and inflation',()=>{
 near(v6('gold-investment-return',{purchase:100000,entry:0,sale:121000,exit:0,inflation:10,years:2})[3],0);
 assert.throws(()=>v6('gold-investment-return',{sale:100,exit:200}));
});
test('currency conversion both directions and FX profit',()=>{
 near(v6('currency-converter',{amount:10,rate:85,reverse:0})[0],850);
 near(v6('currency-converter',{amount:850,rate:85,reverse:1})[0],10);
 assert.throws(()=>v6('currency-converter',{reverse:.5}));
 near(v6('foreign-exchange-profit',{qty:100,buy:80,sell:85,entry:20,exit:30})[0],450);
});
test('remittance effective cost uses provider and reference quote',()=>{
 const a={amount:10000,sender:100,provider:99,reference:90,receiver:10};
 near(v6('international-money-transfer-cost',a)[0],90);
 near(v6('international-money-transfer-cost',a)[1],1900);
 assert.throws(()=>v6('international-money-transfer-cost',{...a,receiver:101}));
});
test('foreign salary comparison and pip value',()=>{
 near(v6('international-salary-comparison',{india:100000,indiaCost:60000,overseas:5000,foreignCost:4000,rate:85})[2],45000);
 const a=v6('forex-pip-value',{units:10000,pip:.0001,rate:85,move:-20});
 near(a[0],85);near(a[1],1);near(a[2],-1700);
});
test('freelance fees grossed up to cover target rather than subtracted',()=>{
 near(v6('freelance-hourly-rate',{income:70000,overhead:20000,hours:100,fee:10})[0],1000);
 near(v6('freelance-project-pricing',{hours:10,rate:1000,expenses:0,buffer:10,fee:0})[0],11000);
});
test('AdSense and YouTube RPM estimate from views with no double share',()=>{
 for(const slug of ['google-adsense-revenue','youtube-revenue']){
  const a=v6(slug,{views:100000,rpm:50,costs:1000});near(a[0],5000);near(a[1],60000);near(a[2],4000);
  assert.throws(()=>v6(slug,{views:0.5}));
 }
});
test('affiliate funnel approval and costs',()=>{
 const a=v6('affiliate-marketing-income',{visits:10000,ctr:10,conversion:10,approval:50,aov:1000,commission:5,costs:1000});
 near(a[0],2500);near(a[1],1500);near(a[2],50);
});
test('e-commerce and marketplace profit include fees, costs and overhead',()=>{
 for(const slug of ['e-commerce-profit','amazon-seller-profit']){
  const a=v6(slug,{price:1000,cost:500,fee:10,closing:20,shipping:70,other:80,orders:100,overhead:5000});
  near(a[0],18000);near(a[1],230);
 }
});
test('SaaS monthly churn and net customer additions',()=>{
 const a=v6('saas-revenue',{customers:100,new:20,churn:10,price:100,variable:10,fixed:1000,months:2});
 near(a[2],119);near(a[0],11900);near(a[1],142800);near(a[3],9710);
});
test('percentage changes, symmetric difference, ratio simplification',()=>{
 near(v6('percentage',{base:100,percent:20})[0],20);
 near(v6('percentage-increase',{original:100,new:125})[0],25);
 near(v6('percentage-decrease',{original:100,new:75})[0],25);
 near(v6('percentage-difference',{a:80,b:120})[0],40);
 assert.throws(()=>v6('percentage-difference',{a:0,b:0}));
 assert.equal(p6('ratio',{a:24,b:36}).textOutput?.value,'2:3');
 assert.equal(p6('ratio',{a:0,b:36}).textOutput?.value,'0:1');
 assert.throws(()=>v6('ratio',{a:0,b:0}));
});
test('Indian number words preserve lakh/crore, paise, negatives and half-paisa rounding',()=>{
 const words=(amount:number)=>p6('financial-number-to-words-converter',{amount}).textOutput?.value;
 assert.equal(words(12345678.91),'one crore twenty three lakh forty five thousand six hundred seventy eight rupees and ninety one paise only');
 assert.equal(words(0),'zero rupees only');
 assert.equal(words(1.005),'one rupee and one paisa only');
 assert.equal(words(-1.005),'minus one rupee and one paisa only');
 assert.equal(words(999.995),'one thousand rupees only');
 assert.equal(words(.00000001),'zero rupees only');
 assert.equal(words(10000000000),'one thousand crore rupees only');
 near(v6('financial-number-to-words-converter',{amount:1.005})[2],1);
});
