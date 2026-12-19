/* 12/19 색 점 — apple_kit.py 가 씀 */
(function(){var RO={I:'r',II:'b',III:'p',IV:'p',V:'p',VI:'r'};
function by(t){t=t||'';if(/정책자금|지원금|보증|장려금|융자|재무|인사·노무|노무|법인전환|인증/.test(t))return 'y';if(/사업 리스크|리스크|중대재해|보안|영업비밀|개인정보|산재/.test(t))return 'r';if(/비상장|상속|증여|승계|가족법인/.test(t))return 'p';if(/퇴직|정관|자금 회수|배당|자기주식/.test(t))return 'b';return 'g'}
function tg(t){var m=/^(VI|IV|V|III|II|I)\s/.exec(t);return m?RO[m[1]]:by(t)}
function set(e,c){if(e&&e.getAttribute('data-dot')!==c)e.setAttribute('data-dot',c)}
function run(){var d=document;
d.querySelectorAll('#realRail .tag').forEach(function(t){set(t,tg(t.textContent.trim()))});
d.querySelectorAll('.h3-nw small').forEach(function(s){set(s,by(s.textContent))});
d.querySelectorAll('.ncard[data-g="etc"] .ncat,.case[data-g="etc"] .case-tag').forEach(function(x){var a=x.closest('.ncard,.case');if(a&&by(a.textContent)==='y')set(x,'y')})}
run();if(window.MutationObserver)new MutationObserver(run).observe(document.body,{childList:true,subtree:true})})();
