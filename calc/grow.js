/* 회사 성장(1/1). 손님과 값 = 재료비·외주비는 손님 수만큼 늘고, 값을 올려도 그대로. 통장 계산 = 늘어난 매출로 나갈 돈은 그달에 모두, 받을 돈은 d달 뒤. 단위 만원. 세금·이자 제외. 넣은 숫자와 답은 이 화면 밖으로 보내지 않는다. 검산 growcheck.js */
(function(g){
function cash(a,up,cost,d){ // a 지금 월 매출, up % 늘어남, cost 100원 팔 때 나가는 돈, d달 뒤 받음 → 가장 많이 줄어든 금액과 회복하는 달
  var b=a*(100+up)/100,out=b*cost/100,gain=b-out,drop=Math.max(0,d*(out-a));
  return{drop:drop,at:drop?d:0,back:drop?d+Math.ceil(drop/gain-1e-9):0}}
function pick(a,c,g,p){ // a 한 달 매출, c 100원 팔 때 재료비·외주비, 손님 g% 늘리기 / 값 p% 올리기 → 한 달에 더 남는 돈, 값을 올렸을 때 손님이 줄어도 되는 선(%)
  return{now:a*(100-c)/100,guest:a*(100-c)/100*g/100,price:a*p/100,drop:Math.floor(100*p/(p+100-c)+1e-9)}}
function won(m){m=Math.round(m);var e=Math.floor(m/10000),r=m%10000;return(e?e+'억':'')+(r?r.toLocaleString('ko-KR')+'만':'')+(m?'원':'0원')}
var N=['','첫','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두'];
function nth(n){return n<13?N[n]+' 달째':n+'달째'}
function when(d){return d?['','한','두','세','네'][d]+' 달 뒤에 받으면':'바로 받으면'}
g.IeumGrow={cash:cash,pick:pick,won:won,nth:nth,when:when};
if(typeof document==='undefined')return;
var all=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
function copy(t,ok){var x=document.createElement('textarea'),y=false;x.value=t;x.readOnly=true;x.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';document.body.appendChild(x);x.focus({preventScroll:true});x.select();x.setSelectionRange(0,t.length);try{y=document.execCommand('copy')}catch(e){}x.remove();if(y)ok.hidden=false;else if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){ok.hidden=false},function(){})}
function press(L,b){L.forEach(function(x){x.setAttribute('aria-pressed',x===b)})}
all('[data-gw=pick]').forEach(function(q){var L=all('.gw-o button',q),h=q.querySelector('.gw-ch'),n=h.querySelector('.n'),x=q.querySelectorAll('.gw-tb thead th')[1],T=all('.gw-tb tbody td:last-child',q),seen={};
  L.forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-a'),r=b.getAttribute('data-r').split('|'),both;
    press(L,b);seen[k]=1;both=seen.guest&&seen.price;b.querySelector('em').hidden=false;h.className='gw-ch gw-3';
    n.children[0].textContent=r[2];n.children[1].style.setProperty('--h',b.getAttribute('data-h'));x.textContent=b.getAttribute('data-l');T.forEach(function(t,i){t.textContent=r[i]});
    all('.gw-a',q).forEach(function(a){var e=a.querySelector('.gw-more');a.hidden=a.getAttribute('data-a')!==k;e.textContent=both?'가격 인상의 이익이 200만원 더 큽니다.':e.getAttribute('data-more')})})})});
all('[data-gw=price]').forEach(function(q){
  var S=[1000,2000,3000,5000,7000,10000,15000,20000,30000,50000,70000,100000,200000,300000],$=function(s){return q.querySelector(s)},I=all('input',q),msg='';
  function run(){var a=S[+I[0].value],c=+I[1].value,g1=+I[2].value,p=+I[3].value,r=pick(a,c,g1,p),d=Math.round(r.price)-Math.round(r.guest),T=[won(a),c+'%',g1+'%',p+'%'],C=all('.gw-t>div',q),v;
    I.forEach(function(i,k){i.style.setProperty('--v',((i.value-i.min)/(i.max-i.min)*100)+'%');i.parentNode.querySelector('output').textContent=T[k];i.setAttribute('aria-valuetext',T[k])});
    $('.gw-now').textContent=won(r.now);
    [[g1,'고객 ','% 증가',r.guest,d<0],[p,'가격 ','% 인상',r.price,d>0]].forEach(function(x,k){var e=C[k].children;e[0].textContent=x[1]+x[0]+x[2];e[1].textContent=won(r.now+x[3]);e[1].className=x[4]?'a':'';e[2].textContent='+'+won(x[3])});
    v=d>0?'가격 인상의 이익이 '+won(d)+' 더 큽니다. 고객이 약 '+r.drop+'%까지 줄어도 현재 이익이 유지됩니다.':d<0?'고객 증가의 이익이 '+won(-d)+' 더 큽니다. '+(c<=65?'재료비 비중이 낮아 고객 한 명당 이익이 크기 때문입니다.':'고객 '+g1+'% 증가와 가격 '+p+'% 인상 중 어느 쪽이 현실적인지도 함께 검토하셔야 합니다.'):'두 방법의 이익이 같습니다. 실행하기 쉬운 쪽부터 시작하시면 됩니다.';
    $('.gw-v').textContent=v;msg='회사 성장 계산: 월 매출 '+T[0]+', 재료비·외주비 비율 '+T[1]+'. 고객 '+T[2]+' 증가 시 이익 +'+won(r.guest)+', 가격 '+T[3]+' 인상 시 이익 +'+won(r.price)+' (예시 계산이며 상황에 따라 다를 수 있음)'}
  I.forEach(function(i){i.addEventListener('input',run)});$('.gw-b').addEventListener('click',function(){copy(msg,$('.gw-k'))});run()});
all('[data-gw=calc]').forEach(function(q){
  var S=[1000,2000,3000,5000,7000,10000,15000,20000,30000,50000,70000,100000,200000,300000],$=function(s){return q.querySelector(s)},I=all('input',q),msg='';
  function cell(c,d,r){c.children[0].textContent=when(d);c.children[1].textContent=won(r.drop);c.children[2].textContent=r.drop?(r.back>36?'회복까지 3년 넘게':nth(r.back)+' 회복'):'잔액이 줄지 않습니다'}
  function run(){
    var a=S[+I[0].value],u=+I[1].value,c=+I[2].value,d=+I[3].value,x=cash(a,u,c,d),T=[won(a),u+'%',c+'%',d?['','한','두','세','네'][d]+' 달 뒤':'바로'];
    I.forEach(function(i,k){i.style.setProperty('--v',((i.value-i.min)/(i.max-i.min)*100)+'%');i.parentNode.querySelector('output').textContent=T[k];i.setAttribute('aria-valuetext',T[k])});
    var C=all('.gw-t>div',q);cell(C[0],d,x);C[1].hidden=!d;C[0].parentNode.style.gridTemplateColumns=d?'':'1fr';if(d)cell(C[1],d-1,cash(a,u,c,d-1));
    msg='회사 성장 계산: 월 매출 '+T[0]+', 매출 증가율 '+T[1]+', 매출 대비 지출 비율 '+T[2]+', 대금 회수 '+T[3]+'. 통장 잔액이 줄어드는 금액 '+(x.drop?won(x.drop)+', '+nth(x.back)+' 회복':'없음')+' (예시 계산이며 상황에 따라 다를 수 있음)'}
  I.forEach(function(i){i.addEventListener('input',run)});$('.gw-b').addEventListener('click',function(){copy(msg,$('.gw-k'))});run()});
all('[data-gw=five]').forEach(function(q){
  var D=JSON.parse(q.querySelector('script').textContent),f=q.querySelector('.gw-q0'),r=q.querySelector('.gw-d'),$=function(s){return q.querySelector(s)},k=0,A=[],O=['첫','두','세','네','다섯'],H=['','한','두','세','네','다섯'];
  function ask(){f.hidden=false;r.hidden=true;all('.gw-p i',q).forEach(function(i,n){i.className=n<=k?'d':''});$('.gw-q0 small').textContent='다섯 가지 중 '+O[k]+' 번째';$('.gw-q0 h3').innerHTML=D.q[k].q;$('.gw-q0 .gw-z').hidden=!k;all('.gw-y button',q).forEach(function(b){b.setAttribute('aria-pressed','false')})}
  function end(){var y=A.filter(Boolean).length,n=A.indexOf(0),d=n<0?D.all:D.q[n];f.hidden=true;r.hidden=false;
    $('.gw-d small').textContent=y===5?'다섯 가지가 모두 준비돼 있습니다':y?'다섯 가지 중 '+H[y]+' 가지는 준비돼 있습니다':'지금부터 하나씩 시작하면 됩니다';
    $('.gw-d h3').innerHTML=(y===4?'남은 하나, ':'')+d.h;$('.gw-d .gw-m').textContent=d.p;
    $('.gw-e').innerHTML=D.q.map(function(x,i){return'<div><span>'+x.s+'</span><b>'+(A[i]?'네':'아직')+'</b></div>'}).join('');$('.gw-d .gw-k').hidden=true;
    var t=$('.gw-d h3');t.tabIndex=-1;t.style.outline='none';t.focus({preventScroll:true});var y0=r.getBoundingClientRect().top;if(y0<90||y0>innerHeight*.6)scrollBy({top:y0-120,behavior:'smooth'})}
  all('.gw-y button',q).forEach(function(b){b.addEventListener('click',function(){A[k]=+b.value;k++;if(k<5)ask();else end()})});
  $('.gw-q0 .gw-z').addEventListener('click',function(){k--;ask()});$('.gw-d .gw-z').addEventListener('click',function(){k=0;A=[];ask()});
  $('.gw-d .gw-b').addEventListener('click',function(){copy('회사 성장 점검: '+D.q.map(function(x,i){return x.s+' '+(A[i]?'네':'아직')}).join(', '),$('.gw-d .gw-k'))});ask()});
})(typeof window==='undefined'?globalThis:window);
