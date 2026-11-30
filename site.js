(function(){
"use strict";
var d=document;

// mobile menu
var btn=d.querySelector(".menu-btn"),menu=d.getElementById("mobile-menu");
function setMenu(open){
  menu.classList.toggle("open",open);btn.setAttribute("aria-expanded",open?"true":"false");
  btn.setAttribute("aria-label",open?"Close menu":"Open menu");d.body.classList.toggle("lock",open);
  var p=btn.querySelector("path");if(p)p.setAttribute("d",open?"M6 6l12 12M18 6L6 18":"M4 8h16M4 16h16");
}
if(btn&&menu){
  btn.addEventListener("click",function(){setMenu(!menu.classList.contains("open"))});
  d.addEventListener("keydown",function(e){if(e.key==="Escape"&&menu.classList.contains("open")){setMenu(false);btn.focus()}});
  menu.addEventListener("click",function(e){if(e.target.closest("a"))setMenu(false)});
  window.matchMedia("(min-width:901px)").addEventListener("change",function(m){if(m.matches)setMenu(false)});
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
    if(!endpoint){sbox.dataset.kind="error";sbox.innerHTML="Your message has <strong>not</strong> been sent. The form isn&rsquo;t connected yet. Please email info@jiteshprakash.com.np or bishowdeeplimitless@gmail.com.";return}
    sbox.dataset.kind="info";sbox.textContent="Sending…";
    var data={};["name","email","organization","subject","message"].forEach(function(k){if(f.elements[k])data[k]=f.elements[k].value.trim()});
    fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})
      .then(function(r){if(!r.ok)throw new Error("bad status");f.reset();sbox.dataset.kind="info";sbox.textContent="Thank you. Your message was received."})
      .catch(function(){sbox.dataset.kind="error";sbox.textContent="Your message could not be sent. Please try again later or email us directly."});
  });
}
})();
