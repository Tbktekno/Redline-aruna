const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function dial(x,y,r,name,label,max,n){
 return `<g transform="translate(${x} ${y}) scale(${r/100})">
 <circle r="100" fill="url(#alloy)" stroke="#090604" stroke-width="6"/><circle r="91" fill="url(#face)" stroke="#999" stroke-width="2"/>
 ${range(n*5+1,i=>{
 const a=-135+i*270/(5*n)
 return `<g transform="rotate(${a})"><path stroke="${name==='rev'&&i>32?'#ff552a':'ivory'}" stroke-width="${i%5?1.3:3}" d="M0 -85v${i%5?6:13}"/>${i%5?'':`<text transform="translate(0 -60) rotate(${-a})" y="5" font-size="15">${Math.round(max*i/(5*n))}</text>`}</g>`})}
 <text y="-27" font-size="13">${label}</text>
 <path id="${name}" d="M-4 16L-1 -81H1L4 16Z" fill="#ff531e"/>
 <circle r="10" fill="url(#alloy)"/><circle r="6" fill="#151515"/>
 </g>`
}
export function cabin(el){
 el.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 1600 800" preserveAspectRatio="none">
 <defs>
 <linearGradient id="hide" x2="0" y2="1"><stop stop-color="#d39a70"/><stop offset=".14" stop-color="#a66a45"/><stop offset=".32" stop-color="#733f25"/><stop offset=".57" stop-color="#34180f"/><stop offset="1" stop-color="#130b09"/></linearGradient>
 <linearGradient id="alloy" x2=".23" y2="1">${['#434443','#ecf1f4','#a8b2b8','#fff','#788087','#dbe2e5','#35393e'].map((c,i)=>`<stop offset="${i/6}" stop-color="${c}"/>`).join('')}</linearGradient>
 <radialGradient id="face"><stop stop-color="#343a3f"/><stop offset=".8" stop-color="#101215"/><stop offset="1" stop-color="#020204"/></radialGradient>
 <radialGradient id="grip"><stop offset=".79" stop-color="#1e0c06"/><stop offset=".89" stop-color="#724027"/><stop offset=".96" stop-color="#a06642"/><stop offset="1" stop-color="#42251a"/></radialGradient>
 <pattern id="turned" width="12" height="12" patternUnits="userSpaceOnUse"><circle r="7" cx="6" cy="6" fill="url(#alloy)"/></pattern>
 </defs>
 <path fill="#1c110d" d="M0 0H1600V695L1430 44Q850 2 233 36L0 672Z"/>
 <path fill="url(#hide)" d="M0 457L230 36 40 606 0 626ZM1600 480L1430 44 1568 635H1600Z"/>
 <path fill="#161316" d="M0 592Q790 509 1600 584V800H0Z"/>
 <path fill="url(#hide)" d="M0 602Q760 516 1600 587V800H0Z"/>
 <path fill="none" stroke="#f7c196" stroke-width="2" stroke-dasharray="5 4" d="M0 611Q760 525 1600 596"/>
 <path fill="none" stroke="url(#alloy)" stroke-width="11" d="M0 720Q480 650 940 671T1280 640Q1400 596 1600 623"/>
 </svg>
 <svg id="cluster" viewBox="0 0 1600 500" text-anchor="middle" fill="ivory" font-family="B,sans-serif">
 <path fill="url(#hide)" d="M400 500Q431 86 800 86T1200 500"/>
 <path fill="#100d0c" stroke="#cca181" stroke-dasharray="4 4" stroke-width="2" d="M428 500Q457 108 800 108T1172 500"/>
 ${dial(800,245,94,'rev','RPM × 1000',8,8)}
 ${dial(642,264,70,'powerDial','PS',1000,5)}
 ${dial(958,264,70,'speedDial','km/h',420,7)}
 ${dial(554,324,39,'boostDial','N₂O',100,4)}
 ${dial(1046,324,39,'healthDial','%',100,4)}
 <rect x="755" y="264" width="90" height="31" rx="5" fill="#080a0b"/>
 <text id="dial" x="782" y="288" font-size="25"/>
 <text id="gearBox" x="827" y="288" fill="#ffab62" font-size="25"/>
 <g transform="translate(1335 200)">
 <rect x="-143" y="-10" width="286" height="560" rx="143" fill="url(#turned)" stroke="url(#alloy)" stroke-width="20"/>
 ${[-73,73].map(x=>`<g transform="translate(${x} 127)"><circle r="47" fill="url(#face)" stroke="url(#alloy)" stroke-width="8"/>${range(7,i=>`<path stroke="#909599" stroke-width="3" d="M-${Math.sqrt(1444-(i-3)**2*100)} ${(i-3)*10}h${2*Math.sqrt(1444-(i-3)**2*100)}"/>`)}<circle r="9" fill="url(#alloy)"/></g>`).join('')}
 <circle cy="49" r="31" fill="#161619" stroke="url(#alloy)" stroke-width="7"/>
 ${range(12,i=>`<path stroke="white" stroke-width="2" transform="rotate(${30*i} 0 49)" d="M0 23v5"/>`)}
 <path id="hours" stroke="white" stroke-width="3" d="M0 49V34"/><path id="minutes" stroke="white" stroke-width="2" d="M0 49V28"/>
 <circle cy="140" r="17" fill="#ba241c"/><text y="145" font-size="17">△</text>
 <rect x="-110" y="196" width="220" height="58" rx="29" fill="#141416" stroke="url(#alloy)" stroke-width="7"/>
 <text id="modelName" y="232" font-size="18" letter-spacing="3">VEYRON 16.4</text>
 ${[-86,86].map(x=>`<circle cx="${x}" cy="225" r="21" fill="url(#alloy)"/>`).join('')}</g>
 <g transform="translate(800 408)">
 ${[-1,1].map(i=>`<g transform="scale(${i} 1)"><rect x="201" y="-155" rx="17" width="49" height="194" fill="url(#alloy)"/><text fill="#222" x="225" y="-119" font-size="26">${i===1?'+':'−'}</text></g>`).join('')}
 <g id="rim">
 <circle r="295" fill="none" stroke="#1c0c06" stroke-width="65"/>
 <circle r="295" fill="none" stroke="url(#grip)" stroke-width="60"/>
 <circle r="270" fill="none" stroke="#d6a67c" stroke-width="2" stroke-dasharray="6 5"/>
 ${range(3,i=>`<g transform="rotate(${[0,180,90][i]})"><path d="M70 -39L298 -54Q278 0 298 42L70 33Z" fill="url(#alloy)" stroke="#231711" stroke-width="4"/><path fill="#2d1910" d="M100 -24L275 -37V21L100 19Z"/><circle cx="210" r="18" fill="url(#alloy)"/><circle cx="210" r="12" fill="url(#face)"/></g>`)}
 <circle r="117" fill="url(#alloy)" stroke="#120c0a" stroke-width="5"/><circle r="101" fill="#452619" stroke="#191311" stroke-width="3"/>
 <circle r="92" fill="none" stroke="#b98562" stroke-dasharray="4 4"/>
 <text id="pBadge" y="10" font-size="29" fill="#ff7316">McLAREN</text><g id="badge" fill="url(#alloy)" font-family="Georgia,serif" font-weight="bold" font-size="70"><text transform="scale(-1 1)" x="19" y="20">E</text><text x="19" y="20">B</text></g>
 </g></g></svg>`
}
