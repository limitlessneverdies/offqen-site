(function(){
"use strict";
var d=document,root=d.documentElement;root.classList.remove("no-js");
var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var header=d.querySelector(".site-header"),bar=d.querySelector(".scroll-progress span");
var layers=[].slice.call(d.querySelectorAll("[data-par]")),lastY=0;

// scroll: header state, progress bar, hero parallax
function onScroll(){
  var y=window.scrollY||0,h=root.scrollHeight-window.innerHeight;
  if(header){
    header.classList.toggle("scrolled",y>24);
    header.classList.toggle("hide",y>500&&y>lastY+2&&!d.body.classList.contains("lock"));
    if(y<lastY-2)header.classList.remove("hide");
  }
  if(bar)bar.style.transform="scaleX("+(h>0?Math.min(1,y/h):0)+")";
  if(!reduce&&y<window.innerHeight*1.5)layers.forEach(function(l){l.style.translate="0 "+(y*parseFloat(l.dataset.par)).toFixed(1)+"px"});
  lastY=y;
}
var tick=false;window.addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(function(){onScroll();tick=false})}},{passive:true});onScroll();

// nav hover pill
var nav=d.querySelector(".nav"),ind=nav&&nav.querySelector(".pill-ind");
if(nav&&ind){[].slice.call(nav.querySelectorAll("a:not(.nav-cta)")).forEach(function(a){a.addEventListener("mouseenter",function(){ind.style.left=a.offsetLeft+"px";ind.style.width=a.offsetWidth+"px"})})}

// magnetic buttons
if(!reduce&&window.matchMedia("(pointer:fine)").matches){
  [].slice.call(d.querySelectorAll(".magnet")).forEach(function(b){
    b.addEventListener("pointermove",function(e){var r=b.getBoundingClientRect();b.style.setProperty("--bx",((e.clientX-r.left-r.width/2)*.18).toFixed(1)+"px");b.style.setProperty("--by",((e.clientY-r.top-r.height/2)*.3).toFixed(1)+"px")});
    b.addEventListener("pointerleave",function(){b.style.setProperty("--bx","0px");b.style.setProperty("--by","0px")});
  });
}

// mobile menu
var btn=d.querySelector(".menu-btn"),menu=d.getElementById("mobile-menu");
function setMenu(open){
  if(!btn||!menu)return;
  menu.classList.toggle("open",open);btn.setAttribute("aria-expanded",open?"true":"false");
  btn.setAttribute("aria-label",open?"Close menu":"Open menu");
  d.body.classList.toggle("lock",open);var p=btn.querySelector("path");if(p)p.setAttribute("d",open?"M6 6l12 12M18 6L6 18":"M4 8h16M4 16h16");
  if(header){header.classList.toggle("menu-open",open);header.classList.remove("hide")}
  if(open){menu.removeAttribute("inert");setTimeout(function(){var a=menu.querySelector("a");if(a)a.focus()},150)}else menu.setAttribute("inert","");
}
if(btn&&menu){
  menu.setAttribute("inert","");
  btn.addEventListener("click",function(){setMenu(!menu.classList.contains("open"))});
  d.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&menu.classList.contains("open")){setMenu(false);btn.focus()}
    if(e.key==="Tab"&&menu.classList.contains("open")){
      var f=[btn].concat([].slice.call(menu.querySelectorAll("a"))),i=f.indexOf(d.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}
    }
  });
  menu.addEventListener("click",function(e){if(e.target.closest("a"))setMenu(false)});
  window.matchMedia("(min-width:981px)").addEventListener("change",function(m){if(m.matches)setMenu(false)});
}

// reveal
var els=[].slice.call(d.querySelectorAll(".reveal"));
if("IntersectionObserver" in window&&!reduce){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.15,rootMargin:"0px 0px -8% 0px"});
  els.forEach(function(e){io.observe(e)});
}else els.forEach(function(e){e.classList.add("in")});

// hero scene: no signal -> saved -> back online -> settled
var scene=d.getElementById("scene");
if(scene){
  var stx=d.getElementById("statusTx"),sbg=d.getElementById("statusBg"),cap=d.getElementById("sceneCap"),pk=d.getElementById("packet"),go=d.getElementById("packetGo");
  var S=[
    {c:"",t:"No signal",b:"#c9c3e6",cap:"Signal down. Payment saved on the phone.",ms:2200},
    {c:"",t:"Saved on phone",b:"#ffd23c",cap:"Signal down. Payment saved on the phone.",ms:2000},
    {c:"online",t:"Back online",b:"#9fd3ff",cap:"Signal back. Sending it through.",ms:1500,p:1},
    {c:"online settled",t:"Settled ✓",b:"#9ff0c4",cap:"Done. Both sides get a receipt.",ms:2800}
  ],si=0;
  (function step(){
    var s=S[si];scene.className="scene grain "+s.c;stx.textContent=s.t;sbg.setAttribute("fill",s.b);cap.textContent=s.cap;
    if(s.p&&pk&&go&&go.beginElement){pk.setAttribute("opacity","1");try{go.beginElement()}catch(e){}setTimeout(function(){pk.setAttribute("opacity","0")},1150)}
    si=(si+1)%S.length;setTimeout(step,s.ms);
  })();
}

// demo
var demo=d.getElementById("demo");
if(demo){
  var online=true,seg=demo.querySelector(".seg"),knob=seg.querySelector(".knob"),segBtns=[].slice.call(seg.querySelectorAll("button"));
  function placeKnob(){var a=seg.querySelector("[aria-pressed=true]");knob.style.left=a.offsetLeft+"px";knob.style.width=a.offsetWidth+"px"}
  segBtns.forEach(function(b){b.addEventListener("click",function(){
    segBtns.forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});placeKnob();
    var was=online;online=b.dataset.net==="on";demo.classList.toggle("offline",!online);
    if(online&&!was)flush();
  })});
  window.addEventListener("resize",placeKnob);setTimeout(placeKnob,50);

  // chart
  var svg=d.getElementById("chart"),N=36,pts=[],v=.85;for(var i=0;i<N;i++){v=.75+Math.random()*.2;pts.push(v)}
  var lab=d.getElementById("sigLabel"),val=d.getElementById("sigVal");
  function path(P){var s="M"+P[0][0]+" "+P[0][1];for(var i=0;i<P.length-1;i++){var p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    s+="C"+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+" "+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+" "+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+" "+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+" "+p2[0].toFixed(1)+" "+p2[1].toFixed(1)}return s}
  function draw(){
    var w=svg.clientWidth||500,h=svg.clientHeight||240,pt=34,pb=12,ph=h-pt-pb;svg.setAttribute("viewBox","0 0 "+w+" "+h);
    var P=pts.map(function(p,i){return[i/(N-1)*(w-56),pt+(1-p)*ph]}),last=P[P.length-1],cur=pts[N-1];
    var g="";for(var k=0;k<5;k++){var yy=(pt+ph*k/4).toFixed(1);g+='<line x1="0" x2="'+w+'" y1="'+yy+'" y2="'+yy+'"/>'}
    var lbl=cur<.15?"No signal":Math.round(cur*100)+"%",cw=lbl.length*7.6+22,cx=Math.min(Math.max(last[0]-cw/2,0),w-cw);
    svg.innerHTML='<defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(online?"#ff5c9d":"#4a23d4")+'" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
      '<g class="grid">'+g+'</g><path class="ar" d="'+path(P)+"L"+last[0]+" "+h+"L0 "+h+'Z"/><path class="ln" d="'+path(P)+'"/>'+
      '<line class="vline" x1="'+last[0]+'" x2="'+last[0]+'" y1="'+(last[1]+8)+'" y2="'+h+'"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="6" fill="#121015" stroke="#fff" stroke-width="3"/>'+
      '<g class="co"><rect x="'+cx+'" y="'+Math.max(last[1]-40,0)+'" width="'+cw+'" height="26" rx="13"/><text x="'+(cx+cw/2)+'" y="'+(Math.max(last[1]-40,0)+17.5)+'" text-anchor="middle">'+lbl+'</text></g>';
    var bars=Math.round(cur*4);lab.textContent=cur<.15?"No signal":cur<.5?"Weak signal":"Strong signal";val.textContent=bars+(bars===1?" bar":" bars");
  }
  function tickChart(){var t=online?.72+Math.random()*.24:.01+Math.random()*.06,p=pts[N-1];pts.shift();pts.push(p+(t-p)*.55);draw()}
  draw();setInterval(tickChart,reduce?1500:550);window.addEventListener("resize",draw);

  // payments
  var txs=[],list=d.getElementById("txs"),nW=d.getElementById("nWait"),nD=d.getElementById("nDone"),payBtn=d.getElementById("payBtn"),chips=[].slice.call(demo.querySelectorAll(".chipbtn")),sel=chips[0];
  chips.forEach(function(c){c.addEventListener("click",function(){sel=c;chips.forEach(function(x){x.setAttribute("aria-pressed",x===c?"true":"false")});payBtn.textContent="Pay ₹"+c.dataset.amt})});
  var LBL={w:"Waiting on phone",p:"Sending…",s:"Settled ✓"};
  function bump(el,n){if(el.textContent!==String(n)){el.textContent=n;el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump")}}
  function render(){
    if(!txs.length){list.innerHTML='<li class="empty">Pick a shop, then press pay. Try it offline too.</li>';return}
    list.innerHTML="";txs.slice(0,5).forEach(function(t){var li=d.createElement("li");if(!t.fresh)li.style.animation="none";t.fresh=false;
      li.innerHTML="<span><b>₹"+t.amt+"</b> · "+t.to+'</span><span class="st '+t.s+'">'+LBL[t.s]+"</span>";list.appendChild(li)});
    bump(nW,txs.filter(function(t){return t.s==="w"}).length);bump(nD,txs.filter(function(t){return t.s==="s"}).length);
  }
  function settle(t,delay){setTimeout(function(){t.s="p";render();setTimeout(function(){t.s="s";render()},700)},delay)}
  function flush(){var k=0;txs.slice().reverse().forEach(function(t){if(t.s==="w")settle(t,300+k++*650)})}
  payBtn.addEventListener("click",function(){var t={to:sel.dataset.to,amt:sel.dataset.amt,s:online?"p":"w",fresh:true};txs.unshift(t);render();if(online)setTimeout(function(){t.s="s";render()},800)});
}

// throwable pills
var box=d.getElementById("pillbox");
if(box){
  var pills=[].slice.call(box.querySelectorAll(".pl")),B=[],W=0,H=0,running=false,drag=null;
  function size(){W=box.clientWidth;H=box.clientHeight}
  function init(){size();B=pills.map(function(el,i){return{el:el,w:el.offsetWidth,h:el.offsetHeight,x:Math.random()*(W-el.offsetWidth),y:-80-i*70,vx:(Math.random()-.5)*3,vy:0,r:(Math.random()-.5)*16}})}
  function place(b){b.el.style.transform="translate("+b.x.toFixed(1)+"px,"+b.y.toFixed(1)+"px) rotate("+b.r.toFixed(1)+"deg)"}
  function stepPhys(){
    for(var it=0;it<2;it++)B.forEach(function(b){
      if(b===drag)return;
      b.vy+=.45/2;b.x+=b.vx/2;b.y+=b.vy/2;b.vx*=.995;
      if(b.y+b.h>H){b.y=H-b.h;b.vy*=-.35;b.vx*=.9;if(Math.abs(b.vy)<.6)b.vy=0}
      if(b.x<0){b.x=0;b.vx*=-.6}if(b.x+b.w>W){b.x=W-b.w;b.vx*=-.6}
    });
    for(var i=0;i<B.length;i++)for(var j=i+1;j<B.length;j++){
      var a=B[i],c=B[j],ox=Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x),oy=Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y);
      if(ox>0&&oy>0){
        var ma=a===drag?0:1,mc=c===drag?0:1,s=ma+mc;if(!s)continue;
        if(oy<ox){var dy=a.y<c.y?-oy:oy;a.y+=dy*ma/s;c.y-=dy*mc/s;var t=a.vy;if(ma)a.vy=c.vy*.4;if(mc)c.vy=t*.4}
        else{var dx=a.x<c.x?-ox:ox;a.x+=dx*ma/s;c.x-=dx*mc/s;var u=a.vx;if(ma)a.vx=c.vx*.5;if(mc)c.vx=u*.5}
      }
    }
    B.forEach(place);
    if(running)requestAnimationFrame(stepPhys);
  }
  function start(){if(running)return;running=true;requestAnimationFrame(stepPhys)}
  if(reduce||!("IntersectionObserver" in window)){
    size();var x=20,y=H-70;pills.forEach(function(el){if(x+el.offsetWidth>W-20){x=20;y-=56}el.style.transform="translate("+x+"px,"+y+"px)";x+=el.offsetWidth+10});
  }else{
    init();B.forEach(place);
    new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)start();else running=false})},{threshold:.2}).observe(box);
    window.addEventListener("resize",function(){size();B.forEach(function(b){b.x=Math.min(b.x,W-b.w);b.y=Math.min(b.y,H-b.h)})});
    var px=0,py=0,lx=0,ly=0;
    box.addEventListener("pointerdown",function(e){var el=e.target.closest(".pl");if(!el)return;drag=B[pills.indexOf(el)];var r=box.getBoundingClientRect();px=e.clientX-r.left-drag.x;py=e.clientY-r.top-drag.y;lx=e.clientX;ly=e.clientY;drag.vx=drag.vy=0;el.setPointerCapture(e.pointerId);el.style.zIndex=3});
    box.addEventListener("pointermove",function(e){if(!drag)return;var r=box.getBoundingClientRect();drag.x=Math.max(0,Math.min(W-drag.w,e.clientX-r.left-px));drag.y=Math.max(0,Math.min(H-drag.h,e.clientY-r.top-py));drag.vx=(e.clientX-lx)*.9;drag.vy=(e.clientY-ly)*.9;lx=e.clientX;ly=e.clientY});
    function drop(){if(drag){drag.el.style.zIndex="";drag.r=(Math.random()-.5)*20;drag=null}}
    box.addEventListener("pointerup",drop);box.addEventListener("pointercancel",drop);
  }
}

// footer year
var yr=d.getElementById("yr");if(yr)yr.textContent=new Date().getFullYear();

// contact form (used on /contact/)
var f=d.getElementById("contact-form");
if(f){
  var fs=d.getElementById("cf-fields");if(fs)fs.disabled=false;
  f.setAttribute("method","dialog");
  var sbox=d.getElementById("form-status");
  var rules={name:function(v){return v.trim().length>=2?"":"Please enter your name."},
    email:function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())?"":"Please enter a valid email address."},
    subject:function(v){return v.trim().length>=3?"":"Please enter a subject."},
    message:function(v){var n=v.trim().length;return n<20?"Please write at least 20 characters.":n>3000?"Please keep the message under 3000 characters.":""},
    consent:function(v,el){return el.checked?"":"Please confirm you have read the privacy policy."}};
  function check(el){var r=rules[el.name];if(!r)return true;var m=r(el.value,el);var e=d.getElementById("err-"+el.name);if(e)e.textContent=m;if(m)el.setAttribute("aria-invalid","true");else el.removeAttribute("aria-invalid");return !m}
  [].slice.call(f.elements).forEach(function(el){if(rules[el.name])el.addEventListener("blur",function(){check(el)})});
  f.addEventListener("submit",function(e){
    e.preventDefault();var ok=true,first=null;
    [].slice.call(f.elements).forEach(function(el){if(rules[el.name]&&!check(el)){ok=false;if(!first)first=el}});
    if(f.elements.website&&f.elements.website.value)return;
    sbox.hidden=false;
    if(!ok){sbox.dataset.kind="error";sbox.textContent="Some fields need attention.";first.focus();return}
    var endpoint=f.getAttribute("data-endpoint");
    if(!endpoint){sbox.dataset.kind="error";sbox.innerHTML="Your message has <strong>not</strong> been sent. The contact form is not connected to a server yet. Please email us directly at the address on this page.";return}
    sbox.dataset.kind="info";sbox.textContent="Sending…";
    var data={};["name","email","organization","subject","message"].forEach(function(k){data[k]=f.elements[k].value.trim()});
    fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
      .then(function(r){if(!r.ok)throw new Error("bad status");f.reset();sbox.dataset.kind="info";sbox.textContent="Thank you. Your message was received."})
      .catch(function(){sbox.dataset.kind="error";sbox.textContent="Your message could not be sent. Please try again later or email us directly."});
  });
}
})();
