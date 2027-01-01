/* 대표 퇴직금 3분 계산 (단위: 만원). 근거: 소득세법 제22조·제47조·제48조·제55조, 법인세법 시행령 제44조. 넣은 숫자는 이 화면 밖으로 보내지 않는다. */
(function(g){
var B=[[1400,.06,0],[5000,.15,126],[8800,.24,576],[15000,.35,1544],[30000,.38,1994],[50000,.40,2594],[100000,.42,3594],[Infinity,.45,6594]];
function rate(x){if(x<=0)return 0;for(var i=0;i<B.length;i++)if(x<=B[i][0])return x*B[i][1]-B[i][2]}
function pay(t){ // 근로소득세(본인 기본공제만)
  var d=t<=500?t*.7:t<=1500?350+(t-500)*.4:t<=4500?750+(t-1500)*.15:t<=10000?1200+(t-4500)*.05:Math.min(2000,1475+(t-10000)*.02);
  return rate(t-d-150)}
function sev(p,months){ // 퇴직소득세
  if(p<=0)return 0;var n=Math.ceil(months/12);
  var c=n<=5?100*n:n<=10?500+200*(n-5):n<=20?1500+250*(n-10):4000+300*(n-20);
  if(p<=c)return 0;var h=(p-c)*12/n;
  var q=h<=800?h:h<=7000?800+(h-800)*.6:h<=10000?4520+(h-7000)*.55:h<=30000?6170+(h-10000)*.45:15170+(h-30000)*.35;
  return rate(h-q)*n/12}
function calc(sal,from,to){ // from년 1월 ~ to년 12월
  var a=Math.max(0,Math.min(to,2011)-from+1),b=Math.max(0,Math.min(to,2019)-Math.max(from,2012)+1),c=Math.max(0,to-Math.max(from,2020)+1),n=a+b+c;
  var w=sal/10*(a+b*3+c*2),o=sal/10*n,d=w-o;
  var tw=sev(w,n*12)*1.1,to2=(sev(o,n*12)+pay(sal+d)-pay(sal))*1.1;
  return{years:n,pre:a,with_:w,without:o,diff:d,taxWith:tw,taxWithout:to2,taxDiff:Math.max(0,to2-tw)}}
function won(m){m=Math.round(m);var e=Math.floor(m/10000),r=m%10000;return(e?e+'억':'')+(r?r.toLocaleString('ko-KR')+'만':'')+(m?'원':'0원')}
g.IeumCalc={calc:calc,won:won,sev:sev,pay:pay,rate:rate};
if(typeof document==='undefined')return;
document.querySelectorAll('.cq').forEach(function(q){
  var $=function(s){return q.querySelector(s)},cur=null,raf;
  var S=$('[name=sal]'),F=$('[name=from]'),O=$('[name=to]');
  function paint(v){$('.v-with').textContent=won(v.with_);$('.v-wo').textContent=won(v.without);$('.v-diff').textContent=won(v.diff);$('.v-tax').textContent='약 '+won(Math.round(v.taxDiff/10)*10)}
  function run(first){
    [S,F,O].forEach(function(i){i.style.setProperty('--p',((i.value-i.min)/(i.max-i.min)*100)+'%')});
    var r=calc(+S.value,+F.value,+O.value);
    $('.o-sal').textContent=won(+S.value);$('.o-from').textContent=F.value+'년';$('.o-to').textContent=O.value+'년';$('.o-y').textContent=r.years+'년';
    $('.b-wo').style.width=(r.without/r.with_*100)+'%';
    $('.cq-pre').hidden=!r.pre;
    q.dataset.msg='대표 퇴직금 계산 결과: 연봉 '+won(+S.value)+', '+F.value+'~'+O.value+'년. 규정이 있으면 '+won(r.with_)+', 없으면 '+won(r.without)+', 차이 '+won(r.diff)+' (예시 계산이며 상황에 따라 다를 수 있음)';S.setAttribute('aria-valuetext',won(+S.value));F.setAttribute('aria-valuetext',F.value+'년');O.setAttribute('aria-valuetext',O.value+'년');
    cancelAnimationFrame(raf);var a=!first&&cur||{with_:0,without:0,diff:0,taxDiff:0},t0=null,ms=first?900:260;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){cur=r;return paint(r)}
    (function f(t){if(t0===null&&t)t0=t;var k=t?Math.min(1,(t-t0)/ms):0,e=1-Math.pow(1-k,3),m={};['with_','without','diff','taxDiff'].forEach(function(x){m[x]=a[x]+(r[x]-a[x])*e});paint(k<1?m:r);cur=k<1?m:r;if(k<1)raf=requestAnimationFrame(f)})()}
  [S,F,O].forEach(function(i){i.addEventListener('input',function(){run()})});
  $('.cq-doc').addEventListener('click',function(){var d=$('.cq-docs'),o=d.hidden;d.hidden=!o;this.setAttribute('aria-expanded',o);this.textContent=o?'서류 세 가지 접기':'필요 서류 세 가지 보기'});
  $('.cq-ka').addEventListener('click',function(){var m=$('.cq-ok'),t=document.createElement('textarea'),ok=false;t.value=q.dataset.msg;t.readOnly=true;t.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;font-size:16px';document.body.appendChild(t);t.focus({preventScroll:true});t.select();t.setSelectionRange(0,t.value.length);try{ok=document.execCommand('copy')}catch(e){}t.remove();if(ok)m.hidden=false;else if(navigator.clipboard)navigator.clipboard.writeText(q.dataset.msg).then(function(){m.hidden=false},function(){})});
  var done;if('IntersectionObserver'in window){new IntersectionObserver(function(e,o){if(e[0].isIntersecting&&!done){done=1;run(true);o.disconnect()}},{threshold:.25}).observe(q)}else run(true);
  run();
});
})(typeof window==='undefined'?globalThis:window);
