function art(i){
let paths=[
'<path d="M12 83H143M62 15V112M23 99Q62 -68 104 89T158 32"/><path opacity=".2" fill="currentColor" d="M62 83V17Q84 17 102 83Z"/>',
[0,60,120].map(a=>'<ellipse cx="76" cy="58" rx="54" ry="19" transform="rotate('+a+' 76 58)"/>').join('')+'<circle cx="76" cy="58" r="7" fill="currentColor"/>',
'<path d="M22 48l22-13 22 13v26L44 87 22 74ZM66 48l22-13 22 13v26L88 87 66 74M110 48l21-13M44 35V14M88 87v19M28 52v18m12 8 19-10M74 51l14-8m14 10v16"/>',
'<rect x="22" y="18" width="105" height="77" rx="9"/><path d="M22 35H127M55 49L39 65 55 80M95 49l16 16-16 15M82 44L68 86"/>',
'<path d="M75 9L120 26Q122 85 75 107Q28 85 30 26ZM75 33L82 49 100 50 86 62 90 80 75 70 60 80 64 62 50 50 68 49Z"/>',
'<path d="M75 36Q53 20 24 24V84Q46 80 75 96Q98 79 126 84V24Q96 21 75 36V96M35 42l27 6M35 55l27 6M115 42L88 48M115 55L88 61"/>']
return '<svg viewBox="0 0 150 116" fill="none" stroke="currentColor" opacity=".72" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">'+paths[i]+'</svg>'}
function mathLine(t){
 const sup='⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ˣᵗⁿ',sub='₀₁₂₃₄₅₆₇₈₉₊₋ₙₖᵢ'
 const row=x=>'<mrow>'+x+'</mrow>',mi=x=>'<mi>'+esc(x)+'</mi>',op=x=>'<mo>'+esc(x)+'</mo>'
 function formula(str){
  const a=str.replaceAll('eᵘ','e^(u)').replaceAll('f⁽⁴⁾','f^((4))').replaceAll('∫₋₁ˣ','∫[−1→x]').match(/arctan|arcsin|arccos|sin|cos|tan|cot|sec|lim|ln|log|exp|[0-9]+(?:\.[0-9]+)?|[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ˣᵗⁿ]+|[₀₁₂₃₄₅₆₇₈₉₊₋ₙₖᵢ]+|[^\s]/gu)||[]
  let i=0
  const item=(h,inside=h,kind='atom')=>({h,inside,kind})
  const stack=(base,lo,hi)=>{let tag=lo&&hi?'msubsup':lo?'msub':'msup';return '<'+tag+'>'+base+lo+hi+'</'+tag+'>'}
  function leaf(){
   let v=a[i++];if(!v)throw Error()
   let end={'(':')','[':']','{':'}','∣':'∣'}[v]
   if(end){let body=seq(end);return item(row(op(v)+body+op(end)),v==='('?body:row(op(v)+body+op(end)),'group')}
   if(v==='lim'&&a[i]==='['){i++;return item('<munder><mi>lim</mi>'+seq(']')+'</munder>',undefined,'boundary')}
   if((v==='∫'||v==='∑')&&a[i]==='['){
    i++;let lo=seq('→'),hi=seq(']')
    return item('<msubsup><mo largeop="true">'+v+'</mo>'+lo+hi+'</msubsup>',undefined,'boundary')
   }
   if('√∛∜'.includes(v)){
    let arg=a[i]==='('?leaf().inside:leaf().h
    return item(v==='√'?'<msqrt>'+arg+'</msqrt>':'<mroot>'+arg+'<mn>'+(v==='∛'?3:4)+'</mn></mroot>')
   }
   if(/^[0-9]/.test(v))return item('<mn>'+v+'</mn>')
   if(/^[a-zA-Zα-ωΑ-Ωℝ∞]/u.test(v))return item(mi(v))
   return item(op(v),undefined,'boundary')
  }
  function term(){
   let z=leaf(),lo='',hi=''
   while(a[i]){
    let u=a[i],isSub=sub.includes(u[0])
    if(u==='^'){i++;hi=leaf().inside}
    else if(isSub||sup.includes(u[0])){
     i++;let b=row([...u].map(x=>{let c=isSub?'0123456789+−nki'[sub.indexOf(x)]:'0123456789+−xtn'[sup.indexOf(x)];return /[0-9]/.test(c)?'<mn>'+c+'</mn>':'+−'.includes(c)?op(c):mi(c)}).join(''))
     if(isSub)lo=b;else hi=b
    }else if('′″‴'.includes(u)){i++;hi=op(u)}
    else break
   }
   return lo||hi?item(stack(z.h,lo,hi),undefined,z.kind):z
  }
  function seq(end){
   let out=[],part=[]
   function flush(){out.push(...part.map(x=>x.h));part=[]}
   while(i<a.length&&a[i]!==end){
    if(a[i]==='/'&&part.length){
     i++
     let num=part.length===1?part[0].inside:row(part.map(x=>x.h).join('')),den=term()
     if(a[i-1]==='d'&&['x','t','y','u'].includes(a[i]))den=item(row(den.h+term().h))
     else if(['sin','cos','tan','ln','arctan','f'].includes(a[i-1])&&a[i]==='(')den=item(row(den.h+term().h))
     part=[item('<mfrac>'+num+den.inside+'</mfrac>')]
    }else{
     if(a[i]==='d'&&a[i+2]==='/'&&a[i+3]==='d')flush()
     let v=term()
     if(v.kind==='boundary'){flush();out.push(v.h)}
     else part.push(v)
    }
   }
   if(end&&a[i++]!==end)throw Error()
   flush();return row(out.join(''))
  }
  return seq()
 }
 function render(s){
  let raw=s.trim()
  if(!raw||!/[A-Za-z0-9α-ωΑ-Ω∫∑√∛∜∞ℝ]/u.test(raw)||/^(?:[A-Z]|[0-9]+|[a-zA-Z]{5,})$/.test(raw))return esc(s)
  try{
   let r=formula(raw)
   return (s.startsWith(' ')?' ':'')+'<math class="ysEquation" displaystyle="true" aria-label="'+esc(raw).replaceAll('"','&quot;')+'">'+r+'</math>'+(s.endsWith(' ')?' ':'')
  }catch{return esc(s)}
 }
 return t.split(/([\u3400-\u9fff。，；！？：、“”‘’（）①②③④⑤⑥⑦⑧⑨　_\n]+)/u).map((x,i)=>i%2?esc(x):render(x)).join('')
}
