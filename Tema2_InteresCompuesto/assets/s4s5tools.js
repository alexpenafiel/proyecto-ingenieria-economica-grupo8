(()=>{
 const fmt=x=>Number(x).toLocaleString('es-EC',{maximumFractionDigits:8});
 const money=x=>Number(x).toLocaleString('es-EC',{style:'currency',currency:'USD',maximumFractionDigits:2});
 const rateBtn=document.getElementById('calcRates');
 if(rateBtn) rateBtn.onclick=()=>{
  const type=document.getElementById('rateInputType').value,val=Number(document.getElementById('rateInput').value)/100,m=Number(document.getElementById('rateM').value);
  const out=document.getElementById('rateResult'),steps=document.getElementById('rateSteps');
  if(!(val>=0&&m>0)){out.textContent='Ingrese una tasa válida y una frecuencia positiva.';return;}
  let ip,ea,j;
  if(type==='nominal'){j=val;ip=val/m;ea=Math.pow(1+ip,m)-1;}
  else if(type==='effective'){ea=val;ip=Math.pow(1+ea,1/m)-1;j=ip*m;}
  else {ip=val;ea=Math.pow(1+ip,m)-1;j=ip*m;}
  out.innerHTML=`<strong>Tasa periódica: ${fmt(ip*100)}% · Nominal anual equivalente: ${fmt(j*100)}% · Efectiva anual: ${fmt(ea*100)}%</strong>`;
  steps.textContent=type==='nominal'?`Entrada: nominal anual j=${fmt(val*100)}%; m=${m}
Tasa periódica: i=j/m=${fmt(val)}/${m}=${fmt(ip)} (${fmt(ip*100)}%)
Tasa efectiva anual: ie=(1+i)^m−1=${fmt(ea)} (${fmt(ea*100)}%)
Resultado: periódica ${fmt(ip*100)}%, efectiva anual ${fmt(ea*100)}%.`:type==='effective'?`Entrada: efectiva anual=${fmt(ea*100)}%; m=${m}
Tasa por período: ip=(1+ie)^(1/m)−1=${fmt(ip)} (${fmt(ip*100)}%)
Nominal equivalente: j=ip×m=${fmt(j)} (${fmt(j*100)}%)
Resultado: periódica ${fmt(ip*100)}%, nominal equivalente ${fmt(j*100)}%.`:`Entrada: tasa efectiva por período=${fmt(ip*100)}%; m=${m}
Tasa efectiva anual: ie=(1+i)^m−1=${fmt(ea)} (${fmt(ea*100)}%)
Nominal equivalente: j=i×m=${fmt(j)} (${fmt(j*100)}%)
Resultado: tasa por período ${fmt(ip*100)}%, efectiva anual ${fmt(ea*100)}%.`;
 };
 const eqType=document.getElementById('eqRateType'),eqLabel=document.getElementById('eqRateLabel');
 function updateEqRateLabel(){if(eqType&&eqLabel){eqLabel.textContent=eqType.value==='nominal'?'Tasa nominal anual (%)':eqType.value==='periodic'?'Tasa efectiva por período (%)':'Tasa efectiva anual (%)';}}
 if(eqType){eqType.onchange=updateEqRateLabel;updateEqRateLabel();}
 const body=document.getElementById('eqRows');
 function row(v=1000,p=0){const tr=document.createElement('tr');tr.innerHTML=`<td><input class="eqval" type="number" step="any" value="${v}" aria-label="Valor del flujo"></td><td><input class="eqperiod" type="number" step="any" value="${p}" aria-label="Período del flujo"></td><td><button class="secondary eqdel" type="button">Eliminar</button></td>`;tr.querySelector('.eqdel').onclick=()=>tr.remove();body.appendChild(tr);}
 if(body){row(3000,0);row(2000,2);document.getElementById('eqAdd').onclick=()=>row(0,0);}
 const eqBtn=document.getElementById('eqCalc'); if(eqBtn)eqBtn.onclick=()=>{
  const raw=Number(document.getElementById('eqRate').value)/100,m=Number(document.getElementById('eqM').value),f=Number(document.getElementById('eqFocal').value),type=document.getElementById('eqRateType').value;let i,j;if(type==='nominal'){j=raw;i=raw/m;}else if(type==='periodic'){i=raw;j=i*m;}else{ i=Math.pow(1+raw,1/m)-1;j=i*m;}
  const flows=[...body.querySelectorAll('tr')].map(r=>({v:Number(r.querySelector('.eqval').value),p:Number(r.querySelector('.eqperiod').value)}));
  const out=document.getElementById('eqResult'),st=document.getElementById('eqSteps');
  if(!(m>0&&raw>=0&&flows.length&&flows.every(x=>x.v>0&&Number.isFinite(x.p)))){out.textContent='Verifique tasa, valores y períodos de los flujos.';return;}
  const detail=flows.map((x,k)=>{const n=f-x.p;const equiv=x.v*Math.pow(1+i,n);return { ...x,n,equiv,k};});
  const total=detail.reduce((a,x)=>a+x.equiv,0);
  out.innerHTML=`<strong>Valor equivalente en período ${fmt(f)}: ${money(total)}</strong>`;
  st.textContent=`Tipo de tasa: ${type==='nominal'?'nominal anual':type==='periodic'?'efectiva por período':'efectiva anual'}; entrada=${fmt(raw*100)}%; frecuencia=${m}\nTasa periódica utilizada i=${fmt(i)} (${fmt(i*100)}%)\nFecha focal: período ${fmt(f)}\n`+detail.map(x=>`Flujo ${x.k+1}: ${money(x.v)} en período ${fmt(x.p)}; traslado ${x.n>=0?'hacia el futuro':'hacia el presente'} ${x.n>=0?'×':'÷'} (1+i)^${fmt(Math.abs(x.n))}; equivalente=${money(x.equiv)}.`).join('\n')+`\nEcuación de valor en fecha focal: ${detail.map(x=>money(x.equiv)).join(' + ')}\nTotal equivalente=${money(total)}.`;
  let svg=`<line x1="70" y1="105" x2="890" y2="105" stroke="#16775a" stroke-width="4"/>`;const min=Math.min(f,...flows.map(x=>x.p)),max=Math.max(f,...flows.map(x=>x.p));flows.forEach((x,k)=>{let px=70+(max===min?0:(x.p-min)/(max-min))*820;svg+=`<circle cx="${px}" cy="105" r="8" fill="#c69a32"/><text x="${px}" y="75" text-anchor="middle">${money(x.v)}</text><text x="${px}" y="145" text-anchor="middle">P${fmt(x.p)}</text>`});let fx=70+(max===min?0:(f-min)/(max-min))*820;svg+=`<line x1="${fx}" y1="55" x2="${fx}" y2="155" stroke="#1d6381" stroke-dasharray="5 4"/><text x="${fx}" y="30" text-anchor="middle">Fecha focal ${fmt(f)}</text>`;document.getElementById('eqTimeline').innerHTML=svg;
 };
})();
