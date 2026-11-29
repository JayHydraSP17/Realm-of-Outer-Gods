/* The Sealed Reliquary — shared shell for the ward pages and the Codex.
   Puzzles and Codex pages arrive as codes from the DM. Codes are scrambled, not encrypted. */
(function(){
const GLYPH_SVG = {"sun": "<circle cx=\"20\" cy=\"20\" r=\"7\"/><line x1=\"31.0\" y1=\"20.0\" x2=\"37.0\" y2=\"20.0\"/><line x1=\"27.8\" y1=\"27.8\" x2=\"32.0\" y2=\"32.0\"/><line x1=\"20.0\" y1=\"31.0\" x2=\"20.0\" y2=\"37.0\"/><line x1=\"12.2\" y1=\"27.8\" x2=\"8.0\" y2=\"32.0\"/><line x1=\"9.0\" y1=\"20.0\" x2=\"3.0\" y2=\"20.0\"/><line x1=\"12.2\" y1=\"12.2\" x2=\"8.0\" y2=\"8.0\"/><line x1=\"20.0\" y1=\"9.0\" x2=\"20.0\" y2=\"3.0\"/><line x1=\"27.8\" y1=\"12.2\" x2=\"32.0\" y2=\"8.0\"/>", "crescent": "<path d=\"M26 7 A13.5 13.5 0 1 0 26 33 A10.5 10.5 0 1 1 26 7Z\"/>", "eclipse": "<circle cx=\"20\" cy=\"20\" r=\"13\"/><circle cx=\"24\" cy=\"17\" r=\"8.5\" fill=\"currentColor\" stroke=\"none\"/>", "scythe": "<path d=\"M13 35 L24 7\"/><path d=\"M24 7 Q35 9 35 22 Q29 14 22.5 12.5\"/>", "hourglass": "<path d=\"M11 6 H29 M11 34 H29 M13 6 Q13 17 20 20 Q27 17 27 6 M13 34 Q13 23 20 20 Q27 23 27 34\"/>", "scales": "<path d=\"M20 6 V33 M13 34 H27 M7 11 H33 M7 11 L3.5 21 H10.5 Z M33 11 L29.5 21 H36.5 Z\"/>", "fang": "<path d=\"M9 7 Q20 12 31 7 Q27 22 20 35 Q13 22 9 7Z\"/>", "clover": "<circle cx=\"20\" cy=\"20\" r=\"16\"/><circle cx=\"20\" cy=\"14\" r=\"4\"/><circle cx=\"20\" cy=\"26\" r=\"4\"/><circle cx=\"14\" cy=\"20\" r=\"4\"/><circle cx=\"26\" cy=\"20\" r=\"4\"/>", "serpent": "<path d=\"M28 8 Q12 7 14 15 Q16 21 24 22 Q33 24 27 32 Q20 37 11 32\"/><circle cx=\"29\" cy=\"8\" r=\"2.4\" fill=\"currentColor\" stroke=\"none\"/>", "crown": "<path d=\"M8 31 L6 12 L14 20 L20 7 L26 20 L34 12 L32 31 Z\"/>", "eye": "<path d=\"M3 20 Q20 5 37 20 Q20 35 3 20Z\"/><circle cx=\"20\" cy=\"20\" r=\"5\" fill=\"currentColor\" stroke=\"none\"/>", "die": "<rect x=\"8\" y=\"8\" width=\"24\" height=\"24\" rx=\"4\"/><circle cx=\"14\" cy=\"14\" r=\"2.3\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"20\" cy=\"20\" r=\"2.3\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"26\" cy=\"26\" r=\"2.3\" fill=\"currentColor\" stroke=\"none\"/>", "key": "<circle cx=\"12\" cy=\"20\" r=\"6\"/><path d=\"M18 20 H35 M30 20 V27 M35 20 V26\"/>", "grave": "<path d=\"M10 35 V16 Q10 6 20 6 Q30 6 30 16 V35 Z M20 12 V27 M15 17 H25\"/>", "sword": "<path d=\"M20 3 L23 9 V26 H17 V9 Z M11 26 H29 M20 26 V34 M16.5 36 H23.5\"/>", "chalice": "<path d=\"M10 7 H30 Q30 22 20 22 Q10 22 10 7 Z M20 22 V31 M13 34 H27\"/>", "feather": "<path d=\"M31 5 Q10 9 10 32 Q29 28 31 5 Z M7 35 L25 13\"/>", "tower": "<path d=\"M13 35 V12 H27 V35 Z M13 12 V6 H17 V9 H23 V6 H27 V12 M18 35 V28 H22 V35\"/>", "star": "<path d=\"M20 4 L24 15.5 L36 15.5 L26.5 23 L30 35 L20 27.5 L10 35 L13.5 23 L4 15.5 L16 15.5 Z\"/>", "ring": "<path d=\"M26 7 A14 14 0 1 1 14 7\"/><path d=\"M14 3 V11 M26 3 V11\"/>", "spiral": "<path d=\"M20 20 Q23 17 25 20 Q27 26 20 27 Q12 27 12 19 Q13 10 22 10 Q32 11 32 21 Q31 33 19 33 Q7 32 6 20\"/>", "tear": "<path d=\"M20 4 Q31 19 31 25 A11 11 0 0 1 9 25 Q9 19 20 4Z\"/>", "bell": "<path d=\"M11 28 Q11 10 20 9 Q29 10 29 28 Z M7 28 H33 M20 9 V5\"/><circle cx=\"20\" cy=\"32.5\" r=\"2.6\" fill=\"currentColor\" stroke=\"none\"/>", "gate": "<path d=\"M7 35 V18 Q7 5 20 5 Q33 5 33 18 V35 M14 35 V20 Q14 13 20 13 Q26 13 26 20 V35\"/>", "equinox": "<circle cx=\"20\" cy=\"20\" r=\"14\"/><path d=\"M20 6 A14 14 0 0 1 20 34 Z\" fill=\"currentColor\" stroke=\"none\"/>", "wing": "<path d=\"M5 31 Q9 7 35 7 Q29 13 31 15 Q23 17 25 21 Q17 23 19 27 Q12 27 5 31Z\"/>", "thorn": "<path d=\"M20 3 V37 M20 10 L28 5 M20 18 L12 12 M20 26 L28 20 M20 33 L12 28\"/>", "hand": "<path d=\"M12 35 V18 M12 18 V9 M17 22 V6 M22 22 V7 M27 23 V11 M12 30 Q20 37 28 30 V20 Q33 17 34 21 L29 31\"/>"};
const MORSE = {A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",G:"--.",H:"....",I:"..",J:".---",K:"-.-",L:".-..",M:"--",
  N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",S:"...",T:"-",U:"..-",V:"...-",W:".--",X:"-..-",Y:"-.--",Z:"--.."};
const CK = "RELIQUARY";
function unpack(c){ c=c.trim().replace(/\s+/g,""); if(!c.startsWith("RQ1.")) throw 0;
  const s=atob(c.slice(4).replace(/-/g,"+").replace(/_/g,"/")); const b=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++) b[i]=s.charCodeAt(i)^CK.charCodeAt(i%CK.length);
  return JSON.parse(new TextDecoder().decode(b)); }
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}, del(k){try{localStorage.removeItem(k)}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const svgOf=g=>GLYPH_SVG[g]?`<svg viewBox="0 0 40 40" aria-hidden="true">${GLYPH_SVG[g]}</svg>`:"";
let actx=null;
function tone(f,ms){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)();
  const o=actx.createOscillator(),g=actx.createGain(); o.frequency.value=f;
  g.gain.setValueAtTime(.12,actx.currentTime); g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+ms/1000);
  o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime+ms/1000);}catch(e){} }

/* mount a ward page. def = {ward, render(payload, api)} */
function mount(def){
  const $=id=>document.getElementById(id);
  const ward=$("ward"), body=$("body"), key="rq_"+def.ward;
  let P=null, fractures=0, cap=3, solved=false;
  function drawFrac(){ const n=Math.max(cap,fractures);
    $("frac").innerHTML=`Fractures&nbsp;${Array.from({length:n},(_,i)=>`<i class="${i<fractures?"on":""}"></i>`).join("")}`; }
  const api={
    strike(){ fractures++; drawFrac(); tone(110,350); ward.classList.remove("flash"); void ward.offsetWidth; ward.classList.add("flash"); api.onStrike&&api.onStrike(); },
    solve(){ solved=true; ward.classList.add("solved"); tone(880,250); setTimeout(()=>tone(1320,400),180); },
    get fractures(){return fractures}, get solved(){return solved}, body, tone, svgOf, MORSE, esc, onStrike:null
  };
  function load(code,o){
    P=o; fractures=o.f||0; cap=Math.max(3,o.cap||3); solved=false; ward.classList.remove("solved");
    $("insc").hidden=!o.i; $("insc").textContent=o.i||""; drawFrac();
    api.onStrike=null; def.render(o,api); store.set(key,code);
  }
  function tryCode(c,quiet){ try{ const o=unpack(c); if(o.w!==def.ward) throw "wrong"; load(c,o); return true; }
    catch(e){ if(!quiet){ const m=$("load-msg"); m.className="msg bad";
      m.textContent= e==="wrong" ? "That code is for a different ward." : "That code doesn't work. Copy the whole thing, starting with RQ1."; } return false; } }
  $("b-load").onclick=()=>{ if(tryCode($("load-code").value)){ $("load-code").value=""; const m=$("load-msg"); m.className="msg good"; m.textContent="The ward wakes."; } };
  $("b-restart").onclick=()=>{ const c=store.get(key); if(c) tryCode(c,true); };
  drawFrac();
  const last=store.get(key); if(!(last&&tryCode(last,true))){
    body.innerHTML=`<div class="empty">This ward is dormant.<br>Your DM will send you a code that starts with <b>RQ1.</b></div>`; }
}
window.RQ={mount,unpack,store,esc,svgOf,MORSE,tone};
})();
