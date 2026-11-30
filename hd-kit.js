(function(){
var hd=document.querySelector('header.hd'),hero=document.getElementById('v2hero'),g=hd&&hd.querySelector('.v2gnb');if(!hd||!g)return;
function setH(){document.documentElement.style.setProperty('--hdh',hd.offsetHeight+'px')}
function tr(){var z=innerWidth>=1100&&hero&&scrollY<hero.offsetTop+hero.offsetHeight-72,m=hd.classList.contains('mega');hd.classList.toggle('tr',!!(z&&!m));hd.classList.toggle('trm',!!(z&&m))}
g.addEventListener('mouseenter',function(){hd.classList.add('mega');tr()});
hd.addEventListener('mouseleave',function(){hd.classList.remove('mega');tr()});
g.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){hd.classList.remove('mega');setTimeout(tr,50)})});
addEventListener('scroll',tr,{passive:true});addEventListener('resize',function(){setH();tr()});setH();tr();
})();
(function(){
var btn=document.querySelector('.srch-btn'),ov=document.getElementById('srch');if(!btn||!ov)return;
var inp=ov.querySelector('input'),list=ov.querySelector('.sr-list'),info=ov.querySelector('.sr-info'),data=null,tm;
var C={safety:'#9A3B32',labor:'#2E6B66',grant:'#5E7A8A',nts:'#5B6E3A',inherit:'#6B4A8A',fund:'#9A5B2C',navy:'#232220'};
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