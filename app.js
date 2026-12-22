const el=id=>document.getElementById(id)
for(const id of ['demo','study'])el(id).onclick=()=>{
  el('lab').hidden=id==='study'
  el('report').hidden=id==='demo'
  for(const key of ['demo','study'])el(key).classList.toggle('active',key===id)
}
const months='Nov Dec Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov 15'.split(' ')
function chart(id,a,b,labels,index){
  const low=Math.floor(Math.min(...a,...b)*.95*10)/10
  const high=Math.max(low+.01,Math.max(...a,...b)*1.04)
  const x=i=>70+890*i/((labels||b).length-1), y=v=>245-215*(v-low)/(high-low)
  let s='<svg viewBox="0 0 1020 315" font-size="17" fill="#68738b">'
  for(let i=0;i<=4;i++){
    const v=low+(high-low)*i/4
    s+='<path stroke="#e9ebf2" d="M70 '+y(v)+'h890"/><text x="58" text-anchor="end" y="'+(y(v)+5)+'">'+v.toFixed(labels&&high>10?0:3)+'</text>'
  }
  ;(labels||b).forEach((_,i)=>{
    if(labels||i%10===0)s+='<text text-anchor="middle" x="'+x(i)+'" y="284">'+(labels?labels[i]:i)+'</text>'
  })
  if(labels)s+='<defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#6955ed" stop-opacity=".23"/><stop offset="1" stop-color="#6955ed" stop-opacity=".01"/></linearGradient></defs><polygon fill="url(#wash)" points="70,245 '+a.map((v,i)=>x(i)+','+y(v)).join(' ')+' '+x(11)+',245"/>'
  s+='<path stroke="#90aaa1" d="M'+x(index)+' 16v229"/>'
  ;[a,b].forEach((values,j)=>{
    const color=j?'#c16819':'#5745db'
    s+='<polyline fill="none" stroke="'+color+'" stroke-width="4" stroke-dasharray="'+(j?'7 4':'none')+'" points="'+values.map((v,i)=>x(labels&&j?i+13-values.length:i)+','+y(v)).join(' ')+'"/>'
    values.forEach((v,i)=>{
      i=labels&&j?i+13-values.length:i; if(labels||i===index)s+='<circle fill="'+color+'" cx="'+x(i)+'" cy="'+y(v)+'" r="'+(i===index?8:5)+'"/>'
    })
  })
  el(id).innerHTML=s+'</svg>'
}
el('round').oninput=()=>{
  const i=+el('round').value
  chart('curve',...[1,2].map(k=>historyLog.slice(0,134).map(r=>r[k])),null,i)
  el('score').textContent='Iteration '+i+' · Training RMSE '+historyLog[i][1].toFixed(5)+' · Validation RMSE '+historyLog[i][2].toFixed(5)
}
el('round').oninput()


