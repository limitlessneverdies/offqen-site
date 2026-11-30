(function(){
"use strict";
var d=document,root=d.documentElement;root.classList.remove("no-js");
var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var header=d.querySelector(".site-header"),bar=d.querySelector(".scroll-progress span");
var layers=[].slice.call(d.querySelectorAll("[data-par]")),lastY=0;

// header state, progress bar, hero parallax
function onScroll(){
  var y=window.scrollY||0,h=root.scrollHeight-window.innerHeight;
  if(header){
    header.classList.toggle("scrolled",y>24);
    if(y>500&&y>lastY+2&&!d.body.classList.contains("lock"))header.classList.add("hide");
    if(y<lastY-2||y<500)header.classList.remove("hide");
  }
  if(bar)bar.style.transform="scaleX("+(h>0?Math.min(1,y/h):0)+")";
  if(!reduce&&y<window.innerHeight*1.5)layers.forEach(function(l){l.style.translate="0 "+(y*parseFloat(l.dataset.par)).toFixed(1)+"px"});
  lastY=y;
}
var tick=false;window.addEventListener("scroll",function(){if(!tick){tick=true;requestAnimationFrame(function(){onScroll();tick=false})}},{passive:true});onScroll();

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
  menu.classList.toggle("open",open);btn.setAttribute("aria-expanded",open?"true":"false");
  btn.setAttribute("aria-label",open?"Close menu":"Open menu");d.body.classList.toggle("lock",open);
  var p=btn.querySelector("path");if(p)p.setAttribute("d",open?"M6 6l12 12M18 6L6 18":"M4 8h16M4 16h16");
  if(header){header.classList.toggle("menu-open",open);header.classList.remove("hide")}
  if(open)menu.removeAttribute("inert");else menu.setAttribute("inert","");
}
if(btn&&menu){
  menu.setAttribute("inert","");
  btn.addEventListener("click",function(){setMenu(!menu.classList.contains("open"))});
  d.addEventListener("keydown",function(e){if(e.key==="Escape"&&menu.classList.contains("open")){setMenu(false);btn.focus()}});
  menu.addEventListener("click",function(e){if(e.target.closest("a"))setMenu(false)});
  window.matchMedia("(min-width:981px)").addEventListener("change",function(m){if(m.matches)setMenu(false)});
}

// reveal on scroll
var els=[].slice.call(d.querySelectorAll(".reveal"));
if("IntersectionObserver" in window&&!reduce){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.15,rootMargin:"0px 0px -8% 0px"});
  els.forEach(function(e){io.observe(e)});
}else els.forEach(function(e){e.classList.add("in")});

// hero scene loop
var scene=d.getElementById("scene");
if(scene){
  var stx=d.getElementById("statusTx"),sbg=d.getElementById("statusBg"),cap=d.getElementById("sceneCap"),pk=d.getElementById("packet"),go=d.getElementById("packetGo");
  var S=[
    {c:"",t:"No signal",b:"#c9c3e6",cap:"No signal. Payment signed on the phone.",ms:2000},
    {c:"",t:"Pending",b:"#ffd23c",cap:"Saved safely on both phones.",ms:2200},
    {c:"online",t:"Checking…",b:"#9fd3ff",cap:"Signal back. Checking the payment.",ms:1600,p:1},
    {c:"online settled",t:"Confirmed ✓",b:"#9ff0c4",cap:"Confirmed. Both sides get a receipt.",ms:2800}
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
  var txs=[],list=d.getElementById("txs"),tA=d.getElementById("tAvail"),tO=d.getElementById("tOff"),tP=d.getElementById("tPend"),msg=d.getElementById("demoMsg"),payBtn=d.getElementById("payBtn"),chips=[].slice.call(demo.querySelectorAll(".chipbtn")),sel=chips[0];
  var avail=10000,offLeft=0,fmtN=function(n){return n.toLocaleString("en-IN")};
  var LBL={w:"Pending",p:"Checking…",s:"Confirmed ✓",r:"Needs signal"};
  function say(t,err){msg.textContent=t;msg.classList.toggle("err",!!err)}
  function bump(el,v){v=String(v);if(el.textContent!==v){el.textContent=v;el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump")}}
  function render(){
    bump(tA,fmtN(avail));bump(tO,online?"—":fmtN(offLeft));bump(tP,txs.filter(function(t){return t.s==="w"}).length);
    if(!txs.length){list.innerHTML='<li class="empty">Pick a shop, then press pay.</li>';return}
    list.innerHTML="";txs.slice(0,5).forEach(function(t){var li=d.createElement("li");if(!t.fresh)li.style.animation="none";t.fresh=false;
      li.innerHTML="<span><b>NPR "+fmtN(t.amt)+"</b> · "+t.to+'</span><span class="st '+t.s+'">'+LBL[t.s]+"</span>";list.appendChild(li)});
  }
  function confirmTx(t,delay){setTimeout(function(){t.s="p";render();setTimeout(function(){t.s="s";avail-=t.amt;render()},750)},delay)}
  function placeKnob(){var a=seg.querySelector("[aria-pressed=true]");knob.style.left=a.offsetLeft+"px";knob.style.width=a.offsetWidth+"px"}
  segBtns.forEach(function(b){b.addEventListener("click",function(){
    var now=b.dataset.net==="on";if(now===online)return;
    segBtns.forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});placeKnob();
    online=now;demo.classList.toggle("offline",!online);
    if(online){var k=0;offLeft=0;txs.slice().reverse().forEach(function(t){if(t.s==="w")confirmTx(t,300+k++*700)});say(k?"Back online. Confirming your payments…":"")}
    else{offLeft=Math.floor(avail*.5);say("Offline. NPR "+fmtN(offLeft)+" set aside for offline spending.")}
    render();
  })});
  window.addEventListener("resize",placeKnob);setTimeout(placeKnob,60);
  chips.forEach(function(c){c.addEventListener("click",function(){sel=c;chips.forEach(function(x){x.setAttribute("aria-pressed",x===c?"true":"false")});payBtn.textContent="Pay NPR "+fmtN(+c.dataset.amt)})});
  payBtn.addEventListener("click",function(){
    var amt=+sel.dataset.amt,t={to:sel.dataset.to,amt:amt,fresh:true};
    if(online){
      if(amt>avail){say("Not enough balance.",true);return}
      say("");t.s="p";txs.unshift(t);render();setTimeout(function(){t.s="s";avail-=amt;render()},800);
    }else if(amt>offLeft){
      t.s="r";txs.unshift(t);say("That's more than your offline allowance. This one needs a signal.",true);render();
    }else{
      offLeft-=amt;t.s="w";txs.unshift(t);say("Signed on your phone. It'll confirm when you're back online.");render();
    }
  });

  // signal chart
  var svg=d.getElementById("chart"),N=36,pts=[];for(var i=0;i<N;i++)pts.push(.75+Math.random()*.2);
  var lab=d.getElementById("sigLabel"),val=d.getElementById("sigVal");
  function path(P){var s="M"+P[0][0]+" "+P[0][1];for(var i=0;i<P.length-1;i++){var p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    s+="C"+(p1[0]+(p2[0]-p0[0])/6).toFixed(1)+" "+(p1[1]+(p2[1]-p0[1])/6).toFixed(1)+" "+(p2[0]-(p3[0]-p1[0])/6).toFixed(1)+" "+(p2[1]-(p3[1]-p1[1])/6).toFixed(1)+" "+p2[0].toFixed(1)+" "+p2[1].toFixed(1)}return s}
  function draw(){
    var w=svg.clientWidth||500,h=svg.clientHeight||240,pt=34,pb=12,ph=h-pt-pb;svg.setAttribute("viewBox","0 0 "+w+" "+h);
    var P=pts.map(function(p,i){return[i/(N-1)*(w-56),pt+(1-p)*ph]}),last=P[N-1],cur=pts[N-1];
    var g="";for(var k=0;k<5;k++){var yy=(pt+ph*k/4).toFixed(1);g+='<line x1="0" x2="'+w+'" y1="'+yy+'" y2="'+yy+'"/>'}
    var lbl=cur<.15?"No signal":Math.round(cur*100)+"%",cw=lbl.length*7.6+22,cx=Math.min(Math.max(last[0]-cw/2,0),w-cw),cy=Math.max(last[1]-40,0);
    svg.innerHTML='<defs><linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(online?"#ff5c9d":"#4a23d4")+'" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'+
      '<g class="grid">'+g+'</g><path class="ar" d="'+path(P)+"L"+last[0]+" "+h+"L0 "+h+'Z"/><path class="ln" d="'+path(P)+'"/>'+
      '<line class="vline" x1="'+last[0]+'" x2="'+last[0]+'" y1="'+(last[1]+8)+'" y2="'+h+'"/><circle cx="'+last[0]+'" cy="'+last[1]+'" r="6" fill="#121015" stroke="#fff" stroke-width="3"/>'+
      '<g class="co"><rect x="'+cx+'" y="'+cy+'" width="'+cw+'" height="26" rx="13"/><text x="'+(cx+cw/2)+'" y="'+(cy+17.5)+'" text-anchor="middle">'+lbl+'</text></g>';
    var bars=Math.round(cur*4);lab.textContent=cur<.15?"No signal":cur<.5?"Weak signal":"Strong signal";val.textContent=bars+(bars===1?" bar":" bars");
  }
  draw();setInterval(function(){var t=online?.72+Math.random()*.24:.01+Math.random()*.06,p=pts[N-1];pts.shift();pts.push(p+(t-p)*.55);draw()},reduce?1500:550);
  window.addEventListener("resize",draw);
  render();
}

// linked-records demo
var chain=d.getElementById("chain");
if(chain){
  var res=d.getElementById("chainRes"),cells=[],timers=[];
  for(var c=0;c<10;c++){var el=d.createElement("div");chain.appendChild(el);cells.push(el)}
  var label=function(i){return"<b>"+("0"+(i+1)).slice(-2)+"</b>"};
  function reset(){timers.forEach(clearTimeout);timers=[];cells.forEach(function(el,i){el.className="ok";el.innerHTML=label(i)+"OK"});res.className="chain-res";res.textContent="All 10 payments check out."}
  reset();
  d.getElementById("tamper").addEventListener("click",function(){
    reset();cells[3].className="edit";cells[3].innerHTML=label(3)+"edited";res.textContent="Payment 04 changed…";
    for(var i=4;i<10;i++)(function(i){timers.push(setTimeout(function(){cells[i].className="bad";cells[i].innerHTML=label(i)+"broken"},350+(i-4)*170))})(i);
    timers.push(setTimeout(function(){res.className="chain-res bad";res.textContent="Caught. Every payment after 04 no longer matches."},350+6*170));
  });
  d.getElementById("restore").addEventListener("click",reset);
}

// throwable pills
var box=d.getElementById("pillbox");
if(box){
  var pills=[].slice.call(box.querySelectorAll(".pl")),B=[],W=0,H=0,running=false,drag=null;
  function size(){W=box.clientWidth;H=box.clientHeight}
  function place(b){b.el.style.transform="translate("+b.x.toFixed(1)+"px,"+b.y.toFixed(1)+"px) rotate("+b.r.toFixed(1)+"deg)"}
  function stepPhys(){
    for(var it=0;it<2;it++)B.forEach(function(b){
      if(b===drag)return;
      b.vy+=.225;b.x+=b.vx/2;b.y+=b.vy/2;b.vx*=.995;
      if(b.y+b.h>H){b.y=H-b.h;b.vy*=-.35;b.vx*=.9;if(Math.abs(b.vy)<.6)b.vy=0}
      if(b.x<0){b.x=0;b.vx*=-.6}if(b.x+b.w>W){b.x=W-b.w;b.vx*=-.6}
    });
    for(var i=0;i<B.length;i++)for(var j=i+1;j<B.length;j++){
      var a=B[i],o=B[j],ox=Math.min(a.x+a.w,o.x+o.w)-Math.max(a.x,o.x),oy=Math.min(a.y+a.h,o.y+o.h)-Math.max(a.y,o.y);
      if(ox>0&&oy>0){
        var ma=a===drag?0:1,mo=o===drag?0:1,s=ma+mo;if(!s)continue;
        if(oy<ox){var dy=a.y<o.y?-oy:oy;a.y+=dy*ma/s;o.y-=dy*mo/s;var t=a.vy;if(ma)a.vy=o.vy*.4;if(mo)o.vy=t*.4}
        else{var dx=a.x<o.x?-ox:ox;a.x+=dx*ma/s;o.x-=dx*mo/s;var u=a.vx;if(ma)a.vx=o.vx*.5;if(mo)o.vx=u*.5}
      }
    }
    B.forEach(place);if(running)requestAnimationFrame(stepPhys);
  }
  size();
  if(reduce||!("IntersectionObserver" in window)){
    var x=20,y=H-70;pills.forEach(function(el){if(x+el.offsetWidth>W-20){x=20;y-=56}el.style.transform="translate("+x+"px,"+y+"px)";x+=el.offsetWidth+10});
  }else{
    B=pills.map(function(el,i){return{el:el,w:el.offsetWidth,h:el.offsetHeight,x:Math.random()*(W-el.offsetWidth),y:-80-i*70,vx:(Math.random()-.5)*3,vy:0,r:(Math.random()-.5)*16}});
    B.forEach(place);
    new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){if(!running){running=true;requestAnimationFrame(stepPhys)}}else running=false})},{threshold:.2}).observe(box);
    window.addEventListener("resize",function(){size();B.forEach(function(b){b.x=Math.min(b.x,W-b.w);b.y=Math.min(b.y,H-b.h)})});
    var px=0,py=0,lx=0,ly=0;
    box.addEventListener("pointerdown",function(e){var el=e.target.closest(".pl");if(!el)return;drag=B[pills.indexOf(el)];var r=box.getBoundingClientRect();px=e.clientX-r.left-drag.x;py=e.clientY-r.top-drag.y;lx=e.clientX;ly=e.clientY;drag.vx=drag.vy=0;el.setPointerCapture(e.pointerId);el.style.zIndex=3});
    box.addEventListener("pointermove",function(e){if(!drag)return;var r=box.getBoundingClientRect();drag.x=Math.max(0,Math.min(W-drag.w,e.clientX-r.left-px));drag.y=Math.max(0,Math.min(H-drag.h,e.clientY-r.top-py));drag.vx=(e.clientX-lx)*.9;drag.vy=(e.clientY-ly)*.9;lx=e.clientX;ly=e.clientY});
    var drop=function(){if(drag){drag.el.style.zIndex="";drag.r=(Math.random()-.5)*20;drag=null}};
    box.addEventListener("pointerup",drop);box.addEventListener("pointercancel",drop);
  }
}

// footer year
var yr=d.getElementById("yr");if(yr)yr.textContent=new Date().getFullYear();

// contact form (used on /contact/)
var f=d.getElementById("contact-form");
if(f){
  var fs=d.getElementById("cf-fields");if(fs)fs.disabled=false;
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
    if(!endpoint){sbox.dataset.kind="error";sbox.innerHTML="Your message has <strong>not</strong> been sent. The form isn&rsquo;t connected yet. Please email info@jiteshprakash.com.np or info@bishowdeeplimitless.com.np.";return}
    sbox.dataset.kind="info";sbox.textContent="Sending…";
    var data={};["name","email","organization","subject","message"].forEach(function(k){if(f.elements[k])data[k]=f.elements[k].value.trim()});
    fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
      .then(function(r){if(!r.ok)throw new Error("bad status");f.reset();sbox.dataset.kind="info";sbox.textContent="Thank you. Your message was received."})
      .catch(function(){sbox.dataset.kind="error";sbox.textContent="Your message could not be sent. Please try again later or email us directly."});
  });
}
})();
