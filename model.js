const {shops,items,actual,valid,pred,score,baseline}=sales
for(const k of ['shops','items'])for(const row of sales[k])row[1]=english[k][row[0]]
el('reset').onclick=()=>{el('store').selectedIndex=el('item').selectedIndex=0;render()}
const fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:v>=100?0:3})
const change=(v,w)=>w?((v/w-1)*100).toFixed(1)+'%':'—'
let selected=[]
function render(){
  const s=el('store').selectedIndex-1,p=el('item').selectedIndex-1
  selected=[]
  const a=Array(12).fill(0),b=[0,0]
  for(let j=0;j<shops.length;j++){
    if(s>=0&&s!==j)continue
    for(let k=0;k<items.length;k++){
      if(p>=0&&p!==k)continue
      const i=j*items.length+k
      selected.push(i)
      for(let m=0;m<12;m++)a[m]+=actual[i][m]
      b[0]+=valid[i];b[1]+=pred[i]
    }
  }
  selected.sort((x,y)=>pred[y]-pred[x])
  const delta=b[1]-a[11]
  const cards=[['November forecast',b[1],selected.length.toLocaleString('en-US')+' store–product pairs'],['October sales',a[11],'Recorded units sold'],['Expected change',(delta>0?'+':'')+fmt(delta),a[11]?change(b[1],a[11])+' vs October':'No October sales']]
  el('metrics').innerHTML=cards.map(([k,v,n],i)=>'<article><div>'+k+'</div><b>'+(typeof v==='number'?fmt(v):v)+'</b> units<div class="note">'+n+'</div></article>').join('')
  const group=s<0?shops:items
  const totals=group.map(([,name])=>({name,value:0}))
  for(const i of selected)totals[s<0?Math.floor(i/items.length):i%items.length].value+=pred[i]
  const top=totals.sort((a,b)=>b.value-a.value).slice(0,5)
  el('ranktitle').textContent=s<0?'Top stores':'Top products'
  el('rank').replaceChildren()
  for(const r of top){
    if(!r.value)continue
    const row=document.createElement('div')
    row.innerHTML='<div><span></span><b>'+fmt(r.value)+'</b></div><progress max="'+top[0].value+'" value="'+r.value+'"></progress>'
    row.querySelector('span').textContent=row.title=r.name
    el('rank').append(row)
  }
  if(!top[0].value)el('rank').textContent='No units forecast'
  el('count').textContent='Showing '+Math.min(20,selected.length)+' of '+selected.length.toLocaleString('en-US')+' pairs'
  el('list').replaceChildren()
  for(const i of selected.slice(0,20)){
    const tr=el('list').insertRow()
    const [id,name]=items[i%items.length]
    for(const v of [name+'  ·  #'+id,shops[Math.floor(i/items.length)][1],actual[i][11],fmt(pred[i]),change(pred[i],actual[i][11])])tr.insertCell().textContent=v
  }
  el('month').oninput=()=>{
    const i=+el('month').value
    chart('graph',a,b,months,i)
    el('detail').textContent=months[i]+(i<2?' 2014':i<12?' 2015':'')+(i<12?' · Actual '+fmt(a[i]):' · Actual unavailable')+(i>=11?' · Forecast '+fmt(b[i-11]):'')+' units'
  }
  el('month').oninput()
}
el('evaluation').innerHTML='<h2>XGBoost RMSE '+score.toFixed(4)+' · Previous month RMSE '+baseline.toFixed(4)+'</h2><p>On 214,200 store and product pairs, XGBoost reduced October error by '+((1-score/baseline)*100).toFixed(1)+'% versus repeating September sales. Training used January 2014 through September 2015 with a year of prior history. The November model includes October. Both use the November product selection, so this evaluation describes that specific assortment.</p>'
for(const [key,values] of [['store',shops],['item',items]]){
  values.forEach(([id,name])=>el(key).add(new Option(name+'  ·  #'+id,id)))
  el(key).onchange=render
}
function csv(){
  return ['shop_id,item_id,month,item_cnt_month',...selected.map(i=>[shops[Math.floor(i/items.length)][0],items[i%items.length][0],'2015-11',pred[i]].join(','))].join('\r\n')
}
el('download').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([csv()],{type:'text/csv'}))
  link.download='storecast-2015-11.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
render()
