/* 세법 · 세금 계산 (단위: 만원). 2027년 1월 1일 시행 법령과 대조: 상속세 및 증여세법 13·18~22·24·26·47·53·53의2·56·57·69조, 소득세법 14·17·47·50·55·56·59·62조, 법인세법 55조, 지방세법 92·103의20조. 넣은 숫자는 이 화면 밖으로 보내지 않는다. */
(function(g){
var INH=[[10000,.1,0],[50000,.2,1000],[100000,.3,6000],[300000,.4,16000],[Infinity,.5,46000]],
    INC=[[1400,.06,0],[5000,.15,126],[8800,.24,576],[15000,.35,1544],[30000,.38,1994],[50000,.40,2594],[100000,.42,3594],[Infinity,.45,6594]],
    COR=[[20000,.1,0],[2000000,.2,2000],[30000000,.22,42000],[Infinity,.25,942000]],
    COS=[[2000000,.2,0],[30000000,.22,40000],[Infinity,.25,940000]];
function br(T,x){for(var i=0;i<T.length;i++)if(x<=T[i][0])return i}
function R(T,x){if(x<=0)return 0;var b=T[br(T,x)];return x*b[1]-b[2]}
function inherit(o){ // asset(빚·장례비 뺀 재산) kids(1~5) spouse share('min'|'law')
  var law=o.asset*1.5/(1.5+o.kids),sp=o.spouse?(o.share==='law'?Math.min(300000,Math.max(50000,law)):50000):0,lump=Math.max(50000,20000+5000*o.kids),
      ded=Math.min(o.asset,sp+lump),base=o.asset-ded;if(base<50)base=0;
  var t=R(INH,base),c=t*.03;return{sp:sp,lump:lump,ded:ded,base:base,gross:t,credit:c,tax:t-c,b:base?br(INH,base):-1}}
function gift(o){ // amt prior who(up|spouse|down|kin) minor grand marry
  var up=o.who==='up',cap=up?(o.minor?2000:5000):{spouse:60000,down:5000,kin:1000}[o.who],m=up&&o.marry&&!o.minor?Math.min(10000,o.amt):0,
      tot=o.amt+o.prior,b0=Math.max(0,o.prior-cap),base=Math.max(0,tot-cap-m);if(base<50)base=0;
  var t0=R(INH,b0),t=R(INH,base),k=up&&o.grand?(o.minor&&tot>200000?.4:.3):0,pay=Math.max(0,(t-t0)*(1+k)),c=pay*.03;
  return{cap:cap,marry:m,tot:tot,base:base,gross:t,prior:t0,k:k,add:(t-t0)*k,credit:c,tax:pay-c,b:base?br(INH,base):-1}}
function income(o){ // sal div fam(본인 포함)
  var s=o.sal,e=s<=500?s*.7:s<=1500?350+(s-500)*.4:s<=4500?750+(s-1500)*.15:s<=10000?1200+(s-4500)*.05:Math.min(2000,1475+(s-10000)*.02),
      w=s-e,G=150*o.fam,over=Math.max(0,o.div-2000),up=over*.11,low=R(INC,w-G)+o.div*.14,sep=Math.min(o.div,2000)*.14,
      base=Math.max(0,w+over+up-G),high=R(INC,base)+sep,S=over?Math.max(high,low):low,dc=over?Math.min(up,S-low):0,
      E=over?S*(w?w/(w+o.div+up):0):R(INC,w-G),cap=s<=3300?74:s<=7000?Math.max(66,74-(s-3300)*.008):s<=12000?Math.max(50,66-(s-7000)*.5):Math.max(20,50-(s-12000)*.5),
      wc=s?Math.min(cap,E<=130?E*.55:71.5+(E-130)*.3):0,nat=Math.max(0,S-dc-wc);
  return{ded:e,work:w,G:G,over:over,up:up,base:base,sep:sep,gross:S-sep,dc:dc,wc:wc,nat:nat,local:nat*.1,tax:nat*1.1,min:over>0&&low>high,b:base?br(INC,base):-1,only:(R(INC,w-G)-Math.min(wc,R(INC,w-G)))*1.1}}
function corp(o){var T=o.rent?COS:COR,t=R(T,o.profit);return{gross:t,local:t*.1,tax:t*1.1,more:o.profit*.011,left:o.profit-t*1.1,b:o.profit?br(T,o.profit):-1}}
function won(m){m=Math.round(m);var e=Math.floor(m/10000),r=m%10000;return(e?e.toLocaleString('ko-KR')+'억':'')+(r?r.toLocaleString('ko-KR')+'만':'')+(m?'원':'0원')}
g.IeumTax={inherit:inherit,gift:gift,income:income,corp:corp,won:won,INH:INH,INC:INC,COR:COR,COS:COS,R:R};
if(typeof document==='undefined')return;
var Q=document.querySelector('.tx');if(!Q)return;
function seq(a){var v=[a[0][0]];a.forEach(function(p){for(var x=v[v.length-1]+p[2];x<=p[1];x+=p[2])v.push(x)});return v}
var SC={asset:seq([[10000,300000,5000],[300000,1000000,50000],[1000000,2000000,100000]]),amt:seq([[1000,30000,1000],[30000,100000,5000],[100000,500000,10000]]),prior:seq([[0,30000,1000],[30000,100000,5000]]),
  sal:seq([[0,10000,500],[10000,30000,1000],[30000,100000,5000]]),div:seq([[0,10000,500],[10000,30000,1000],[30000,100000,5000]]),profit:seq([[1000,20000,1000],[20000,200000,5000],[200000,1000000,50000],[1000000,5000000,250000]])};
var LAW={s:'상속세및증여세법',i:'소득세법',c:'법인세법',l:'지방세법'},LN={s:'상속·증여세법',i:'소득세법',c:'법인세법',l:'지방세법'};
function law(k,n){return'<a href="https://www.law.go.kr/법령/'+LAW[k]+'/제'+n.replace('-','조의')+(n.indexOf('-')<0?'조':'')+'" target="_blank" rel="noopener">'+LN[k]+' 제'+n.replace('-','조의')+(n.indexOf('-')<0?'조':'')+'</a>'}
function rows(a){return a.filter(Boolean).map(function(r){return'<li'+(r[3]?' class="'+r[3]+'"':'')+'><span>'+r[0]+'</span><b>'+r[1]+'</b><i>'+(r[2]||'')+'</i></li>'}).join('')}
function about(m){return m<=0?'0원':'약 '+won(m>=1000?Math.round(m/10)*10:m)}
var P={
 inherit:function(v){v.asset=SC.asset[v.asset];v.kids=+v.kids;v.spouse=v.sp!=='no';v.share=v.sp==='law'?'law':'min';var r=inherit(v);
  return{big:r.tax,sub:r.tax?'재산의 '+(r.tax/v.asset*100).toFixed(1)+'%입니다':'공제가 재산보다 커서 세금이 나오지 않습니다',b:r.b,
   steps:[['물려받는 재산 <small>빚·장례비 뺀 뒤</small>',won(v.asset),law('s','14')],['일괄공제','− '+won(r.lump),law('s','21')],v.spouse&&['배우자공제 <small>'+(v.share==='law'?(r.sp>=300000?'30억원까지':r.sp>50000?'법정상속분만큼':'최소 금액'):'최소 금액')+'</small>','− '+won(r.sp),law('s','19')],
    ['세금을 매기는 금액',won(r.base),law('s','25'),'s'],r.base&&['세율 '+INH[r.b][1]*100+'%'+(INH[r.b][2]?' <small>누진공제 '+won(INH[r.b][2])+'</small>':''),won(r.gross),law('s','26')],r.base&&['기한 안에 신고하면 3%','− '+won(r.credit),law('s','69')],['낼 상속세',about(r.tax),'','t']],
   on:{lump:['on','적용 '+won(r.lump)],spouse:v.spouse?['on','적용 '+won(r.sp)]:['no','해당 없음']},
   msg:'상속세 계산: 재산 '+won(v.asset)+', 배우자 '+(v.spouse?'있음('+won(r.sp)+' 공제)':'없음')+', 자녀 '+v.kids+'명 → '+about(r.tax)}},
 gift:function(v){v.amt=SC.amt[v.amt];v.prior=SC.prior[v.prior];var up=v.who==='up',r=gift(v),k={up:'부모·조부모',spouse:'배우자',down:'자녀',kin:'그 밖의 친족'}[v.who];
  return{big:r.tax,sub:r.tax?'받은 돈의 '+(r.tax/v.amt*100).toFixed(1)+'%입니다':'공제 안이라 세금이 나오지 않습니다',b:r.b,
   steps:[['이번에 받는 금액',won(v.amt),law('s','47')],v.prior&&['10년 안에 받은 금액 더하기','+ '+won(v.prior),law('s','47')],['증여공제 <small>'+k+'에게 받을 때, 10년에 한 번</small>','− '+won(Math.min(r.cap,r.tot)),law('s','53')],r.marry&&['혼인·출산 공제','− '+won(r.marry),law('s','53-2')],
    ['세금을 매기는 금액',won(r.base),law('s','55'),'s'],r.base&&['세율 '+INH[r.b][1]*100+'%'+(INH[r.b][2]?' <small>누진공제 '+won(INH[r.b][2])+'</small>':''),won(r.gross),law('s','56')],r.prior&&['먼저 받을 때 계산된 세금','− '+won(r.prior),law('s','58')],r.add&&['손주에게 바로 주면 '+Math.round(r.k*100)+'% 더','+ '+won(r.add),law('s','57')],r.credit&&['기한 안에 신고하면 3%','− '+won(r.credit),law('s','69')],['낼 증여세',about(r.tax),'','t']],
   on:{cap:['on','적용 '+won(r.cap)],marry:r.marry?['on','적용 '+won(r.marry)]:up&&!v.minor?['ck','해당되면 누르기']:['no','해당 없음'],sum:v.prior?['on','적용']:['no','받은 것 없음'],grand:r.k?['on','적용 '+Math.round(r.k*100)+'%']:['no','해당 없음']},
   msg:'증여세 계산: '+k+'에게 '+won(v.amt)+(v.prior?', 10년 안에 받은 금액 '+won(v.prior):'')+' → '+about(r.tax)}},
 income:function(v){v.sal=SC.sal[v.sal];v.div=SC.div[v.div];v.fam=+v.fam;var r=income(v),o=v.div>2000,sum=v.sal+v.div;
  return{big:r.tax,sub:sum?'한 해 번 돈의 '+(r.tax/sum*100).toFixed(1)+'%, 매달로 나누면 '+about(r.tax/12)+'입니다':'급여나 배당을 움직여 보세요',b:r.b,
   steps:[['연봉 <small>세전</small>',won(v.sal),''],v.sal&&['근로소득공제','− '+won(r.ded),law('i','47')],o&&['합쳐지는 배당 <small>2,000만원 넘는 부분에 11%를 더해서</small>','+ '+won(r.over+r.up),law('i','17')],['기본공제 <small>150만원 × '+v.fam+'명</small>','− '+won(Math.min(r.G,r.work+r.over+r.up)),law('i','50')],
    ['세금을 매기는 금액',won(r.base),law('i','14'),'s'],r.min&&['배당 전체에 14%를 매긴 쪽이 더 커서 그 금액으로',won(r.gross),law('i','62')],r.base&&!r.min&&['세율 '+Math.round(INC[r.b][1]*100)+'%'+(INC[r.b][2]?' <small>누진공제 '+won(INC[r.b][2])+'</small>':''),won(r.gross),law('i','55')],v.div&&['배당 '+won(Math.min(v.div,2000))+'까지는 14%','+ '+won(r.sep),law('i','129')],r.dc>=.5&&['배당세액공제','− '+won(r.dc),law('i','56')],r.wc>=.5&&['근로소득세액공제','− '+won(r.wc),law('i','59')],['지방소득세 10%','+ '+won(r.local),law('l','92')],['한 해 세금',about(r.tax),'','t']],
   on:{div:!v.div?['no','배당 없음']:o?['on','합쳐서 계산']:['no','15.4%로 끝'],fam:['on','적용 '+v.fam+'명']},
   msg:'소득세 계산: 연봉 '+won(v.sal)+', 배당 '+won(v.div)+', 기본공제 '+v.fam+'명 → '+about(r.tax)}},
 corp:function(v){v.profit=SC.profit[v.profit];var T=v.rent?COS:COR,r=corp(v);
  return{big:r.tax,sub:'이익의 '+(r.tax/v.profit*100).toFixed(1)+'%, 세금을 내면 '+about(r.left)+'이 남습니다',b:r.b,tb:v.rent?'cos':'cor',
   steps:[['세금을 매기는 이익 <small>과세표준</small>',won(v.profit),law('c','13'),'s'],['세율 '+Math.round(T[r.b][1]*100)+'%'+(T[r.b][2]?' <small>누진공제 '+won(T[r.b][2])+'</small>':''),won(r.gross),law('c','55')],['지방소득세 10%','+ '+won(r.local),law('l','103-20')],['낼 법인세',about(r.tax),'','t'],['2025년 세율보다 늘어난 금액 <small>2026년에 1%p 올랐습니다</small>',won(r.more),law('c','55'),'n']],
   on:{low:v.rent?['no','적용 안 됨']:['on','적용']},msg:'법인세 계산: 과세표준 '+won(v.profit)+(v.rent?', 임대업 중심 소규모 법인':'')+' → '+about(r.tax)}}};
function run(p){var n=p.dataset.p,v={};if(n==='gift')p.querySelector('.tx-up').hidden=p.querySelector('[name=who]:checked').value!=='up';p.querySelectorAll('.cq input').forEach(function(i){if(i.type==='range'){v[i.name]=+i.value;i.style.setProperty('--p',((i.value-i.min)/(i.max-i.min)*100)+'%');var o=p.querySelector('.o-'+i.name),t=SC[i.name]?won(SC[i.name][i.value]):i.value+'명';if(o)o.textContent=t;i.setAttribute('aria-valuetext',t)}else if(i.type==='checkbox')v[i.name]=i.checked&&!i.closest('.tx-up[hidden]');else if(i.checked)v[i.name]=i.value});
 
 var r=P[n](v);p.querySelector('.tx-big').textContent=about(r.big);p.querySelector('.tx-sub').innerHTML=r.sub.replace(/\d[\d.]*%/,'<b>$&</b>');p.classList.toggle('red',r.big>0);p.querySelector('.tx-st').innerHTML=rows(r.steps);p.dataset.msg=r.msg;
 p.querySelectorAll('.tx-rt').forEach(function(t){if(r.tb)t.hidden=t.dataset.t!==r.tb;t.querySelectorAll('li').forEach(function(l,k){var on=k===r.b;l.classList.toggle('on',on);if(on)l.setAttribute('aria-current','true');else l.removeAttribute('aria-current')})});
 Object.keys(r.on).forEach(function(k){var e=p.querySelector('[data-on='+k+']');e.className='tx-c '+r.on[k][0];e.textContent=r.on[k][1]})}
Q.querySelectorAll('.tx-p').forEach(function(p){
 p.querySelectorAll('input[type=range]').forEach(function(i){var s=SC[i.name];if(s){i.min=0;i.max=s.length-1;i.step=1;i.value=s.indexOf(+i.dataset.v)}});
 p.addEventListener('input',function(){run(p)});p.addEventListener('change',function(){run(p)});run(p);
 function pick(){return[].slice.call(p.querySelectorAll('.tx-d input:checked')).map(function(i){return i.value})}
 function note(){var a=pick(),n=p.getAttribute('aria-label');return n+' 서류 보냅니다.\n'+p.dataset.msg+' (예시 계산)'+(a.length?'\n보내는 서류: '+a.join(', '):'')}
 function mail(){p.querySelector('.tx-s .m').href='mailto:help@ieum-partners.co.kr?subject='+encodeURIComponent('[서류] '+p.getAttribute('aria-label')+' 상담')+'&body='+encodeURIComponent((note()+'\n\n연락받으실 번호: \n\n사진이나 파일을 이 메일에 붙여 주세요. 주민등록번호 뒷자리와 계좌번호는 가려 주세요.\n').replace(/\n/g,'\r\n'))}
 p.addEventListener('input',mail);p.addEventListener('change',mail);mail();
 p.querySelector('.tx-s .k').addEventListener('click',function(){copy(note(),p.querySelector('.tx-ok'))});
 p.querySelector('.tx-ka').addEventListener('click',function(){copy(p.dataset.msg+' (예시 계산이며 상황에 따라 다를 수 있음)',p.querySelector('.cq-ok'))})});
function copy(s,m){var t=document.createElement('textarea'),ok=false;t.value=s;t.readOnly=true;t.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';document.body.appendChild(t);t.focus({preventScroll:true});t.select();t.setSelectionRange(0,s.length);try{ok=document.execCommand('copy')}catch(e){}t.remove();if(ok)m.hidden=false;else if(navigator.clipboard)navigator.clipboard.writeText(s).then(function(){m.hidden=false},function(){})}
var T=[].slice.call(Q.querySelectorAll('[role=tab]'));
function tab(n,push){T.forEach(function(b){var on=b.dataset.k===n;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;document.getElementById('tx-'+b.dataset.k).hidden=!on});if(push&&history.replaceState)history.replaceState(null,'','#'+n)}
T.forEach(function(b,i){b.addEventListener('click',function(){tab(b.dataset.k,true)});b.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){var x=T[(i+d+T.length)%T.length];x.focus();tab(x.dataset.k,true)}})});
function fromHash(){var h=location.hash.slice(1);if(P[h])tab(h)}addEventListener('hashchange',fromHash);fromHash();
})(typeof window==='undefined'?globalThis:window);
