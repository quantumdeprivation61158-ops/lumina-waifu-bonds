/* ============================================================
   LUMINA WAIFU BONDS — game.js
   Cozy engine: bonds, gifts, dates, mini-games, unlocks, saves.
   ============================================================ */
"use strict";

/* ---------------- utilities ---------------- */
const $  = (s, el=document) => el.querySelector(s);
const $$ = (s, el=document) => [...el.querySelectorAll(s)];
const rand = (a,b) => a + Math.random()*(b-a);
const chance = p => Math.random() < p;
const pick = arr => arr[Math.floor(Math.random()*arr.length)];
const todayStr = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const clamp = (v,a,b) => Math.max(a, Math.min(b,v));

/* ---------------- state ---------------- */
let state = null;

function defaultWaifuState(){
  return {
    aff: 0, outfit: "default", petname: "name", style: "romantic", pacing: "standard",
    tease: 50, energy: 50, actionsToday: 0, actionsDate: "", momentPending: false,
    memories: [], vaultSeen: 0,
  };
}
function defaultState(){
  const w = {};
  WAIFUS.forEach(x => w[x.id] = defaultWaifuState());
  return {
    ver: 1,
    player: { name: "Friend", petals: CFG.START_PETALS, streak: 0, lastDaily: "", daysVisited: [], giftsGiven: 0, summons: 0, bestGrades: {} },
    w,
    unlocked: WAIFUS.filter(x => x.starter).map(x => x.id),
    specialMemories: [],
    flags: { onboarded: false, salonDone: false, mitsukiPastry: false, amaneBlessing: false },
  };
}
function save(){ try{ localStorage.setItem(CFG.SAVE_KEY, JSON.stringify(state)); }catch(e){} }
function load(){
  try{
    const raw = localStorage.getItem(CFG.SAVE_KEY);
    if(!raw) return defaultState();
    const s = JSON.parse(raw);
    const d = defaultState();
    // merge: keep saved values, fill any new fields
    s.player = Object.assign(d.player, s.player || {});
    s.flags  = Object.assign(d.flags, s.flags || {});
    WAIFUS.forEach(x => { s.w[x.id] = Object.assign(defaultWaifuState(), (s.w||{})[x.id] || {}); });
    s.unlocked = Array.isArray(s.unlocked) && s.unlocked.length ? s.unlocked : d.unlocked;
    s.specialMemories = s.specialMemories || [];
    return s;
  }catch(e){ return defaultState(); }
}

/* ---------------- content helpers ---------------- */
const wById = id => WAIFUS.find(x => x.id === id);
const giftById = id => GIFTS.find(g => g.id === id);
const locById = id => LOCATIONS.find(l => l.id === id);

function bondLevel(aff){
  let cur = BOND_LEVELS[0];
  for(const b of BOND_LEVELS){ if(aff >= b.at) cur = b; }
  return cur;
}
function nextLevel(aff){
  for(const b of BOND_LEVELS){ if(aff < b.at) return b; }
  return null;
}
function tierOf(lv){ return lv <= 3 ? "low" : lv <= 6 ? "med" : "high"; }
function totalBondLevels(){
  return state.unlocked.reduce((n,id) => n + bondLevel(state.w[id].aff).lv, 0);
}

function petNameFor(w){
  const ws = state.w[w.id];
  if(ws.petname === "name") return state.player.name;
  return ws.petname;
}
function fill(line, w){
  return line.replaceAll("{you}", state.player.name).replaceAll("{pet}", petNameFor(w));
}

/* normalize dialogue entries: string | {s,x} */
function lineText(l){ return typeof l === "string" ? l : l.x; }
function lineMood(l){ return typeof l === "string" ? null : (l.s || null); }

/* slider-weighted pick from a pool */
function pickLine(w, pool){
  const ws = state.w[w.id];
  const weights = pool.map(l => {
    const m = lineMood(l);
    if(!m) return 1;
    let base;
    if(m === "tease")      base = ws.tease/50;
    else if(m === "tender")base = (100-ws.tease)/50;
    else if(m === "energetic") base = ws.energy/50;
    else                   base = (100-ws.energy)/50; // calm
    if(ws.style === "romantic"  && m === "tender") base += .35;
    if(ws.style === "playful"   && m === "tease")  base += .35;
    if(ws.style === "gentle"    && m === "calm")   base += .35;
    return Math.max(.15, base);
  });
  let t = weights.reduce((a,b)=>a+b,0) * Math.random();
  for(let i=0;i<pool.length;i++){ t -= weights[i]; if(t<=0) return pool[i]; }
  return pool[pool.length-1];
}

/* Seren's Thread-Sight: hidden fate lines for other companions */
const FATE_LINES = {
  kohaku:  "Seren told me my thread was amber before I ever met you. I told her amber is simply what patience looks like when it finally pays off.",
  shiori:  "The Starweaver returns books to my shelf sometimes. Lately every one she brings back has your name pencilled where mine used to sit alone.",
  hinata:  "Seren-san said my thread 'sings'. THREADS CAN'T SING. ...She said yours hums the harmony. Okay. Maybe threads can sing a LITTLE.",
  yukine:  "The weaver says snow-threads usually fray alone. Mine didn't. It found a warm one to wind around. ...You. It's you. She made me practice saying that.",
  ryuka:   "Seren appraised my thread-of-fate at 'beyond the vault's insurance tier'. I have never respected a bureaucrat more.",
  mitsuki: "Seren trades me starlight for pastries. She let slip that my thread's been rising like proofing dough since you first walked in. Bakers can't unhear that.",
  amane:   "The Starweaver says rain-threads usually run downhill and away. Mine pooled. Right here. She seemed very smug about the weaving.",
  camellia:"Seren attended a soirée once, centuries ago. She whispered last week: 'Your thread finally matches your chandeliers, darling.' I have not stopped preening.",
};

/* ---------------- FX ---------------- */
const fxLayer = () => $("#fx-layer");
function heartsAt(x, y, n=7, big=false){
  const icons = ["💗","💖","✨","💕","♥"];
  for(let i=0;i<n;i++){
    const el = document.createElement("div");
    el.className = "fx-heart";
    el.textContent = pick(icons);
    el.style.left = (x + rand(-30,30)) + "px";
    el.style.top  = (y + rand(-10,10)) + "px";
    el.style.setProperty("--dx", rand(-60,60)+"px");
    el.style.setProperty("--rot", rand(-40,40)+"deg");
    if(big) el.style.fontSize = rand(1.4,2.2)+"rem";
    fxLayer().appendChild(el);
    setTimeout(()=>el.remove(), 1700);
  }
}
function burstAt(x, y, color="#e8b86a", n=14){
  for(let i=0;i<n;i++){
    const el = document.createElement("div");
    el.className = "fx-burst";
    el.style.left = x+"px"; el.style.top = y+"px";
    el.style.background = color;
    const ang = rand(0, Math.PI*2), dist = rand(40,120);
    el.style.setProperty("--dx", Math.cos(ang)*dist+"px");
    el.style.setProperty("--dy", Math.sin(ang)*dist+"px");
    fxLayer().appendChild(el);
    setTimeout(()=>el.remove(), 1000);
  }
}
function centerFx(big=false){
  heartsAt(innerWidth/2, innerHeight/2, big?16:8, big);
  if(big) burstAt(innerWidth/2, innerHeight/2, "#f28bb4", 20);
}
function toast(html){
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = html;
  $("#toasts").appendChild(el);
  setTimeout(()=>el.remove(), 3200);
}

/* ---------------- video availability ---------------- */
const media = { summon: true, trailer: true };
function watchVideo(el, key){
  if(!el) { media[key] = false; return; }
  const src = el.querySelector("source");
  const fail = () => { media[key] = false; el.classList.add("hidden"); };
  el.addEventListener("error", fail);
  if(src) src.addEventListener("error", fail);
}

/* ---------------- views ---------------- */
let currentView = "hub";
let currentWaifu = null;

function showView(name){
  currentView = name;
  ["hub","waifu","roster","memories","summon"].forEach(v => {
    $("#view-"+v).classList.toggle("hidden", v!==name);
  });
  $$(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  if(name === "hub") renderHub();
  if(name === "roster") renderRoster();
  if(name === "memories") renderMemories();
  if(name === "summon") renderSummon();
  window.scrollTo({top:0, behavior:"smooth"});
}

/* ---------------- petals / header ---------------- */
function renderHeader(){
  $("#petal-num").textContent = state.player.petals;
  $("#streak-num").textContent = state.player.streak;
}
function addPetals(n){
  state.player.petals = Math.max(0, state.player.petals + n);
  renderHeader(); save();
}

/* ---------------- affection engine ---------------- */
function pacingMult(ws){ return ws.pacing==="swift" ? 1.3 : ws.pacing==="heartfelt" ? .7 : 1; }
function freshnessMult(ws){
  const t = todayStr();
  if(ws.actionsDate !== t){ ws.actionsDate = t; ws.actionsToday = 0; }
  const a = ws.actionsToday;
  return a < CFG.RICH_ACTIONS_PER_DAY ? 1 : a < CFG.RICH_ACTIONS_PER_DAY*2 ? .5 : .25;
}

function gainAff(w, base, opts={}){
  const ws = state.w[w.id];
  const before = bondLevel(ws.aff).lv;
  let amt = base * pacingMult(ws) * freshnessMult(ws);
  ws.actionsToday++;
  let resonance = false;
  if(base > 0 && chance(CFG.RESONANCE_CHANCE)){ amt *= 2; resonance = true; }
  amt = Math.round(amt);
  ws.aff = Math.max(0, ws.aff + amt);
  const after = bondLevel(ws.aff).lv;

  if(resonance){
    centerFx(true);
    toast(`💞 <b>Resonance!</b> ${w.name} felt that twice as deeply (+${amt})`);
  } else if(amt > 0 && !opts.quiet){
    toast(`+${amt} affection with <b>${w.name}</b>`);
  } else if(amt < 0){
    toast(`${w.name} is a little deflated… (${amt})`);
  }

  save();
  renderHeader();
  if(currentView==="waifu" && currentWaifu===w.id) renderBond(w);

  if(after > before) onLevelUp(w, before, after);
  checkUnlocks();
  return amt;
}

function onLevelUp(w, from, to){
  const ws = state.w[w.id];
  addPetals(25);
  toast(`✦ <b>${w.name}</b> reached Bond ${to} — “${bondLevel(ws.aff).name}” (+25 ✿)`);
  centerFx(true);
  // queue milestone scenes for every crossed level
  const queue = [];
  for(let lv=from+1; lv<=to; lv++){
    const m = (w.milestones||{})[lv];
    if(m && !ws.memories.includes("m"+lv)){
      ws.memories.push("m"+lv);
      queue.push({lv, m});
    }
  }
  save();
  const playNext = () => {
    const item = queue.shift();
    if(!item) { if(currentView==="waifu") renderRoom(); return; }
    showScene({
      kicker: "MEMORY UNLOCKED — BOND " + item.lv,
      title: item.m.title,
      text: fill(item.m.text, w),
      art: portraitOf(w),
      accent: w.accent,
      onDone: playNext,
    });
  };
  playNext();
}

/* ---------------- unlock engine ---------------- */
function isUnlocked(id){ return state.unlocked.includes(id); }

function condMet(w){
  const c = w.unlockCond || {};
  switch(c.type){
    case "starter": return true;
    case "streak":  return state.player.streak >= c.days;
    case "days":    return state.player.daysVisited.length >= c.days;
    case "gifts":   return state.player.giftsGiven >= c.count;
    case "totalLv": return totalBondLevels() >= c.lv;
    case "minigameA": {
      const g = state.player.bestGrades || {};
      return Object.values(g).some(x => x==="S" || x==="A");
    }
    case "allStarters": {
      return WAIFUS.filter(x=>x.starter).every(x => bondLevel(state.w[x.id].aff).lv >= c.lv);
    }
    default: return false;
  }
}

function checkUnlocks(){
  WAIFUS.forEach(w => {
    if(!isUnlocked(w.id) && condMet(w)) unlockWaifu(w, "Your bond called her here.");
  });
  // Nocturne Salon special memory
  if(!state.flags.salonDone && isUnlocked("camellia")){
    const camLv = bondLevel(state.w.camellia.aff).lv;
    const others = state.unlocked.filter(id => id!=="camellia" && bondLevel(state.w[id].aff).lv >= 4);
    if(camLv >= 4 && others.length >= 2){
      state.flags.salonDone = true;
      state.specialMemories.push("nocturne_salon");
      save();
      const sm = SPECIAL_MEMORIES[0];
      showScene({ kicker:"✦ SPECIAL MEMORY UNLOCKED ✦", title: sm.title, text: sm.text, art: sm.img, accent: "#c987b0" });
    }
  }
}

function unlockWaifu(w, reason){
  state.unlocked.push(w.id);
  save();
  showReveal({
    kicker: w.legendary ? "✦ LEGENDARY BOND ✦" : "NEW COMPANION",
    title: `${w.name}, ${w.title}`,
    body: `${w.bio}\n\n${reason || ""}`,
    img: portraitOf(w),
    video: media.summon,
    legendary: !!w.legendary,
  });
  if(currentView==="hub") renderHub();
  if(currentView==="roster") renderRoster();
}

/* ---------------- daily check-in ---------------- */
function dailyCheck(){
  const t = todayStr();
  if(state.player.lastDaily === t) return;

  const yesterday = (() => { const d=new Date(); d.setDate(d.getDate()-1);
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; })();
  state.player.streak = (state.player.lastDaily === yesterday) ? state.player.streak + 1 : 1;
  state.player.lastDaily = t;
  if(!state.player.daysVisited.includes(t)) state.player.daysVisited.push(t);

  // roll companion moments
  state.unlocked.forEach(id => { state.w[id].momentPending = chance(CFG.MOMENT_CHANCE); });

  let reward = CFG.DAILY_BASE + CFG.DAILY_STREAK_BONUS * Math.min(state.player.streak, 7);
  let bonusNote = "";
  if(state.flags.amaneBlessing){
    reward += 40; state.flags.amaneBlessing = false;
    bonusNote = " ☔→☀️ Amane's sunshower blessing rains extra petals!";
  }

  // greeting from your closest companion
  const best = state.unlocked
    .map(id => ({id, aff: state.w[id].aff}))
    .sort((a,b)=>b.aff-a.aff)[0];
  const bw = wById(best.id);
  const pool = bw.talk[tierOf(bondLevel(best.aff).lv)];
  const line = fill(lineText(pickLine(bw, pool)), bw);

  $("#daily-title").textContent = state.player.streak > 1
    ? `Day ${state.player.streak} together ✦` : "Welcome back ✦";
  $("#daily-line").textContent = `${bw.name}: “${line}”` + bonusNote;
  $("#daily-reward").textContent = `+${reward} ✿ Star Petals`;
  $("#overlay-daily").classList.remove("hidden");
  $("#btn-daily-claim").onclick = () => {
    $("#overlay-daily").classList.add("hidden");
    addPetals(reward);
    centerFx();
    checkUnlocks();
    renderHub();
  };
  save();
}

/* ---------------- hub ---------------- */
function portraitOf(w){
  const ws = state.w[w.id];
  const fit = (w.outfits||[]).find(o => o.id === ws.outfit);
  return (fit && fit.img) || w.img.portrait;
}

function renderHub(){
  renderHeader();
  const hg = $("#hub-greeting");
  hg.textContent = `The lanterns are lit for you, ${state.player.name}.`;

  // Yukine frost letter
  const fl = $("#frost-letter");
  if(isUnlocked("yukine") && state.player.streak >= 2){
    fl.classList.remove("hidden");
    fl.textContent = `❄ A frost-flower message glows on your window — Yukine: “Day ${state.player.streak}. I counted. I always count. …Come in warm.”`;
  } else fl.classList.add("hidden");

  const grid = $("#hub-cards");
  grid.innerHTML = "";
  state.unlocked.forEach(id => grid.appendChild(waifuCard(wById(id))));

  const lockedCount = WAIFUS.length - state.unlocked.length;
  $("#hub-locked-strip").textContent = lockedCount > 0
    ? `${lockedCount} companion${lockedCount>1?"s":""} still wait beyond the lanternlight…`
    : "Every companion has found their way to you. ✦";
}

function waifuCard(w, locked=false){
  const ws = state.w[w.id];
  const lv = bondLevel(ws.aff);
  const nxt = nextLevel(ws.aff);
  const card = document.createElement("div");
  card.className = "wcard" + (locked ? " locked":"") + (w.legendary ? " ssr":"");
  card.style.setProperty("--accent", w.accent);
  card.style.setProperty("--accent-soft", w.accentSoft);

  const art = document.createElement("div");
  art.className = "art";
  art.style.backgroundImage = `url("${portraitOf(w)}")`;
  const noart = document.createElement("div");
  noart.className = "noart"; noart.textContent = "✦";
  testImage(portraitOf(w), ok => { if(!ok){ art.style.backgroundImage="none"; art.appendChild(noart); } });
  card.appendChild(art);

  if(!locked && ws.momentPending){
    const b = document.createElement("div");
    b.className = "badge-moment"; b.textContent = "💫"; b.title = "She has something to tell you";
    card.appendChild(b);
  }

  const meta = document.createElement("div");
  meta.className = "meta";
  const h = document.createElement("h3"); h.textContent = w.name;
  const a = document.createElement("div"); a.className="arch"; a.textContent = `${w.archetype} · ${w.rarity}`;
  meta.append(h, a);
  if(!locked){
    const bm = document.createElement("div"); bm.className = "bond-mini";
    const bar = document.createElement("div"); bar.className="bond-bar";
    const fillEl = document.createElement("div"); fillEl.className="bond-fill";
    fillEl.style.width = bondPct(ws.aff)+"%";
    bar.appendChild(fillEl);
    const lvEl = document.createElement("span"); lvEl.className="lv"; lvEl.textContent = "Bond "+lv.lv;
    bm.append(bar, lvEl);
    meta.appendChild(bm);
  }
  card.appendChild(meta);

  if(locked){
    const li = document.createElement("div"); li.className="lockinfo";
    const sil = document.createElement("div"); sil.className="locksil"; sil.textContent = w.legendary ? "🌌" : "🔒";
    const nm = document.createElement("div"); nm.className="lockname"; nm.textContent = "??? — " + w.archetype;
    const cond = document.createElement("div"); cond.className="lockcond";
    cond.textContent = (w.unlockCond.label || "A mystery…") + (w.legendary ? "" : "  ·  or Summon ✦");
    li.append(sil, nm, cond);
    card.appendChild(li);
  } else {
    card.addEventListener("click", () => openRoom(w.id));
  }
  return card;
}

function bondPct(aff){
  const cur = bondLevel(aff), nxt = nextLevel(aff);
  if(!nxt) return 100;
  return Math.round(((aff - cur.at) / (nxt.at - cur.at)) * 100);
}

function testImage(src, cb){
  const im = new Image();
  im.onload = () => cb(true);
  im.onerror = () => cb(false);
  im.src = src;
}

/* ---------------- roster ---------------- */
function renderRoster(){
  const grid = $("#roster-grid");
  grid.innerHTML = "";
  WAIFUS.forEach(w => grid.appendChild(waifuCard(w, !isUnlocked(w.id))));
}

/* ---------------- memories ---------------- */
function renderMemories(){
  const grid = $("#memories-grid");
  grid.innerHTML = "";
  let count = 0;
  WAIFUS.forEach(w => {
    const ws = state.w[w.id];
    (ws.memories||[]).forEach(key => {
      const lv = parseInt(key.slice(1),10);
      const m = (w.milestones||{})[lv];
      if(!m) return;
      count++;
      grid.appendChild(memCard(w.name, w.accent, m.title, fill(m.text,w), portraitOf(w), () => {
        showScene({kicker:`MEMORY — BOND ${lv}`, title:m.title, text:fill(m.text,w), art:portraitOf(w), accent:w.accent});
      }));
    });
  });
  state.specialMemories.forEach(id => {
    const sm = SPECIAL_MEMORIES.find(x=>x.id===id);
    if(!sm) return;
    count++;
    grid.appendChild(memCard("Everyone", "#e8b86a", sm.title, sm.text, sm.img, () => {
      showScene({kicker:"✦ SPECIAL MEMORY ✦", title:sm.title, text:sm.text, art:sm.img, accent:"#e8b86a"});
    }, true));
  });
  $("#memories-sub").textContent = count
    ? `${count} pages written. More milestones are waiting.`
    : "No pages yet — grow a bond to Level 3 to write the first one.";
}
function memCard(who, accent, title, text, thumb, onClick, special=false){
  const el = document.createElement("div");
  el.className = "mem" + (special?" special":"");
  el.style.setProperty("--accent", accent);
  if(thumb){
    const t = document.createElement("div"); t.className="mem-thumb";
    t.style.backgroundImage = `url("${thumb}")`;
    el.appendChild(t);
  }
  const whoEl = document.createElement("div"); whoEl.className="mem-who"; whoEl.textContent = who;
  const h = document.createElement("h4"); h.textContent = title;
  const p = document.createElement("p"); p.textContent = text;
  el.append(whoEl, h, p);
  el.addEventListener("click", onClick);
  return el;
}

/* ---------------- summon ---------------- */
function lockedSummonPool(){
  return WAIFUS.filter(w => !isUnlocked(w.id) && !w.legendary);
}
function renderSummon(){
  $("#summon-cost").textContent = CFG.SUMMON_COST;
  const pool = lockedSummonPool();
  const odds = $("#summon-odds");
  odds.innerHTML = "";
  WAIFUS.filter(w=>!w.starter).forEach(w => {
    const c = document.createElement("span");
    c.className = "chip";
    if(isUnlocked(w.id)) c.textContent = `✓ ${w.name}`;
    else if(w.legendary) c.textContent = `🌌 ??? — bond your starters to Lv 5`;
    else c.textContent = `✦ ??? — ${w.archetype}`;
    odds.appendChild(c);
  });
  const btn = $("#btn-summon");
  const hint = $("#summon-hint");
  if(pool.length === 0){
    btn.disabled = true;
    hint.textContent = isUnlocked("seren")
      ? "The loom is quiet. Every thread has found you."
      : "Only the Starweaver remains — and she cannot be summoned. Grow your three starters to Bond 5.";
  } else {
    btn.disabled = state.player.petals < CFG.SUMMON_COST;
    hint.textContent = btn.disabled
      ? `You need ${CFG.SUMMON_COST - state.player.petals} more ✿ — talk, play, and check in daily to earn petals.`
      : `${pool.length} companion${pool.length>1?"s":""} can answer tonight. Fair odds, no duplicates, ever.`;
  }
}
function doSummon(){
  const pool = lockedSummonPool();
  if(pool.length === 0 || state.player.petals < CFG.SUMMON_COST) return;
  addPetals(-CFG.SUMMON_COST);
  state.player.summons++;
  const w = pick(pool);
  unlockWaifu(w, "The loom shivered — a new thread answered your call.");
  renderSummon();
}

/* ---------------- reveal / scene overlays ---------------- */
const revealQueue = [];
function showReveal(args){
  if(!$("#overlay-reward").classList.contains("hidden")){
    revealQueue.push(args);   // never overwrite a reveal the player hasn't seen
    return;
  }
  displayReveal(args);
}
function displayReveal({kicker, title, body, img, video=false, legendary=false}){
  const ov = $("#overlay-reward");
  const vid = $("#reveal-video");
  const card = $("#reveal-card");
  $("#reveal-kicker").textContent = kicker;
  $("#reveal-title").textContent = title;
  $("#reveal-body").textContent = body;
  const imEl = $("#reveal-img");
  const fb = $("#reveal-fallback");
  imEl.src = img || "";
  fb.classList.add("hidden");
  testImage(img, ok => { if(!ok){ imEl.style.display="none"; fb.classList.remove("hidden"); } else { imEl.style.display="block"; } });

  ov.classList.remove("hidden");
  card.classList.add("hidden");
  if(video && media.summon){
    vid.classList.remove("hidden");
    vid.currentTime = 0;
    vid.muted = false;
    vid.play().catch(()=>{ vid.muted = true; vid.play().catch(()=>{}); });
    const showCard = () => { card.classList.remove("hidden"); centerFx(true); };
    vid.onended = showCard;
    setTimeout(showCard, 16000); // safety
  } else {
    vid.classList.add("hidden");
    card.classList.remove("hidden");
    centerFx(legendary);
  }
  $("#btn-reveal-close").onclick = () => {
    vid.pause();
    ov.classList.add("hidden");
    if(currentView==="hub") renderHub();
    if(currentView==="roster") renderRoster();
    if(revealQueue.length) displayReveal(revealQueue.shift());
  };
}

let sceneDone = null;
function showScene({kicker, title, text, art, accent, choices, onDone}){
  const ov = $("#overlay-scene");
  $("#scene-kicker").textContent = kicker || "SCENE";
  $("#scene-title").textContent = title || "";
  $("#scene-text").textContent = text || "";
  const artEl = $("#scene-art");
  if(art){
    artEl.classList.add("has");
    artEl.style.backgroundImage = `url("${art}")`;
    testImage(art, ok => { if(!ok) artEl.classList.remove("has"); });
  } else artEl.classList.remove("has");
  $("#scene-modal").style.borderColor = accent || "";
  const chBox = $("#scene-choices");
  const nextBtn = $("#btn-scene-next");
  chBox.innerHTML = "";
  if(choices && choices.length){
    chBox.classList.remove("hidden");
    nextBtn.classList.add("hidden");
    choices.forEach(c => {
      const b = document.createElement("button");
      b.className = "btn";
      b.textContent = c.label;
      b.onclick = () => c.onPick();
      chBox.appendChild(b);
    });
  } else {
    chBox.classList.add("hidden");
    nextBtn.classList.remove("hidden");
  }
  sceneDone = onDone || null;
  ov.classList.remove("hidden");
}
function closeScene(){
  $("#overlay-scene").classList.add("hidden");
  const cb = sceneDone; sceneDone = null;
  if(cb) cb();
}

/* ---------------- companion room ---------------- */
function openRoom(id){
  currentWaifu = id;
  showView("waifu");
  renderRoom();
  const w = wById(id);
  const ws = state.w[id];
  const pool = w.talk[tierOf(bondLevel(ws.aff).lv)];
  setDialogue(w, fill(lineText(pickLine(w, pool)), w));
  switchTab("talk");
}

function renderRoom(){
  const w = wById(currentWaifu);
  const ws = state.w[w.id];
  const frame = $("#portrait-frame");
  frame.style.setProperty("--accent", w.accent);
  frame.style.setProperty("--accent-soft", w.accentSoft);
  $("#view-waifu").style.setProperty("--accent", w.accent);
  $("#view-waifu").style.setProperty("--accent-soft", w.accentSoft);

  const img = $("#w-portrait");
  img.src = portraitOf(w);
  frame.classList.remove("noimg");
  testImage(portraitOf(w), ok => frame.classList.toggle("noimg", !ok));

  $("#w-name").textContent = w.name;
  $("#w-title").textContent = w.title;
  $("#w-archetype").textContent = w.archetype;
  $("#w-rarity").textContent = w.rarity;
  $("#moment-badge").classList.toggle("hidden", !ws.momentPending);

  renderBond(w);
  renderHookRow(w);
  renderGifts(w);
  renderLocations(w);
  renderMinigames(w);
  renderStyle(w);
  $("#dlg-name").textContent = w.name;
  $("#talk-hint").textContent = `Her favorite gifts: ${w.favGifts.map(id=>giftById(id).icon+" "+giftById(id).name).join(", ")}.`;
}

function renderBond(w){
  const ws = state.w[w.id];
  const lv = bondLevel(ws.aff), nxt = nextLevel(ws.aff);
  $("#w-bondlv").textContent = "Bond " + lv.lv;
  $("#w-bondname").textContent = lv.name;
  $("#w-bondfill").style.width = bondPct(ws.aff) + "%";
  $("#w-bondnext").textContent = nxt
    ? `${ws.aff} / ${nxt.at} — next: “${nxt.name}”`
    : `${ws.aff} — her heart is entirely, permanently yours.`;
}

function renderHookRow(w){
  let row = $("#hook-row");
  if(!row){
    row = document.createElement("div");
    row.id = "hook-row";
    row.style.cssText = "margin-top:10px;font-size:1.05rem;letter-spacing:2px;min-height:24px;";
    $(".bond-block").appendChild(row);
  }
  const lv = bondLevel(state.w[w.id].aff).lv;
  const marks = { kohaku:"🏮", shiori:"📚", hinata:"♪", yukine:"❄", ryuka:"🪙", mitsuki:"🥮", amane:"☔", camellia:"🕯️", seren:"✦" };
  row.title = w.hook;
  row.textContent = (marks[w.id]||"✦").repeat(Math.min(lv,10)) + "  ·  " + w.hook.split("—")[0].trim();
  row.style.opacity = .8;

  // Ryūka's Moment Vault button
  let vaultBtn = $("#vault-btn");
  if(vaultBtn) vaultBtn.remove();
  if(w.id === "ryuka"){
    vaultBtn = document.createElement("button");
    vaultBtn.id = "vault-btn";
    vaultBtn.className = "btn btn-ghost";
    vaultBtn.style.marginTop = "10px";
    vaultBtn.textContent = "🗃️ Open the Moment Vault";
    vaultBtn.onclick = openVault;
    $(".bond-block").appendChild(vaultBtn);
  }
}
function openVault(){
  const all = [];
  WAIFUS.forEach(x => (state.w[x.id].memories||[]).forEach(k => {
    const m = (x.milestones||{})[parseInt(k.slice(1),10)];
    if(m) all.push({x, m});
  }));
  if(all.length === 0){
    showScene({kicker:"THE MOMENT VAULT", title:"Still being curated",
      text:"Ryūka pats an empty pedestal. “The vault awaits its first exhibit. Go make something worth hoarding, my dear. I have shelves.”",
      accent:"#58c99a"});
    return;
  }
  const {x, m} = pick(all);
  showScene({kicker:"FROM THE MOMENT VAULT", title:m.title,
    text: fill(m.text, x) + "\n\nRyūka, softly: “Appraised and priceless. It stays in the collection.”",
    art: portraitOf(x), accent:"#58c99a"});
}

/* tabs */
function switchTab(name){
  $$("#room-tabs .tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
  ["talk","gift","date","play","style"].forEach(t => $("#tab-"+t).classList.toggle("hidden", t!==name));
}

function setDialogue(w, text, rare=false){
  $("#dlg-name").textContent = w.name;
  const el = $("#dlg-text");
  el.textContent = text;
  el.classList.toggle("rare-line", rare);
}

/* ---------------- actions: talk / comfort / moment ---------------- */
function doTalk(){
  const w = wById(currentWaifu);
  const ws = state.w[w.id];
  const lv = bondLevel(ws.aff).lv;
  // rare line?
  let rarePool = [...(w.rare||[])];
  if(isUnlocked("seren") && FATE_LINES[w.id]) rarePool.push(FATE_LINES[w.id]);
  if(rarePool.length && chance(CFG.RARE_CHANCE)){
    const line = fill(pick(rarePool), w);
    setDialogue(w, line, true);
    centerFx(true);
    toast(`✨ A rare moment with <b>${w.name}</b> (+bonus)`);
    gainAff(w, 12, {quiet:true});
    addPetals(6);
    return;
  }
  const pool = w.talk[tierOf(lv)];
  setDialogue(w, fill(lineText(pickLine(w, pool)), w));
  gainAff(w, 6);
  addPetals(4);
  const r = $("#dialogue-box").getBoundingClientRect();
  heartsAt(r.left + r.width/2, r.top + 30, 4);
}

function doComfort(){
  const w = wById(currentWaifu);
  setDialogue(w, fill(pick(w.comfort), w));
  gainAff(w, 7);
  addPetals(4);
  toast(`🫖 ${w.name} needed that today.`);
  if(isUnlocked("mitsuki") && !state.flags.mitsukiPastry){
    state.flags.mitsukiPastry = true; save();
    toast(`🥮 Mitsuki left a mood pastry — your next mini-game gets +10 score!`);
  }
}

function doMoment(){
  const w = wById(currentWaifu);
  const ws = state.w[w.id];
  if(!ws.momentPending) return;
  ws.momentPending = false;
  $("#moment-badge").classList.add("hidden");
  const line = chance(.35) && w.rare?.length ? pick(w.rare) : lineText(pickLine(w, w.talk[tierOf(bondLevel(ws.aff).lv)]));
  showScene({
    kicker: "SHE CAME TO FIND YOU",
    title: `${w.name} was waiting`,
    text: fill(line, w) + "\n\n(+8 affection · +15 ✿)",
    art: portraitOf(w),
    accent: w.accent,
    onDone: () => { gainAff(w, 8, {quiet:true}); addPetals(15); if(currentView==="hub") renderHub(); },
  });
  save();
}

/* ---------------- gifts ---------------- */
function renderGifts(w){
  const grid = $("#gift-grid");
  grid.innerHTML = "";
  GIFTS.forEach(g => {
    const el = document.createElement("div");
    el.className = "gift" + (w.favGifts.includes(g.id) ? " fav":"") + (state.player.petals < g.cost ? " cant":"");
    el.innerHTML = `<div class="g-icon">${g.icon}</div><div class="g-name"></div><div class="g-cost">${g.cost} ✿</div>`;
    el.querySelector(".g-name").textContent = g.name;
    el.addEventListener("click", (ev) => giveGift(w, g, ev));
    grid.appendChild(el);
  });
}

function giveGift(w, g, ev){
  if(state.player.petals < g.cost){ toast("Not enough ✿ — spend time together to earn more."); return; }
  addPetals(-g.cost);
  state.player.giftsGiven++;

  const finish = (tier) => {
    const reacts = w.giftReact || {};
    const pool = (reacts[tier] && reacts[tier].length) ? reacts[tier] : (reacts.neutral || ["…Thank you."]);
    setDialogue(w, fill(pick(pool), w), tier==="loved");
    const gains = { loved: 18, liked: 10, neutral: 6, disliked: -4 };
    gainAff(w, gains[tier]);
    if(ev && tier!=="disliked") heartsAt(ev.clientX, ev.clientY, tier==="loved" ? 12 : 6, tier==="loved");
    if(tier==="loved") burstAt(ev?.clientX ?? innerWidth/2, ev?.clientY ?? innerHeight/2, w.accent, 16);
    renderGifts(w);
    save();
  };

  if(g.mystery){
    setDialogue(w, "She unties the ribbon slowly… the box glows… ✦");
    const roll = Math.random();
    const tier = roll < .20 ? "loved" : roll < .55 ? "liked" : roll < .85 ? "neutral" : "disliked";
    setTimeout(()=>finish(tier), 1100);
  } else {
    const tier = w.favGifts.includes(g.id) ? "loved"
               : w.likedGifts.includes(g.id) ? "liked"
               : w.dislikedGifts.includes(g.id) ? "disliked" : "neutral";
    finish(tier);
  }
}

/* ---------------- dates ---------------- */
function renderLocations(w){
  const grid = $("#loc-grid");
  grid.innerHTML = "";
  LOCATIONS.forEach(loc => {
    const el = document.createElement("div");
    el.className = "loc";
    el.style.background = loc.fallback;
    testImage(loc.img, ok => { if(ok) el.style.backgroundImage = `url("${loc.img}")`; });
    el.innerHTML = `<div class="loc-meta"><h4></h4><p></p></div>`;
    el.querySelector("h4").textContent = loc.name;
    el.querySelector("p").textContent = loc.tagline;
    el.addEventListener("click", () => startDate(w, loc));
    grid.appendChild(el);
  });
}

const GENERIC_DATE = {
  shrine: {
    prompt: "The lanterns are lighting, one by one.",
    a: { label:"Light one together", best:true, line:"Your hands meet over the little flame. The lantern catches — and holds — like some things just do." },
    b: { label:"Make a wish at the pond", line:"Two coins, one splash. The koi keep your secrets. She smiles like she heard yours anyway." },
    close: "The moon walks you both to the gate. Neither of you hurries.",
  },
  library: {
    prompt: "Shiori leaves a candle and two cups, and vanishes tactfully.",
    a: { label:"Read to her quietly", best:true, line:"Somewhere around the second chapter she stops watching the page and starts watching you read it." },
    b: { label:"Trade favorite stories", line:"Hers is older than the café. Yours makes her laugh into her tea. Fair trade." },
    close: "The candle is a stub. Neither of you noticed it happening.",
  },
  festival: {
    prompt: "The night market unrolls in gold and neon.",
    a: { label:"Share festival food", best:true, line:"One skewer, two people, zero dignity. The vendor gives you a second one 'on the house, for the couple'." },
    b: { label:"Watch the street performers", line:"A drummer pulls the crowd into rhythm. You catch her swaying before she catches herself." },
    close: "Fireworks bloom. In the light between them, she's looking at you.",
  },
};

function startDate(w, loc){
  const ws = state.w[w.id];
  const own = (w.dates||{})[loc.id];
  const arrive = own ? own.arrive : (w.dateLines?.[loc.id] || `${w.name} takes it all in beside you.`);
  const beats = own ? own.choice : GENERIC_DATE[loc.id];
  const close = own ? own.close : GENERIC_DATE[loc.id].close;
  const art = loc.img;

  showScene({
    kicker: `DATE — ${loc.name.toUpperCase()}`,
    title: `An evening with ${w.name}`,
    text: fill(arrive, w),
    art, accent: w.accent,
    onDone: () => {
      showScene({
        kicker: `DATE — ${loc.name.toUpperCase()}`,
        title: beats.prompt,
        text: "What do you do?",
        art, accent: w.accent,
        choices: [
          { label: beats.a.label, onPick: () => dateBeat(w, loc, beats.a, close, art) },
          { label: beats.b.label, onPick: () => dateBeat(w, loc, beats.b, close, art) },
        ],
      });
    },
  });
}

function dateBeat(w, loc, opt, close, art){
  const lv = bondLevel(state.w[w.id].aff).lv;
  const perfect = !!opt.best && lv >= 4;
  showScene({
    kicker: perfect ? "✦ A PERFECT MOMENT ✦" : "THE EVENING TURNS",
    title: opt.label,
    text: fill(opt.line, w),
    art, accent: w.accent,
    onDone: () => {
      const surprise = chance(CFG.SURPRISE_DATE_CHANCE) && (w.surprise?.length);
      const closing = fill(close, w)
        + (perfect && w.datePerfect ? "\n\n" + fill(w.datePerfect, w) : "")
        + (surprise ? "\n\n✨ " + fill(pick(w.surprise), w) : "");
      showScene({
        kicker: perfect ? "PERFECT DATE" : "WALKING HOME",
        title: perfect ? "She'll remember tonight." : "A good night.",
        text: closing + `\n\n(+${perfect?22:14} affection · +10 ✿)`,
        art, accent: w.accent,
        onDone: () => {
          gainAff(w, perfect ? 22 : 14, {quiet:true});
          addPetals(10);
          if(w.id === "amane"){ state.flags.amaneBlessing = true; save(); toast("☔→☀️ A sunshower follows you home — tomorrow's check-in will be blessed."); }
          centerFx(perfect);
        },
      });
    },
  });
}

/* ---------------- mini-games ---------------- */
function renderMinigames(w){
  const grid = $("#mg-grid");
  grid.innerHTML = "";
  MINIGAMES.forEach(mg => {
    const el = document.createElement("div");
    el.className = "mg";
    const best = (state.player.bestGrades||{})[mg.id];
    el.innerHTML = `<div class="mg-icon">${mg.icon}</div><h4></h4><p></p>${best?`<div class="mg-best">Best: ${best}</div>`:""}`;
    el.querySelector("h4").textContent = mg.name;
    el.querySelector("p").textContent = mg.blurb;
    el.addEventListener("click", () => openMinigame(mg.id, w));
    grid.appendChild(el);
  });
}

let mgCleanup = null;
function openMinigame(id, w){
  $("#overlay-minigame").classList.remove("hidden");
  const mg = MINIGAMES.find(m=>m.id===id);
  $("#mg-title").textContent = `${mg.icon} ${mg.name} — with ${w.name}`;
  const stage = $("#mg-stage");
  stage.innerHTML = "";
  if(id==="tea") teaGame(stage, w);
  if(id==="pairs") pairsGame(stage, w);
  if(id==="stroll") strollGame(stage, w);
}
function closeMinigame(){
  if(mgCleanup){ mgCleanup(); mgCleanup = null; }
  $("#overlay-minigame").classList.add("hidden");
}

function gradeOf(score){ return score>=90?"S":score>=72?"A":score>=50?"B":"C"; }

function finishMinigame(stage, w, id, rawScore, flavor){
  let score = rawScore;
  let pastryNote = "";
  if(state.flags.mitsukiPastry){
    score += 10; state.flags.mitsukiPastry = false;
    pastryNote = "  🥮 Mitsuki's mood pastry: +10!";
  }
  score = clamp(Math.round(score), 0, 100);
  const grade = gradeOf(score);
  const petals = Math.round(score/3);
  const aff = Math.max(2, Math.round(score/8));
  const prevBest = (state.player.bestGrades||{})[id];
  const order = {S:4,A:3,B:2,C:1};
  if(!prevBest || order[grade] > order[prevBest]) state.player.bestGrades[id] = grade;
  save();

  stage.innerHTML = `<div class="mg-result">
      <div class="mg-grade">${grade}</div>
      <p id="mg-flavor"></p>
      <p><b>+${petals} ✿ · +${aff} affection</b>${pastryNote}</p>
      <button class="btn btn-gold" id="mg-done">Lovely ✦</button>
    </div>`;
  $("#mg-flavor").textContent = flavor[grade];
  $("#mg-done").onclick = () => {
    closeMinigame();
    addPetals(petals);
    gainAff(w, aff, {quiet:true});
    toast(`${w.name}: that was ${grade==="S"?"perfect":"lovely"}. (+${aff} affection)`);
    if(currentView==="waifu") renderMinigames(w);
    checkUnlocks();
  };
  centerFx(grade==="S");
}

/* Tea Ceremony — timing */
function teaGame(stage, w){
  stage.innerHTML = `
    <p class="hint">Pour when the light crosses the golden zone. Eight pours. Grace over speed.</p>
    <div class="tea-bar" id="tea-bar"><div class="tea-zone" id="tea-zone"></div><div class="tea-marker" id="tea-marker"></div></div>
    <div class="tea-feedback" id="tea-fb">Ready…</div>
    <div class="tea-cups" id="tea-cups"></div>
    <button class="btn btn-gold btn-big" id="tea-pour">Pour 🍵</button>`;
  const marker = $("#tea-marker"), zone = $("#tea-zone"), fb = $("#tea-fb"), cups = $("#tea-cups");
  let t = 0, raf = null, pours = 0, total = 0, zc = 50, zw = 20, speed = rand(1.15,1.45), dir = 1;
  const newZone = () => {
    zw = Math.max(11, 20 - pours);
    zc = rand(zw/2 + 6, 94 - zw/2);
    zone.style.left = (zc - zw/2) + "%";
    zone.style.width = zw + "%";
    speed = rand(1.15, 1.55 + pours*.06);
  };
  newZone();
  let pos = 0;
  const step = () => {
    t += .016 * speed;
    pos = (Math.sin(t*2.2)+1)/2 * 100;
    marker.style.left = `calc(${pos}% - 2px)`;
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  mgCleanup = () => cancelAnimationFrame(raf);

  $("#tea-pour").onclick = () => {
    const dist = Math.abs(pos - zc);
    let s, msg, cup;
    if(dist <= zw/2){
      s = Math.round(100 - (dist/(zw/2))*35);
      msg = s>=90 ? "Perfect pour ✨" : "Graceful…"; cup = s>=90 ? "🍵✨" : "🍵";
    } else {
      const over = dist - zw/2;
      s = Math.max(0, Math.round(48 - over*2.2));
      msg = s>=25 ? "A ripple…" : "Spilled!"; cup = s>=25 ? "🫖" : "💧";
    }
    total += s; pours++;
    fb.textContent = msg;
    cups.textContent += cup + " ";
    if(pours >= 8){
      cancelAnimationFrame(raf);
      const score = Math.round(total/8);
      finishMinigame(stage, w, "tea", score, {
        S: `${w.name} sets down her cup with both hands. "That… was ceremony. Real ceremony."`,
        A: `"Elegant," ${w.name} murmurs, warming her hands on the cup. "We're doing this again."`,
        B: `${w.name} laughs softly at the puddle. "The table needed a drink too, clearly."`,
        C: `${w.name} hands you a towel, eyes sparkling. "The tea fought bravely. Rematch."`,
      });
    } else newZone();
  };
}

/* Cozy Puzzle Date — memory pairs */
function pairsGame(stage, w){
  const icons = ["🍵","🌸","💌","🍡","☂️","🎼"];
  const deck = [...icons, ...icons].sort(()=>Math.random()-.5);
  stage.innerHTML = `<p class="hint">Match the keepsakes. Fewer tries, warmer evening.</p>
    <div class="pairs-grid" id="pairs"></div><p class="hint" id="pairs-count">Tries: 0</p>`;
  const grid = $("#pairs");
  let open = [], tries = 0, matched = 0, lock = false;
  deck.forEach((icon) => {
    const c = document.createElement("div");
    c.className = "pcard";
    c.innerHTML = `<span class="back">✦</span>`;
    c.dataset.icon = icon;
    c.onclick = () => {
      if(lock || c.classList.contains("flip") || c.classList.contains("done")) return;
      c.classList.add("flip"); c.textContent = icon;
      open.push(c);
      if(open.length === 2){
        tries++; $("#pairs-count").textContent = "Tries: " + tries;
        lock = true;
        const [a,b] = open;
        if(a.dataset.icon === b.dataset.icon){
          setTimeout(()=>{
            a.classList.add("done"); b.classList.add("done");
            open = []; lock = false; matched++;
            heartsAt(innerWidth/2, innerHeight/2, 3);
            if(matched === 6){
              const score = Math.max(30, 100 - Math.max(0, tries-6)*7);
              finishMinigame(stage, w, "pairs", score, {
                S: `"You remembered every one," ${w.name} says quietly. "You're rather good at keeping track of small precious things."`,
                A: `${w.name} stacks the cards neatly. "A thoughtful evening. My favorite kind."`,
                B: `"The candle nearly won," ${w.name} teases, "but we got there."`,
                C: `${w.name} shuffles the deck, smiling. "Best of three. I'll allow hints this time."`,
              });
            }
          }, 350);
        } else {
          setTimeout(()=>{
            a.classList.remove("flip"); b.classList.remove("flip");
            a.innerHTML = `<span class="back">✦</span>`; b.innerHTML = `<span class="back">✦</span>`;
            open = []; lock = false;
          }, 650);
        }
      }
    };
    grid.appendChild(c);
  });
  mgCleanup = null;
}

/* Starlit Stroll — tiny choice adventure */
function strollGame(stage, w){
  const steps = [
    {
      text: `The night opens like a door. ${w.name} looks to you — where does the stroll begin?`,
      opts: [
        { label:"The hill above the town lights", pts: 30, out:"The town glitters below like spilled treasure. She names constellations — half of them invented, all of them wonderful." },
        { label:"The sleepy riverside path",       pts: 26, out:"Lanterns float downstream. She makes you both promise to follow one 'to wherever it's going'. It goes about forty meters. Perfect trip." },
      ],
    },
    {
      text: "A tiny unmanned tea stand glows ahead — honor box, two cups, a kettle still warm.",
      opts: [
        { label:"Leave coins and pour two cups", pts: 34, out:"Whoever keeps this stand, she decides, must be blessed on the spot. She performs the blessing. It's mostly humming. It absolutely works." },
        { label:"Leave a thank-you note instead", pts: 28, out:"She adds a doodle to your note. Weeks later, the stand has the doodle painted on its sign. Neither of you can prove anything." },
      ],
    },
    {
      text: "The path forks at an old torii gate. The stars feel very close.",
      opts: [
        { label:"Make a wish together", pts: 32, out:"You both wish in silence. 'Same one?' she asks. You check. Same one." },
        { label:"Just stand in the quiet", pts: 30, out:"No words. Her shoulder finds yours. The night approves in fireflies." },
      ],
    },
  ];
  let i = 0, total = 0;
  const render = () => {
    const s = steps[i];
    stage.innerHTML = `<p class="stroll-text" id="stroll-t"></p><div class="stroll-choices" id="stroll-c"></div>`;
    $("#stroll-t").textContent = s.text;
    const box = $("#stroll-c");
    s.opts.forEach(o => {
      const b = document.createElement("button");
      b.className = "btn"; b.textContent = o.label;
      b.onclick = () => {
        total += o.pts + Math.round(rand(0,4));
        let out = o.out;
        if(i === steps.length-1 && chance(.25)){
          total += 12;
          out += "\n\n🌠 A falling star crosses the whole sky — she gasps and grabs your sleeve. Neither of you will ever agree on who saw it first.";
        }
        stage.innerHTML = `<p class="stroll-text"></p><button class="btn btn-rose" id="stroll-next">${i===steps.length-1?"Head home ✦":"Walk on →"}</button>`;
        stage.querySelector(".stroll-text").textContent = out;
        $("#stroll-next").onclick = () => {
          i++;
          if(i < steps.length) render();
          else finishMinigame(stage, w, "stroll", total, {
            S: `"Best route in the whole sky," ${w.name} declares, cheeks pink from the night air. "We're keeping it."`,
            A: `${w.name} walks the last stretch slowly on purpose. "Good stroll. Excellent company. Noted for the record."`,
            B: `"My feet are tired and my heart isn't," ${w.name} decides. "Net profit."`,
            C: `You got a little lost. ${w.name} claims she knew the way the whole time. She did not. 10/10.`,
          });
        };
      };
      box.appendChild(b);
    });
  };
  render();
  mgCleanup = null;
}

/* ---------------- style tab ---------------- */
function renderStyle(w){
  const ws = state.w[w.id];
  // outfits
  const list = $("#outfit-list");
  list.innerHTML = "";
  (w.outfits||[]).forEach(o => {
    const lv = bondLevel(ws.aff).lv;
    const locked = lv < (o.lv||1);
    const el = document.createElement("div");
    el.className = "outfit" + (ws.outfit===o.id?" worn":"") + (locked?" lockedfit":"");
    el.innerHTML = `<span></span><span class="fit-tag">${locked ? "Unlocks at Bond "+o.lv : (ws.outfit===o.id?"wearing":"wear")}</span>`;
    el.querySelector("span").textContent = o.name;
    if(!locked) el.onclick = () => {
      ws.outfit = o.id; save();
      renderRoom();
      toast(`${w.name} changed into <b>${o.name}</b> ✨`);
    };
    list.appendChild(el);
  });
  // petname
  const sel = $("#sel-petname");
  sel.innerHTML = "";
  [["name", `“${state.player.name}” (your name)`], ["dear","“dear”"], ["darling","“darling”"], ["sunshine","“sunshine”"], ["starlight","“starlight”"], ["senpai","“senpai”"]]
    .forEach(([v,l]) => {
      const o = document.createElement("option"); o.value=v; o.textContent=l; sel.appendChild(o);
    });
  sel.value = ws.petname;
  sel.onchange = () => { ws.petname = sel.value; save(); toast(`${w.name} will call you ${sel.value==="name"?state.player.name:"“"+sel.value+"”"} 💗`); };
  // style + pacing + sliders
  $("#sel-bondstyle").value = ws.style;
  $("#sel-bondstyle").onchange = e => { ws.style = e.target.value; save(); };
  $("#sel-pacing").value = ws.pacing;
  $("#sel-pacing").onchange = e => { ws.pacing = e.target.value; save(); };
  $("#sl-tease").value = ws.tease;
  $("#sl-tease").oninput = e => { ws.tease = +e.target.value; save(); };
  $("#sl-energy").value = ws.energy;
  $("#sl-energy").oninput = e => { ws.energy = +e.target.value; save(); };
}

/* ---------------- onboarding & boot ---------------- */
function finishOnboarding(){
  const name = ($("#player-name").value || "").trim();
  state.player.name = name || "Friend";
  state.flags.onboarded = true;
  save();
  $("#onboarding").classList.remove("show");
  $("#onboarding").classList.add("hidden");
  $("#topbar").classList.remove("hidden");
  $("#app").classList.remove("hidden");
  const ov = $("#onboard-video"); if(ov) ov.pause();
  showView("hub");
  dailyCheck();
}

function boot(){
  state = load();
  watchVideo($("#onboard-video"), "trailer");
  watchVideo($("#summon-idle-video"), "summon");
  watchVideo($("#reveal-video"), "summon");

  // nav
  $$(".nav-btn").forEach(b => b.addEventListener("click", () => showView(b.dataset.view)));
  $("#btn-home-brand").addEventListener("click", () => showView("hub"));
  $("#btn-home-brand").addEventListener("dblclick", () => {
    if(confirm("Restart the whole story? This clears your save.")){
      localStorage.removeItem(CFG.SAVE_KEY);
      location.reload();
    }
  });
  $("#btn-back-hub").addEventListener("click", () => showView("hub"));
  $$("#room-tabs .tab").forEach(t => t.addEventListener("click", () => switchTab(t.dataset.tab)));
  $("#btn-talk").addEventListener("click", doTalk);
  $("#btn-comfort").addEventListener("click", doComfort);
  $("#moment-badge").addEventListener("click", doMoment);
  $("#btn-summon").addEventListener("click", doSummon);
  $("#btn-scene-next").addEventListener("click", closeScene);
  $("#btn-mg-quit").addEventListener("click", closeMinigame);
  $$("button[data-view]").forEach(b => { if(!b.classList.contains("nav-btn")) b.addEventListener("click", () => showView(b.dataset.view)); });
  $("#btn-begin").addEventListener("click", finishOnboarding);
  $("#player-name").addEventListener("keydown", e => { if(e.key==="Enter") finishOnboarding(); });

  if(state.flags.onboarded){
    $("#onboarding").classList.remove("show");
    $("#onboarding").classList.add("hidden");
    $("#topbar").classList.remove("hidden");
    $("#app").classList.remove("hidden");
    showView("hub");
    dailyCheck();
  }
  renderHeader();
}

document.addEventListener("DOMContentLoaded", boot);
