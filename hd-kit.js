(function(){
var hd=document.querySelector('header.hd'),hero=document.getElementById('v2hero'),g=hd&&hd.querySelector('.v2gnb');if(!hd||!g)return;
function setH(){document.documentElement.style.setProperty('--hdh',hd.offsetHeight+'px')}
function tr(){var z=innerWidth>=1100&&hero&&scrollY<hero.offsetTop+hero.offsetHeight-72,m=hd.classList.contains('mega');hd.classList.toggle('tr',!!(z&&!m));hd.classList.toggle('trm',!!(z&&m))}
g.addEventListener('mouseenter',function(){hd.classList.add('mega');tr()});
hd.addEventListener('mouseleave',function(){hd.classList.remove('mega');tr()});
g.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){hd.classList.remove('mega');setTimeout(tr,50)})});
/* 12/1 사용자 "아이패드에서 이음 소개를 누르니까 목록이 안 나오고 다른 화면으로" — 마우스 없는 기기: 큰 메뉴 제목을 누르면 펼침 목록을 열고(다시 누르면 닫힘), 목록 안 항목을 눌러 이동 */
var touch=!!(window.matchMedia&&matchMedia('(hover: none), (pointer: coarse)').matches),openAt=false;
g.addEventListener('touchstart',function(){touch=true;openAt=hd.classList.contains('mega')},{passive:true,capture:true});
g.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.t');if(!t||!touch)return;e.preventDefault();e.stopPropagation();hd.classList.toggle('mega',!openAt);openAt=hd.classList.contains('mega');tr()},true);
document.addEventListener('click',function(e){if(touch&&hd.classList.contains('mega')&&!g.contains(e.target)){hd.classList.remove('mega');openAt=false;tr()}});
addEventListener('scroll',tr,{passive:true});addEventListener('resize',function(){setH();tr()});setH();tr();
})();
(function(){
var btn=document.querySelector('.srch-btn'),ov=document.getElementById('srch');if(!btn||!ov)return;
var inp=ov.querySelector('input'),list=ov.querySelector('.sr-list'),info=ov.querySelector('.sr-info'),data=null,tm;
var C={navy:'#1A1A1A'};
function load(){if(data)return Promise.resolve(data);return fetch('/search.json').then(function(r){return r.json()}).then(function(j){data=j.map(function(o){o.L=(o.t+' '+o.d+' '+o.c+' '+o.x).toLowerCase();return o});return data})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function hi(s,ws){s=esc(s);ws.forEach(function(w){var e=esc(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(e)s=s.replace(new RegExp(e,'gi'),function(m){return'<mark>'+m+'</mark>'})});return s}
function snip(o,ws){var src=o.d+' '+o.x,L=src.toLowerCase(),i=-1;for(var k=0;k<ws.length&&i<0;k++)i=L.indexOf(ws[k]);if(i<0)return o.d;var a=Math.max(0,i-34),b=Math.min(src.length,i+72);return(a>0?'… ':'')+src.slice(a,b)+(b<src.length?' …':'')}
function cnt(h,w){return h.split(w).length-1}
function run(){if(!data)return;var ws=inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
if(!ws.length){list.innerHTML='';info.textContent='';ov.classList.remove('has');return}
ov.classList.add('has');var r=[];
data.forEach(function(o){if(!ws.every(function(w){return o.L.indexOf(w)>=0}))return;var sc=0;
ws.forEach(function(w){if(o.t.toLowerCase().indexOf(w)>=0)sc+=10;if(o.d.toLowerCase().indexOf(w)>=0)sc+=4;if(o.c.toLowerCase().indexOf(w)>=0)sc+=3;sc+=Math.min(5,cnt(o.x.toLowerCase(),w))});r.push([sc,o])});
r.sort(function(a,b){return b[0]-a[0]||(a[1].dt<b[1].dt?1:-1)});
info.textContent=r.length?('검색 결과 '+r.length+'건'):'찾는 글이 없습니다. 다른 낱말로 찾아보세요.';
list.innerHTML=r.slice(0,40).map(function(x){var o=x[1];return'<a class="sr-it" href="'+o.u+'" style="--c:'+(C[o.g]||C.navy)+'"><span class="sr-c">'+esc(o.c)+'</span><span class="sr-t">'+hi(o.t,ws)+'</span><span class="sr-s">'+hi(snip(o,ws),ws)+'</span><span class="sr-d">'+o.dt+'</span></a>'}).join('')}
function open(q){ov.classList.add('on');document.body.style.overflow='hidden';if(q!=null)inp.value=q;setTimeout(function(){inp.focus()},60);load().then(run)}
function close(){ov.classList.remove('on');document.body.style.overflow=''}
inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(run,120)});
btn.addEventListener('click',function(){open()});
ov.querySelector('.sr-x').addEventListener('click',close);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&ov.classList.contains('on'))close()});
ov.querySelectorAll('.sr-k button').forEach(function(b){b.addEventListener('click',function(){inp.value=b.textContent;run();inp.blur()})});
ov.querySelector('form').addEventListener('submit',function(e){e.preventDefault();inp.blur()});
var m=location.search.match(/[?&]q=([^&]*)/);if(m)open(decodeURIComponent(m[1].replace(/\+/g,' ')));
})();
(function(){/* 12/1 사용자 "뒤로가기 하면 보던자리로 그대로 돌아가야" — 카드뉴스 보기·만화 영상·검색·휴대폰 메뉴 창을 연 채 뒤로 가기 = 창만 닫고 보던 자리 그대로(페이지 밖으로 나가지 않음) */
var OV=[['.cn-pop','.cn-x'],['#tnVid','.tnv-x'],['.srch','.sr-x']],popping=false,m=document.getElementById('mnav');
function els(){return OV.map(function(o){var e=document.querySelector(o[0]);return e?{e:e,x:o[1]}:null}).filter(Boolean)}
function anyOpen(){return els().some(function(o){return o.e.classList.contains('on')})||!!(m&&m.checked)}
function opened(){if(history.state&&history.state.ov)return;try{history.replaceState({ieumPos:{i:-1,id:'',off:window.scrollY||0}},'',location.href);history.pushState({ov:1},'',location.href)}catch(e){}}
function closed(){if(popping||anyOpen())return;if(history.state&&history.state.ov){popping=true;history.back();setTimeout(function(){popping=false},400)}}
els().forEach(function(o){var was=o.e.classList.contains('on');new MutationObserver(function(){var now=o.e.classList.contains('on');if(now===was)return;was=now;now?opened():closed()}).observe(o.e,{attributes:true,attributeFilter:['class']})});
if(m)m.addEventListener('change',function(){m.checked?opened():closed()});
addEventListener('popstate',function(){if(!anyOpen())return;popping=true;els().forEach(function(o){if(o.e.classList.contains('on')){var x=o.e.querySelector(o.x)||document.querySelector(o.x);if(x)x.click();else o.e.classList.remove('on')}});if(m&&m.checked){m.checked=false;m.dispatchEvent(new Event('change',{bubbles:true}))}setTimeout(function(){popping=false},400)});
})();

(function(){/* 12/1 사용자 "뒤로가기 하면 보던자리로 그대로" — 하위 쪽: ① 다른 쪽에 갔다가 뒤로 오면 떠난 자리로 ② 쪽 안(#) 이동 뒤 뒤로 가기도 그 자리로.
   머리 띠가 내려가면(40px 넘게) 작아지면서(높이 −14px) 글이 밀리므로, 되돌릴 때 먼저 작은 머리 띠로 맞춘 뒤 이동 */
var K='ieumY:'+location.pathname+location.search,hd=document.querySelector('header.hd');
function to(y){if(typeof y!=='number'||isNaN(y))return;if(hd&&y>40&&!hd.classList.contains('small')){hd.classList.add('ieum-notr');hd.classList.add('small');void hd.offsetHeight;setTimeout(function(){hd.classList.remove('ieum-notr')},60)}window.scrollTo(0,y)}
addEventListener('pagehide',function(){try{sessionStorage.setItem(K,String(Math.round(window.scrollY||0)))}catch(e){}});
function saved(){try{var v=sessionStorage.getItem(K);return v==null?NaN:+v}catch(e){return NaN}}
var nav=((performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||{}).type;
if(nav==='back_forward'){var y0=saved();if(y0>0){to(y0);addEventListener('DOMContentLoaded',function(){to(y0)});addEventListener('load',function(){to(y0);setTimeout(function(){to(y0)},120);setTimeout(function(){to(y0)},450);setTimeout(function(){to(y0)},800)})}}
addEventListener('pageshow',function(e){if(e.persisted){var y=saved();if(y>0){to(y);setTimeout(function(){to(y)},80);setTimeout(function(){to(y)},450);setTimeout(function(){to(y)},800)}}});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;try{var s=history.state&&typeof history.state==='object'?history.state:{};var n={};for(var k in s)n[k]=s[k];n.subY=Math.round(window.scrollY||0);history.replaceState(n,'',location.href)}catch(x){}},true);
addEventListener('popstate',function(e){var st=e.state||{},y=typeof st.subY==='number'?st.subY:(st.ieumPos&&st.ieumPos.i<0?st.ieumPos.off:null);if(y==null)return;setTimeout(function(){to(y)},0);setTimeout(function(){to(y)},120);setTimeout(function(){to(y)},450)});
})();
/* 1/1 글 안 금액이 줄 끝에서 "83억5, / 000만원"처럼 갈라지지 않게 한 덩어리로 묶는다(ieum-amt) */
(function(){function run(){var R=/(약?\d[\d,.]*(?:조|억|만|천|원|%|\d|,(?=\d))*)/;document.querySelectorAll('article h1,article h2,article h3,article p,article li,article td,article th,.nt,.pt,.case-h,.case-p,.vn-r b,.vn-r p,#dart dd,#dart p,#dart h3,#dart a').forEach(function(e){if(e.closest('a.kakao,svg'))return;var w=document.createTreeWalker(e,4),n,a=[];while(n=w.nextNode())if(/\d[,.]\d/.test(n.data)&&!n.parentNode.closest('.ieum-amt'))a.push(n);a.forEach(function(n){var f=document.createDocumentFragment();n.data.split(R).forEach(function(t,i){if(i%2&&/\d[,.]\d/.test(t)&&!/^\d{4}\.\d/.test(t)&&t.length<18){var b=document.createElement('bdi');b.className='ieum-amt';b.style.whiteSpace='nowrap';b.textContent=t;f.appendChild(b)}else if(t)f.appendChild(document.createTextNode(t))});n.parentNode.replaceChild(f,n)})})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()})();
