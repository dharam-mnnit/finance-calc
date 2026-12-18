'use client';
import {useMemo,useState} from 'react';
import {topicFaqs} from '../lib/content';
import {RotateCcw,Download,Printer,Info} from 'lucide-react';
import {defs,defaults,validate,fieldError,type Result} from '../lib/engine';

const precision=(x:number,unit?:string)=>['quote','quote units','foreign units'].includes(unit||'')||(Math.abs(x)>0&&Math.abs(x)<.01)?8:2;
const format=(x:number,unit='₹')=>unit==='₹'
  ? new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:precision(x,unit)}).format(x)
  : x.toLocaleString('en-IN',{maximumFractionDigits:precision(x,unit)})+(unit==='%'?'%':unit?' '+unit:'');
const csvCell=(x:string|number)=>'"'+String(x).replaceAll('"','""')+'"';
const defaultStrings=(slug:string)=>Object.fromEntries(Object.entries(defaults(defs[slug])).map(([k,v])=>[k,String(v)]));

export function Calculator({slug}:{slug:string}){
 const d=defs[slug];
 const [values,setValues]=useState<Record<string,string>>(()=>defaultStrings(slug));
 const [showTable,setShowTable]=useState(false);
 const [showSchedule,setShowSchedule]=useState(false);
 const [selected,setSelected]=useState<number|null>(null);
 let result:Result|undefined;let error='';
 try{result=validate(d,Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v.trim()===''?NaN:Number(v)])));}
 catch(e){error=(e as Error).message}
 const series=result?.series||[];
 // Keep long loan schedules legible; every point remains available in the data table.
 const plotted=series.length<=24?series:Array.from({length:24},(_,i)=>series[Math.round(i*(series.length-1)/23)]);
 const max=Math.max(1,...plotted.map(s=>Math.abs(s.value)));
 const active=selected!==null?plotted[selected]:undefined;
 const sample=useMemo(()=>d.calculate(defaults(d)),[d]);
 const example=sample.metrics[0];
 function save(){
  if(!result)return;
  const rows:(string|number)[][]=[['Calculation', 'Value', 'Unit'],...result.metrics.map(m=>[m.label,m.value.toFixed(precision(m.value,m.unit)),m.unit??'INR']),[],['Period','Value','Unit'],...series.map(s=>[s.label,s.value.toFixed(precision(s.value,s.unit)),s.unit??'INR'])];
  if(result.textOutput)rows.splice(1,0,[result.textOutput.label,result.textOutput.value,'text']);
  if(result.schedule)rows.push([],['Month','Opening balance','Payment','Interest','Principal','Closing balance'],...result.schedule.map(s=>[s.month,s.opening.toFixed(2),s.payment.toFixed(2),s.interest.toFixed(2),s.principal.toFixed(2),s.closing.toFixed(2)]));
  const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=slug+'-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function change(key:string,value:string){setSelected(null);setValues(old=>({...old,[key]:value}));}
 return <>
 <div className="calculator-grid">
  <section className="input-panel">
   <div className="panel-heading"><h2>Your inputs</h2><button className="subtle-btn" onClick={()=>{setValues(defaultStrings(slug));setSelected(null)}}><RotateCcw size={16}/> Reset</button></div>
   {d.fields.map(f=>{const message=fieldError(f,values[f.key].trim()===''?NaN:Number(values[f.key]));return <div className="field" key={f.key}><label htmlFor={f.key}>{f.label}</label><div className="value-box"><input id={f.key} type="number" aria-invalid={Boolean(message)} aria-describedby={message?f.key+'-error':f.key+'-unit'} min={f.min} max={f.max} step="any" value={values[f.key]} onChange={e=>change(f.key,e.target.value)}/><span id={f.key+'-unit'}>{f.unit}</span></div>{message&&<p className="field-error" id={f.key+'-error'}>{message}</p>}
    {f.max<=100&&f.max>1&&!['exchange','sebi','stamp','sttb','stts','sttBuy','sttSell','broker'].includes(f.key)&&<input aria-label={f.label+' slider'} type="range" min={f.min} max={f.max} step={f.step} value={values[f.key].trim()!==''&&Number.isFinite(Number(values[f.key]))?Number(values[f.key]):f.min} onChange={e=>change(f.key,e.target.value)}/>}
   </div>})}
   <div className="input-note"><Info size={17}/><span>Results update as you enter values. Check the units shown beside each field.</span></div>
  </section>
  <section className="results-panel" aria-live="polite">
   <h2>Estimated results</h2>
   {error?<div className="error" role="alert">{error}</div>:result&&<>
    <div className={'main-result'+(result.textOutput?' text-result':'')}><p>{result.textOutput?.label??result.metrics[0].label}</p><strong>{result.textOutput?.value??format(result.metrics[0].value,result.metrics[0].unit)}</strong></div>
    <div className="metric-grid">{result.metrics.slice(result.textOutput?0:1).map((m,i)=><div key={m.label+i}><p>{m.label}</p><strong>{format(m.value,m.unit)}</strong></div>)}</div>
    {series.length>0&&<div className="chart-block">
     <h3>{series.length>3?'Result chart':'Result comparison'}</h3>
     {plotted.length<=4?<div className="comparison-chart">{plotted.map((s,i)=><button type="button" className="compare-row" key={s.label+i} aria-pressed={selected===i} onClick={()=>setSelected(i===selected?null:i)} title={s.label+': '+format(s.value,s.unit)}><span>{s.label}</span><strong>{format(s.value,s.unit)}</strong><span className="compare-track"><span style={{width:Math.max(0,Math.abs(s.value)/max*100)+'%',background:s.value<0?'#c05656':undefined}}/></span></button>)}</div>:
     <div className="bar-chart" aria-label="Interactive chart of calculation results">{plotted.map((s,i)=><div className="bar-group" key={s.label+i}><button type="button" aria-label={s.label+': '+format(s.value,s.unit)} title={s.label+': '+format(s.value,s.unit)} aria-pressed={selected===i} onClick={()=>setSelected(selected===i?null:i)} className={'bar '+(selected===i?'selected-bar':'')} style={{height:Math.max(1,Math.abs(s.value)/max*100)+'%',background:s.value<0?'#c05656':undefined}}/><span>{i===0||i===plotted.length-1||i%Math.ceil(plotted.length/4)===0?s.label.replace('Year ','Y').replace('Month ','M'):''}</span></div>)}</div>}
     {active&&<p className="chart-selection">{active.label}: <strong>{format(active.value,active.unit)}</strong></p>}
     {series.length>plotted.length&&<p className="muted chart-caption">Selected periods shown. All {series.length} entries are in the chart data.</p>}
     <button className="subtle-btn" aria-expanded={showTable} onClick={()=>setShowTable(x=>!x)}>{showTable?'Hide':'View'} chart data</button>
     {showTable&&<div className="table-scroll"><table><thead><tr><th scope="col">Period / category</th><th scope="col">Value</th></tr></thead><tbody>{series.map((s,i)=><tr key={s.label+i}><td>{s.label}</td><td>{format(s.value,s.unit)}</td></tr>)}</tbody></table></div>}
    </div>}
    {result.note&&<p className="input-note">{result.note}</p>}
    <div className="result-actions"><button className="secondary-btn" onClick={save}><Download size={16}/> CSV</button><button className="secondary-btn" onClick={()=>window.print()}><Printer size={16}/> Print / PDF</button></div>
   </>}
  </section>
 </div>
 {result?.schedule&&<section className="article schedule-panel"><div className="panel-heading"><h2>Monthly amortization schedule</h2><button className="subtle-btn" aria-expanded={showSchedule} onClick={()=>setShowSchedule(!showSchedule)}>{showSchedule?'Collapse':'Show all months'}</button></div><p>Opening balance, interest, principal repayment and closing balance for every instalment. CSV includes the entire schedule.</p><div className="table-scroll schedule-scroll"><table><thead><tr><th>Month</th><th>Opening</th><th>EMI</th><th>Interest</th><th>Principal</th><th>Closing</th></tr></thead><tbody>{(showSchedule?result.schedule:result.schedule.slice(0,12)).map(s=><tr key={s.month}><td>{s.month}</td><td>{format(s.opening)}</td><td>{format(s.payment)}</td><td>{format(s.interest)}</td><td>{format(s.principal)}</td><td>{format(s.closing)}</td></tr>)}</tbody></table></div></section>}
 <section className="article">
  <h2>How it works</h2><p>{d.description} Enter the values above to see your estimated result instantly. You can adjust inputs to compare alternative scenarios.</p>
  <h3>Formula</h3><div className="formula">{d.formula}</div>
  <h3>Assumptions and limitations</h3><p>{d.assumption}</p>{d.source&&<p><a href={d.source} target="_blank" rel="noopener noreferrer">Official or reference information ↗</a> · Verify applicable rules and rates before acting.</p>}
  <h3>Worked example</h3><p>With {d.fields.map(f=>f.label.toLowerCase()+' '+format(f.value,f.unit)).join('; ')}, the {(sample.textOutput?.label??example.label).toLowerCase()} is <strong>{sample.textOutput?.value??format(example.value,example.unit)}</strong>. Reset the inputs to reproduce this example.</p>
  <h2>Frequently asked questions</h2>{topicFaqs(slug).map(f=><details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
  <details><summary>What does this calculator estimate?</summary><p>{d.description} Its primary output is {(sample.textOutput?.label??example.label).toLowerCase()}.</p></details>
  <details><summary>Which assumptions affect the answer?</summary><p>{d.assumption}</p></details>
  <details><summary>Can I use the result as an official quote?</summary><p>No. This is an educational estimate. Actual terms, taxes, rates, rounding and eligibility can differ. Confirm details with the provider or qualified professional.</p></details>
  <details><summary>Does FinCalc store my inputs?</summary><p>No. Calculation inputs remain in the browser. Only calculator identifiers, theme and preferences may be saved locally when you use those features.</p></details>
 </section></>
}
