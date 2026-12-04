"use strict";
// ============ STATE ============
const KEY = "climbTrainer.v2", OLD_KEY = "climbTrainer.v1";
const DEFAULTS = () => ({
  sessions: [], hangs: [],
  settings: { reflection: true, sound: true, gentle: false },
  timer: { grip: "Half Crimp", edge: 20, weight: 0, prep: 10, hang: 7, rest: 3, reps: 6, sets: 3, setRest: 180 }
});
const fill = d => { const b = DEFAULTS(); return { ...b, ...d, settings: { ...b.settings, ...d?.settings }, timer: { ...b.timer, ...d?.timer } }; };
const newProfile = (info, data) => ({ id: uid(), name: "Climber", colour: "blue", boulder: "", sport: "", goal: "", photo: "", ...info, data: fill(data) });
let ROOT, S;
function load() {
  try {
    const r = JSON.parse(localStorage.getItem(KEY));
    if (r?.profiles?.length) { r.profiles.forEach(p => p.data = fill(p.data)); return r; }
    // First launch after the update: keep everything logged in the earlier version
    const old = JSON.parse(localStorage.getItem(OLD_KEY));
    if (old) { const p = newProfile({ name: "Me" }, old); return { active: p.id, profiles: [p] }; }
  } catch (e) {}
  return { active: null, profiles: [] };
}
const me = () => ROOT.profiles.find(p => p.id === ROOT.active) || ROOT.profiles[0];
function use() { S = me()?.data || fill(); }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(ROOT)); }
  catch (e) { alert("Could not save. Check storage space and that you are not in Private Browsing."); }
}

// ============ HELPERS ============
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ymd = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parseDay = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseDay(s); d.setDate(d.getDate() + n); return ymd(d); };
const nice = s => parseDay(s).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
const clock = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const clone = o => JSON.parse(JSON.stringify(o));
const ALL_EX = Object.entries(EXERCISES).flatMap(([group, list]) => list.map(e => ({ ...e, group })));
const exById = id => ALL_EX.find(e => e.id === id);
// Exercises in data.js whose "duration" number is a rep count rather than seconds
const REP_IDS = new Set(("push-ups bodyweight-squats glute-bridges pull-ups weighted-pull-ups scapular-pull-ups chin-ups inverted-rows " +
  "push-ups-strength diamond-pushups dips explosive-pullups campus-board-ladders box-jumps burpees hanging-leg-raises single-leg-squats wrist-curls").split(" "));
const EMIL = [["emil-half-crimp", 3, "Half Crimp"], ["emil-drag", 3, "Three Finger Drag"], ["emil-mr-open", 1, "Middle-Ring Open"], ["emil-im-open", 1, "Index-Middle Open"], ["emil-mr-crimp", 1, "Middle-Ring Crimp"], ["emil-im-crimp", 1, "Index-Middle Crimp"]];
const GRIPS = ["Open Hand", "Half Crimp", "Full Crimp", "Three Finger Drag", "Repeaters", "Max Hang", "Pinch", "Sloper", "Jug"];
const GRIP_FOR = { "open-hand-hang": "Open Hand", "half-crimp-hang": "Half Crimp", "full-crimp-hang": "Full Crimp", "three-finger-drag": "Three Finger Drag", "repeaters": "Repeaters", "max-hangs": "Max Hang", "edge-ladders": "Half Crimp" };

function makeItem(part, name, sets, target, unit, rest, extra = {}) {
  return { uid: uid(), part, name, sets, target, unit, rest, note: "", log: Array.from({ length: sets }, () => ({ v: target, done: false })), ...extra };
}
function emilItems() {
  const gentle = S.settings.gentle;
  return EMIL.filter(([id]) => !(gentle && id.endsWith("-crimp") && id !== "emil-half-crimp")).map(([id, sets]) => {
    const n = gentle && id.endsWith("-open") ? 2 : sets;
    return { ...itemFromEx(id, "Emil No-Hangs"), sets: n, log: Array.from({ length: n }, () => ({ v: 10, done: false })) };
  });
}
function itemFromEx(id, part) {
  const e = exById(id);
  const emil = EMIL.find(x => x[0] === id);
  if (emil) return makeItem(part || e.group, e.name, emil[1], 10, "sec", 50, { exId: id, how: "Feet on the floor, light pull" });
  const sets = e.group === "Warm Up" || e.group === "Mobility" || e.group === "Endurance" ? 1 : 3;
  return makeItem(part || e.group, e.name, sets, e.duration, REP_IDS.has(id) ? "reps" : "sec", e.recoveryTime, { exId: id, how: `${e.exerciseFocus} · ${e.intensity} · ${e.equipment}` });
}
const TEMPLATE_PICKS = {
  "General Warm Up": { "Warm Up": ALL_EX.filter(e => e.group === "Warm Up").map(e => e.id) },
  "Climbing Strength": { "Warm Up": ["jumping-jacks", "arm-circles", "scapular-pushups", "band-pull-aparts"], "Strength/Power": ["pull-ups", "dips", "hanging-leg-raises", "plank"] },
  "Climbing Mobility": { "Mobility": ["shoulder-dislocates", "thoracic-rotations", "wrist-flexor-stretch", "wrist-extensor-stretch", "worlds-greatest-stretch", "pigeon-stretch"] },
  "Aerobic Climbing Endurance": { "Endurance": ["ARC-training"] },
  "4x4 Boulder Session": { "Warm Up": ["jumping-jacks", "arm-circles", "wrist-circles", "scapular-pushups"], "Endurance": ["four-by-four"] },
  "Finger Strength Session": { "Warm Up": ["arm-circles", "wrist-circles", "scapular-pushups", "dead-hang"], "Finger Training": ["open-hand-hang", "half-crimp-hang", "three-finger-drag"] }
};
function draftFromTemplate(name) {
  const t = SESSIONS.find(s => s.name === name);
  const items = [];
  if (name === "Emil No-Hangs") items.push(...emilItems());
  else if (t) for (const part of t.exercises) {
    const ids = TEMPLATE_PICKS[name]?.[part] || (EXERCISES[part] || []).slice(0, 4).map(e => e.id);
    ids.filter(exById).forEach(id => items.push(itemFromEx(id, part)));
  }
  if (name === "4x4 Boulder Session") items.filter(i => i.exId === "four-by-four").forEach(i => { i.how = "4 problems back to back, 4 rounds. Tick one set per round."; i.sets = 4; i.target = 240; i.rest = 240; i.log = Array.from({ length: 4 }, () => ({ v: 240, done: false })); });
  return { id: uid(), name: t ? t.name : "Custom session", date: view.day || ymd(), time: "", timed: name === "Emil No-Hangs", minutes: t ? t.mins : 45, method: t ? t.steps : "", items, repeat: 1, status: "planned", partNotes: {}, note: "" };
}

// ============ NAVIGATION ============
let view = { tab: "home", day: ymd(), draft: null, openId: null, finishing: false, rehab: null, metric: "sessions", range: 8, addPart: "Warm Up" };
function go(patch) { Object.assign(view, patch); render(); window.scrollTo(0, 0); }
const sessionById = id => S.sessions.find(s => s.id === id);
const progress = s => { const all = s.items.flatMap(i => i.log); return all.length ? Math.round(100 * all.filter(x => x.done).length / all.length) : 0; };
const parts = s => [...new Set(s.items.map(i => i.part))];

function render() {
  const screens = { home: homeView, plan: planView, timer: timerView, progress: progressView, rehab: rehabView, settings: settingsView, climbers: climbersView, library: libraryView };
  let html;
  document.body.classList.toggle("nonav", !me());
  if (!me() || view.person) html = personView();
  else if (view.draft) html = editorView();
  else if (view.openId && sessionById(view.openId)) html = view.finishing ? finishView() : sessionView();
  else html = screens[view.tab]();
  $("#main").innerHTML = html;
  document.querySelectorAll("nav button").forEach(b => b.setAttribute("aria-current", b.dataset.tab === view.tab ? "page" : "false"));
}

const avatar = (p, cls = "") => `<span class="avatar ${cls} c-${esc(p.colour)}">${p.photo ? `<img src="${esc(p.photo)}" alt="">` : esc((p.name || "?").trim()[0] || "?")}</span>`;
const hero = (title, sub = "", extra = "") => `<div class="hero"><div class="herotop"><button class="who" data-act="tab" data-tab="climbers">${avatar(me())}<span>${esc(me().name)}</span></button><button data-act="tab" data-tab="settings">Settings</button></div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}${extra}</div>`;
const thumb = i => art(i.exId, i.name);
const sessionCard = s => `<button class="card row session ${s.rehabId ? "rehab" : ""}" data-act="open" data-id="${s.id}">
  ${s.items.length ? thumb(s.items.find(i => i.part !== "Warm Up") || s.items[0]) : ""}<span class="grow"><b>${esc(s.name)}</b><small>${nice(s.date)}${s.time ? " · " + esc(s.time) : ""} · ${s.timed ? "Timed" : "Untimed"} · ${s.items.length} exercises</small></span>
  <span class="pill ${s.status}">${s.status === "done" ? "Done" : s.status === "active" ? progress(s) + "%" : "Planned"}</span></button>`;

// ============ HOME ============
function homeView() {
  const today = ymd(), monday = weekStart(today);
  const by = (a, b) => (a.date + a.time).localeCompare(b.date + b.time);
  const active = S.sessions.filter(s => s.status === "active");
  const due = S.sessions.filter(s => s.status === "planned" && s.date <= today).sort(by);
  const next = S.sessions.filter(s => s.status === "planned" && s.date > today).sort(by).slice(0, 3);
  const done = S.sessions.filter(s => s.status === "done" && s.date >= monday).length;
  const hangs = S.hangs.filter(h => h.date >= monday).reduce((n, h) => n + h.done, 0);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  return `${hero(parseDay(today).toLocaleDateString("en-AU", { weekday: "long" }), `${done} ${done === 1 ? "session" : "sessions"} and ${hangs} ${hangs === 1 ? "hang" : "hangs"} this week`, route(days, today))}
  <div class="quick"><button class="red" data-act="emil"><b>Emil no-hangs</b><small>${S.settings.gentle ? "Gentle version" : "Full routine"}, about 10 min</small></button><button class="black" data-act="tab" data-tab="library"><b>Exercises</b><small>Browse with drawings</small></button></div>
  ${active.length ? "<h2>In progress</h2>" + active.map(sessionCard).join("") : ""}
  <h2>Due</h2>${due.map(sessionCard).join("") || '<p class="empty">Nothing due today.</p>'}
  ${next.length ? "<h2>Coming up</h2>" + next.map(sessionCard).join("") : ""}
  <button class="primary" data-act="new">Schedule a session</button>`;
}
// The week drawn as a route: each hold is a day, red once you've trained
function route(days, today) {
  const pts = [[24, 92], [74, 66], [118, 84], [170, 48], [214, 62], [264, 26], [316, 36]];
  return `<svg class="route" viewBox="0 0 340 118" role="group" aria-label="This week">
  <path d="M${pts.map(p => p.join(" ")).join(" L")}"/>
  ${days.map((d, i) => { const [x, y] = pts[i], did = S.sessions.some(s => s.date === d && s.status === "done") || S.hangs.some(h => h.date === d), planned = S.sessions.some(s => s.date === d && s.status !== "done");
    return `<g data-act="goDay" data-day="${d}" class="hold ${did ? "did" : planned ? "planned" : ""} ${d === today ? "today" : ""}" role="button" aria-label="${nice(d)}${did ? ", trained" : planned ? ", planned" : ""}"><circle cx="${x}" cy="${y}" r="21" class="hit"/>${d === today ? `<circle cx="${x}" cy="${y}" r="19" class="ring"/>` : ""}<circle cx="${x}" cy="${y}" r="13" class="knob"/><text x="${x}" y="${y + 5}">${parseDay(d).toLocaleDateString("en-AU", { weekday: "narrow" })}</text></g>`; }).join("")}</svg>`;
}

// ============ CLIMBERS ============
function climbersView() {
  return `${hero("Climbers", "Each climber has their own schedule, logs and graphs.")}
  ${ROOT.profiles.map(p => { const n = p.data.sessions.filter(s => s.status === "done").length; return `<div class="card climber ${p.id === me().id ? "current" : ""}"><button class="row" data-act="switch" data-id="${p.id}">${avatar(p, "big")}<span class="grow"><b>${esc(p.name)}</b><small>${[p.boulder && "Boulder " + esc(p.boulder), p.sport && "Sport " + esc(p.sport)].filter(Boolean).join(", ") || "No grades yet"}</small><small>${n} ${n === 1 ? "session" : "sessions"} logged${p.id === me().id ? ", training now" : ""}</small></span></button>${p.goal ? `<p>${esc(p.goal)}</p>` : ""}<button data-act="editPerson" data-id="${p.id}">Edit profile</button></div>`; }).join("")}
  <button class="primary" data-act="addPerson">Add a climber</button>`;
}
function personView() {
  const p = view.person || (view.person = { name: "", colour: "blue", boulder: "", sport: "", goal: "", photo: "" });
  const exists = !!p.id, first = !me();
  const f = (k, l, ph) => `<label>${l}<input data-p="${k}" value="${esc(p[k])}" placeholder="${ph}" maxlength="40"></label>`;
  return `<div class="hero"><div class="herotop">${first ? "<span></span>" : '<button data-act="cancelPerson">Cancel</button>'}</div><h1>${first ? "Who's climbing?" : exists ? "Edit profile" : "New climber"}</h1></div>
  <div class="photo">${avatar(p, "huge")}<label class="filebtn">Choose a photo<input type="file" id="photo" accept="image/*"></label></div>
  ${f("name", "Name", "Your name")}<div class="grid2">${f("boulder", "Boulder grade", "e.g. V4")}${f("sport", "Sport grade", "e.g. 20")}</div>${f("goal", "Current goal", "e.g. Hold slopers better")}
  <label>Colour</label><div class="seg">${["blue", "red", "black"].map(c => `<button class="swatch c-${c} ${p.colour === c ? "picked" : ""}" data-act="colour" data-c="${c}" aria-pressed="${p.colour === c}">${c[0].toUpperCase() + c.slice(1)}</button>`).join("")}</div>
  <button class="primary" data-act="savePerson">${exists ? "Save profile" : "Add climber"}</button>
  ${exists && ROOT.profiles.length > 1 ? '<button class="danger" data-act="removePerson">Delete this climber</button>' : ""}`;
}
function setPhoto(file) {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => { const c = document.createElement("canvas"), side = Math.min(img.width, img.height); c.width = c.height = 192; c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 192, 192); URL.revokeObjectURL(url); view.person.photo = c.toDataURL("image/jpeg", 0.8); render(); };
  img.onerror = () => { URL.revokeObjectURL(url); alert("That image could not be opened."); };
  img.src = url;
}
const fresh = tab => ({ tab, day: ymd(), draft: null, openId: null, finishing: false, rehab: null, link: null, person: null });

// ============ EXERCISE LIBRARY ============
function libraryView() {
  return `${hero("Exercises", `${ALL_EX.length} movements`)}
  ${Object.entries(EXERCISES).map(([g, l]) => `<h2>${esc(g)}</h2><div class="library">${l.map(e => `<figure>${art(e.id, e.name)}<figcaption><b>${esc(e.name)}</b><small>${esc(e.exerciseFocus)}<br>${esc(e.equipment === "None" ? "No equipment" : e.equipment)}</small></figcaption></figure>`).join("")}</div>`).join("")}`;
}

// ============ PLAN / SCHEDULE ============
function planView() {
  const start = weekStart(view.day);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const list = S.sessions.filter(s => s.date === view.day);
  const history = S.sessions.filter(s => s.status === "done").sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);
  return `${hero("Schedule", "Plan the week, then tick it off.")}
  <div class="weeknav"><button data-act="day" data-day="${addDays(view.day, -7)}" aria-label="Previous week">‹</button><input type="date" id="jump" value="${view.day}"><button data-act="day" data-day="${addDays(view.day, 7)}" aria-label="Next week">›</button></div>
  <div class="week">${days.map(d => `<button data-act="day" data-day="${d}" class="${d === view.day ? "sel" : ""}"><small>${parseDay(d).toLocaleDateString("en-AU", { weekday: "narrow" })}</small>${parseDay(d).getDate()}<i class="${S.sessions.some(s => s.date === d) ? "dot" : ""}"></i></button>`).join("")}</div>
  <h2>${nice(view.day)}</h2>${list.map(sessionCard).join("") || '<p class="empty">No sessions on this day.</p>'}
  <button class="primary" data-act="new">Schedule a session</button><button data-act="tab" data-tab="library">Browse exercises</button>
  ${history.length ? "<h2>History</h2>" + history.map(sessionCard).join("") : ""}`;
}

const field = (label, attrs, value) => `<label>${label}<input ${attrs} value="${esc(value)}"></label>`;
function editorView() {
  const d = view.draft;
  const exists = !!sessionById(d.id);
  return `<header><h1>${exists ? "Edit session" : "New session"}</h1><button class="link" data-act="cancel">Cancel</button></header>
  ${exists ? "" : `<label>Start from<select id="template"><option value="">Custom (empty)</option>${SESSIONS.map(t => `<option ${t.name === d.name ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label>`}
  ${field("Name", 'data-d="name"', d.name)}
  <div class="grid2">${field("Date", 'type="date" data-d="date"', d.date)}${field("Time (optional)", 'type="time" data-d="time"', d.time)}</div>
  <div class="seg"><button data-act="mode" data-timed="" class="${d.timed ? "" : "sel"}">Untimed checklist</button><button data-act="mode" data-timed="1" class="${d.timed ? "sel" : ""}">Timed routine</button></div>
  <div class="grid2">${field("Planned minutes", 'type="number" inputmode="numeric" data-d="minutes"', d.minutes)}${exists ? "" : field("Repeat weekly (total weeks)", 'type="number" inputmode="numeric" min="1" max="52" data-d="repeat"', d.repeat)}</div>
  <label>Method / goals<textarea data-d="method" rows="3">${esc(d.method)}</textarea></label>
  <h2>Exercises</h2>
  ${d.items.map((i, n) => `<div class="card"><div class="row">${thumb(i)}<span class="grow"><b>${esc(i.name)}</b><small>${esc(i.part)}</small></span><span class="nowrap"><button class="icon" data-act="up" data-n="${n}" aria-label="Move up">↑</button><button class="icon" data-act="del" data-n="${n}" aria-label="Remove">✕</button></span></div>
    <div class="grid3">${field("Sets", `type="number" inputmode="numeric" data-i="${n}" data-k="sets"`, i.sets)}
    <label>${i.unit === "reps" ? "Reps" : "Seconds"}<input type="number" inputmode="numeric" data-i="${n}" data-k="target" value="${i.target}"></label>
    ${field("Rest (s)", `type="number" inputmode="numeric" data-i="${n}" data-k="rest"`, i.rest)}</div></div>`).join("") || '<p class="empty">Add exercises below.</p>'}
  <div class="card"><label>Add from library<select id="addEx"><option value="">Choose an exercise…</option>${Object.entries(EXERCISES).map(([g, l]) => `<optgroup label="${esc(g)}">${l.map(e => `<option value="${e.id}">${esc(e.name)}</option>`).join("")}</optgroup>`).join("")}</select></label>
  <label>Or your own<input id="customName" placeholder="e.g. Slab drills"></label>
  <div class="grid2"><label>Part of session<input id="customPart" value="Main"></label><label>Measured in<select id="customUnit"><option value="reps">Reps</option><option value="sec">Seconds</option></select></label></div>
  <button data-act="custom">Add custom exercise</button></div>
  <button data-act="addEmil">Add Emil no-hangs as the warm up</button>
  <button class="primary" data-act="saveDraft">Save session</button>`;
}
function saveDraft() {
  const d = view.draft;
  if (!d.date) return alert("Pick a date.");
  if (!d.items.length) return alert("Add at least one exercise.");
  d.items.forEach(i => {
    i.sets = Math.min(50, Math.max(1, Math.round(+i.sets || 1))); i.target = Math.max(1, +i.target || 1); i.rest = Math.max(0, +i.rest || 0);
    i.log = Array.from({ length: i.sets }, (_, k) => i.log[k]?.done ? i.log[k] : { v: i.target, done: false });
  });
  const weeks = Math.min(52, Math.max(1, Math.round(+d.repeat || 1)));
  delete d.repeat;
  const at = S.sessions.findIndex(s => s.id === d.id);
  if (at >= 0) S.sessions[at] = d;
  else for (let w = 0; w < weeks; w++) {
    const c = clone(d); if (w) { c.id = uid(); c.date = addDays(d.date, 7 * w); c.items.forEach(i => i.uid = uid()); }
    S.sessions.push(c);
  }
  save(); go({ draft: null, day: d.date, openId: at >= 0 ? d.id : null, tab: at >= 0 ? view.tab : "plan" });
}

// ============ SESSION ============
const scale = (key, value, max = 5, min = 1) => `<div class="scale">${Array.from({ length: max - min + 1 }, (_, i) => i + min).map(n => `<button data-act="rate" data-key="${key}" data-v="${n}" class="${value === n ? "sel" : ""}">${n}</button>`).join("")}</div>`;
function sessionView() {
  const s = sessionById(view.openId), pct = progress(s);
  return `<header><button class="link" data-act="close">‹ Back</button><span>
    ${s.status !== "done" ? '<button class="link" data-act="edit">Edit</button>' : ""}<button class="link" data-act="dup">Copy</button><button class="link danger" data-act="remove">Delete</button></span></header>
  <h1>${esc(s.name)}</h1><p class="muted">${nice(s.date)} · ${s.timed ? "Timed routine" : "Untimed"} · ~${esc(s.minutes)} min</p>
  ${s.method ? `<p class="card">${esc(s.method)}</p>` : ""}
  <div class="bar"><i style="width:${pct}%"></i></div><p class="muted">${pct}% of sets ticked off</p>
  ${s.timed && s.status !== "done" ? '<button class="primary" data-act="play">▶ Start guided timer</button>' : ""}
  ${parts(s).map((p, pi) => { const pn = s.partNotes[p] || {}; return `<h2>${esc(p)}</h2>
    ${s.items.filter(i => i.part === p).map(i => `<div class="card exercise"><div class="exhead">${thumb(i)}<span><b>${esc(i.name)}</b><small>${i.sets} × ${i.target} ${i.unit === "reps" ? "reps" : "s"}, rest ${i.rest} s</small>${i.how ? `<small>${esc(i.how)}</small>` : ""}</span></div>
      <div class="sets">${i.log.map((l, k) => `<div class="set ${l.done ? "done" : ""}"><span>Set ${k + 1}</span><input type="number" inputmode="numeric" data-log="${i.uid}" data-n="${k}" value="${l.v}" aria-label="Actual ${i.unit}"><span>${i.unit === "reps" ? "reps" : "s"}</span><button data-act="tick" data-uid="${i.uid}" data-n="${k}" aria-pressed="${l.done}" aria-label="Tick set ${k + 1}">✓</button></div>`).join("")}</div>
      ${!i.exId?.startsWith("emil") && (GRIP_FOR[i.exId] || /hang/i.test(i.name)) ? `<button data-act="hangFor" data-uid="${i.uid}">⏱ Use hangboard timer</button>` : ""}
      <textarea rows="1" placeholder="Note on this exercise" data-note="${i.uid}">${esc(i.note)}</textarea></div>`).join("")}
    <div class="card part"><b>How did “${esc(p)}” go?</b>${scale("part:" + pi, pn.rating)}<textarea rows="2" placeholder="Comments on this part" data-part="${pi}">${esc(pn.note)}</textarea></div>`; }).join("")}
  <h2>Whole session</h2><textarea rows="3" placeholder="Overall comments" data-s="note">${esc(s.note)}</textarea>
  ${s.status === "done" ? doneSummary(s) : '<button class="primary" data-act="finish">Finish session</button>'}`;
}
const REFLECT = [["feel", "Overall feel"], ["energy", "Energy"], ["performance", "Performance"], ["fingers", "Finger and skin comfort"]];
function doneSummary(s) {
  const r = s.reflection;
  return `<div class="card"><b>Logged</b><small>Effort ${s.rpe || "–"}/10 · ${s.duration || "–"} min</small>
  ${s.rehabId ? `<small>Pain before ${s.painBefore ?? "–"}, after ${s.painAfter ?? "–"} (0–10)</small>` : ""}
  ${r ? REFLECT.map(([k, l]) => `<small>${l}: ${r[k] || "–"}/5</small>`).join("") + (r.well ? `<small>Went well: ${esc(r.well)}</small>` : "") + (r.improve ? `<small>Next time: ${esc(r.improve)}</small>` : "") : ""}</div>
  <button data-act="finish">Edit finish details</button>`;
}
function startFinish() {
  const s = sessionById(view.openId);
  const mins = s.duration || (s.startedAt ? Math.min(600, Math.max(1, Math.round((Date.now() - s.startedAt) / 60000))) : s.minutes);
  view.form = { duration: mins, rpe: s.rpe, painBefore: s.painBefore, painAfter: s.painAfter, reflection: { ...(s.reflection || {}) } };
  go({ finishing: true });
}
function finishView() {
  const s = sessionById(view.openId), f = view.form, r = f.reflection;
  return `<header><button class="link" data-act="unfinish">‹ Back</button></header><h1>Finish session</h1>
  ${field("Duration (minutes)", 'type="number" inputmode="numeric" data-f="duration"', f.duration)}
  <div class="card"><b>Intensity: how hard was it? (1–10)</b>${scale("rpe", f.rpe, 10)}</div>
  ${s.rehabId ? `<div class="card"><b>Pain before (0–10)</b>${scale("painBefore", f.painBefore, 10, 0)}<b>Pain after (0–10)</b>${scale("painAfter", f.painAfter, 10, 0)}</div>` : ""}
  ${S.settings.reflection ? `<h2>How was my session?</h2>${REFLECT.map(([k, l]) => `<div class="card"><b>${l}</b>${scale("r:" + k, r[k])}</div>`).join("")}
  <label>What went well?<textarea rows="2" data-r="well">${esc(r.well)}</textarea></label><label>What will I change next time?<textarea rows="2" data-r="improve">${esc(r.improve)}</textarea></label>` : ""}
  <label>Overall comments<textarea rows="3" data-s="note">${esc(s.note)}</textarea></label>
  <button class="primary" data-act="complete">Save to log</button>`;
}
function complete() {
  const s = sessionById(view.openId), f = view.form;
  Object.assign(s, { status: "done", duration: Math.max(0, +f.duration || 0), rpe: f.rpe, painBefore: f.painBefore, painAfter: f.painAfter, doneOn: s.doneOn || ymd() });
  if (Object.values(f.reflection).some(Boolean)) s.reflection = f.reflection;
  s.date = s.doneOn;
  save(); go({ openId: null, finishing: false, tab: "progress" });
}
function touch(s) { if (s.status === "planned") { s.status = "active"; s.startedAt = Date.now(); } }

// ============ SOUND / SCREEN ============
let audio, wake;
function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) {}
}
function beep(freq = 880, len = 0.15) {
  if (!S.settings.sound || !audio) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = freq; g.gain.setValueAtTime(0.4, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + len);
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + len);
}
async function keepAwake(on) {
  try { if (on) wake = await navigator.wakeLock?.request("screen"); else { await wake?.release(); wake = null; } } catch (e) {}
}

// ============ RUNNER (used by hangboard timer and guided sessions) ============
let run = null;
function startRun(phases, opts) {
  unlockAudio(); keepAwake(true);
  run = { phases, i: -1, left: 0, paused: false, last: Date.now(), lastSec: null, ...opts };
  $("#runner").hidden = false;
  nextPhase();
  run.tick = setInterval(tick, 100);
}
function nextPhase() {
  run.i++;
  const p = run.phases[run.i];
  if (!p) return endRun(true);
  run.left = p.secs; run.lastSec = null; run.last = Date.now();
  beep(p.kind === "work" ? 1320 : 660, 0.3);
  drawRun();
}
function tick() {
  if (!run) return;
  const now = Date.now(), p = run.phases[run.i];
  if (!run.paused && p.secs !== null) {
    run.left -= (now - run.last) / 1000;
    const sec = Math.ceil(run.left);
    if (sec !== run.lastSec && sec <= 3 && sec > 0) beep(880);
    run.lastSec = sec;
  }
  run.last = now;
  if (p.secs !== null && run.left <= 0) { p.onDone?.(); nextPhase(); }
  else if (p.secs !== null) $("#runTime").textContent = clock(run.left);
}
function drawRun() {
  const p = run.phases[run.i], n = run.phases[run.i + 1];
  const el = $("#runner");
  el.className = p.kind;
  el.innerHTML = `${p.item || n?.item ? `<div class="runart">${thumb(p.item || n.item)}</div>` : ""}<p>${esc(p.context)}</p><h2>${esc(p.label)}</h2>
  <div id="runTime">${p.secs === null ? esc(p.big) : clock(run.left)}</div>
  <p class="next">${n ? "Next: " + esc(n.label) : "Last one"}</p>
  <div class="controls">${p.secs === null ? '<button class="primary" data-act="setDone">Set done ✓</button>' : `<button class="primary" data-act="pause">${run.paused ? "Resume" : "Pause"}</button>`}
  <button data-act="skip">Skip</button><button data-act="stop">End</button></div>`;
}
function endRun(finished) {
  if (!run) return;
  clearInterval(run.tick); keepAwake(false);
  const r = run; run = null;
  $("#runner").hidden = true;
  if (finished) beep(1760, 0.6);
  r.onEnd(finished);
}
// Pause when the app is backgrounded so unperformed hangs are never logged
document.addEventListener("visibilitychange", () => {
  if (!run) return;
  if (document.hidden) { if (run.phases[run.i].secs !== null) { tick(); if (run) { run.paused = true; drawRun(); } } }
  else keepAwake(true);
});

// ============ HANGBOARD TIMER ============
function timerView() {
  const t = S.timer;
  const f = (k, l) => field(l, `type="number" inputmode="decimal" data-t="${k}"`, t[k]);
  const linked = view.link && sessionById(view.link.sid)?.items.find(i => i.uid === view.link.uid);
  return `${hero("Hangboard", "Finished hangs go straight to your log.")}
  <div class="emil"><div class="pair">${art("emil-half-crimp", "Half crimp")}${art("emil-drag", "Three finger drag")}</div><h2>Emil Abrahamsson no-hangs</h2><p>Feet stay on the floor. 10 s light pull, 50 s rest. Pull at about 40–50% effort, never to pain.</p>
  <label class="check"><input type="checkbox" data-set="gentle" ${S.settings.gentle ? "checked" : ""}><span>Gentle version: open pockets only, no two-finger crimps</span></label>
  <button class="primary" data-act="emil">Start no-hangs</button></div><h2>Custom timer</h2>
  ${linked ? `<p class="card">Linked to <b>${esc(linked.name)}</b>. Each finished set gets ticked in your session. <button class="link" data-act="unlink">Unlink</button></p>` : ""}
  <div class="chips"><button data-act="preset" data-p="rep">Repeaters 7/3</button><button data-act="preset" data-p="max">Max hangs 10s</button><button data-act="preset" data-p="rehab">Gentle rehab</button></div>
  <label>Grip<select data-t="grip">${GRIPS.map(g => `<option ${g === t.grip ? "selected" : ""}>${g}</option>`).join("")}</select></label>
  <div class="grid2">${f("edge", "Edge (mm)")}${f("weight", "Added kg (− for assist)")}${f("hang", "Hang (s)")}${f("rest", "Rest between reps (s)")}${f("reps", "Reps per set")}${f("sets", "Sets")}${f("setRest", "Rest between sets (s)")}${f("prep", "Get ready (s)")}</div>
  <button class="primary" data-act="hangStart">▶ Start</button>
  <h2>Hang log</h2>${S.hangs.slice().reverse().slice(0, 20).map(h => `<div class="card"><div class="row"><span><b>${esc(h.grip)}</b><small>${h.noHang ? "No-hang, feet on floor" : `${h.edge} mm edge, ${h.weight >= 0 ? "+" : ""}${h.weight} kg`}</small><small>${nice(h.date)}: ${h.done} of ${h.planned} hangs, ${h.hang} s each</small></span><button class="icon" data-act="delHang" data-id="${h.id}" aria-label="Delete">✕</button></div><textarea rows="1" placeholder="Note" data-hang="${h.id}">${esc(h.note)}</textarea></div>`).join("") || '<p class="empty">Finished hangs are logged here automatically.</p>'}`;
}
function startHang() {
  const t = clone(S.timer);
  const whole = (v, min, max) => Math.min(max, Math.max(min, Math.round(+v || 0)));
  const hang = whole(t.hang, 1, 600), reps = whole(t.reps, 1, 50), sets = whole(t.sets, 1, 30), rest = whole(t.rest, 0, 900), setRest = whole(t.setRest, 0, 900), prep = whole(t.prep, 0, 120);
  const phases = [], link = view.link; let done = 0;
  if (prep) phases.push({ kind: "rest", label: "Get ready", context: t.grip, secs: prep });
  for (let s = 1; s <= sets; s++) for (let r = 1; r <= reps; r++) {
    const context = `${t.grip} · set ${s}/${sets} · rep ${r}/${reps}`;
    phases.push({ kind: "work", label: "HANG", context, secs: hang, onDone: () => {
      done++;
      if (r === reps && link) { const ses = sessionById(link.sid), it = ses?.items.find(i => i.uid === link.uid), l = it?.log.find(x => !x.done); if (l) { l.done = true; if (it.unit === "sec") l.v = hang; touch(ses); save(); } }
    } });
    if (r < reps) { if (rest) phases.push({ kind: "rest", label: "Rest", context, secs: rest }); }
    else if (s < sets && setRest) phases.push({ kind: "rest", label: "Set rest", context, secs: setRest });
  }
  startRun(phases, { onEnd: () => {
    if (done) S.hangs.push({ id: uid(), date: ymd(), grip: t.grip, edge: +t.edge || 0, weight: +t.weight || 0, hang, planned: reps * sets, done, tut: done * hang, sessionId: link?.sid, note: "" });
    save();
    if (link) go({ openId: link.sid, link: null }); else render();
  } });
}

// ============ GUIDED TIMED SESSION ============
function playSession() {
  const s = sessionById(view.openId), phases = [];
  const todo = s.items.flatMap(i => i.log.map((l, k) => ({ i, l, k })).filter(x => !x.l.done));
  if (!todo.length) return alert("All sets are already ticked off.");
  touch(s); save();
  const logged = {};
  todo.forEach(({ i, l, k }, n) => {
    const context = `${i.part}, set ${k + 1} of ${i.sets}`;
    const emil = EMIL.find(x => x[0] === i.exId);
    const onDone = () => {
      l.done = true;
      if (emil) {
        let h = logged[i.uid];
        if (!h) { h = logged[i.uid] = { id: uid(), date: ymd(), grip: emil[2], edge: 0, weight: 0, noHang: true, hang: +l.v || 10, planned: todo.filter(x => x.i === i).length, done: 0, tut: 0, sessionId: s.id, note: "" }; S.hangs.push(h); }
        h.done++; h.tut += +l.v || 10;
      }
      save();
    };
    if (i.unit === "sec") { phases.push({ kind: "rest", label: "Get ready", context: i.name, secs: 5, item: i }); phases.push({ kind: "work", label: i.name, context, secs: +l.v || i.target, onDone, item: i }); }
    else phases.push({ kind: "work", label: i.name, context, secs: null, big: `${l.v} reps`, onDone, item: i });
    const next = todo[n + 1];
    // The 5 s "get ready" counts as part of the rest, so timed work keeps its exact rest
    const gap = i.rest - (next?.i.unit === "sec" && i.rest >= 5 ? 5 : 0);
    if (next && gap > 0) phases.push({ kind: "rest", label: "Rest", context: "Up next: " + next.i.name, secs: gap, item: next.i });
  });
  startRun(phases, { onEnd: finished => { if (finished) startFinish(); else render(); } });
}

// ============ PROGRESS ============
function weekStart(day) { const d = parseDay(day); return addDays(day, -((d.getDay() + 6) % 7)); }
const avg = a => a.length ? Math.round(10 * a.reduce((x, y) => x + y, 0) / a.length) / 10 : null;
const sum = a => a.reduce((x, y) => x + y, 0);
const isNum = v => typeof v === "number";
function chart(title, weeks, values, max) {
  const top = max || Math.max(1, ...values.map(v => v || 0)) * 1.15;
  const W = 340, H = 150, L = 4, B = 20, step = (W - L * 2) / weeks.length, bw = Math.min(26, step - 2);
  const label = w => parseDay(w).toLocaleDateString("en-AU", { day: "numeric", month: "short" });
  const bars = values.map((v, i) => {
    const x = L + i * step + (step - bw) / 2, h = v ? Math.max(3, (H - B - 18) * Math.abs(v) / top) : 0, y = H - B - h, r = Math.min(4, h);
    return `${h ? `<path class="mark" d="M${x} ${H - B}V${y + r}q0 -${r} ${r} -${r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${H - B}z"/>` : ""}
    ${v !== null && i === values.length - 1 ? `<text x="${x + bw / 2}" y="${y - 4}" text-anchor="middle">${v}</text>` : ""}
    <rect class="hit" x="${L + i * step}" y="0" width="${step}" height="${H}" data-tip="Week of ${label(weeks[i])}: ${v === null ? "no data" : v}"><title>${label(weeks[i])}: ${v === null ? "no data" : v}</title></rect>`;
  }).join("");
  return `<figure class="card"><figcaption>${title}</figcaption><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${title} by week"><line x1="0" x2="${W}" y1="${H - B}" y2="${H - B}"/>${bars}<text x="${L}" y="${H - 5}">${label(weeks[0])}</text><text x="${W - L}" y="${H - 5}" text-anchor="end">${label(weeks.at(-1))}</text></svg>
  <p class="tip" aria-live="polite">Tap a bar for its value</p>
  <details><summary>Table</summary><table>${weeks.map((w, i) => `<tr><td>${label(w)}</td><td>${values[i] ?? "–"}</td></tr>`).join("")}</table></details></figure>`;
}
const METRICS = { sessions: "Sessions", intensity: "Intensity", reflection: "Reflection", hangs: "Hangboard", rehab: "Rehab" };
function progressView() {
  const now = weekStart(ymd());
  const weeks = Array.from({ length: view.range }, (_, i) => addDays(now, -7 * (view.range - 1 - i)));
  const done = S.sessions.filter(s => s.status === "done");
  const per = (list, fn) => weeks.map(w => fn(list.filter(x => weekStart(x.date) === w)));
  const mean = pick => l => avg(l.map(pick).filter(isNum));
  let c = "";
  if (view.metric === "sessions") c = chart("Sessions completed", weeks, per(done, l => l.length)) + chart("Training minutes", weeks, per(done, l => sum(l.map(s => s.duration || 0)))) +
    chart("Sets ticked off", weeks, per(done, l => sum(l.map(s => s.items.flatMap(i => i.log).filter(x => x.done).length))));
  if (view.metric === "intensity") c = chart("Average effort (1–10)", weeks, per(done, mean(s => s.rpe)), 10) + chart("Training load (effort × minutes)", weeks, per(done, l => sum(l.map(s => (s.rpe || 0) * (s.duration || 0)))));
  if (view.metric === "reflection") c = REFLECT.map(([k, t]) => chart(t + " (average, 1–5)", weeks, per(done, mean(s => s.reflection?.[k])), 5)).join("") + chart("Session part ratings (average, 1–5)", weeks, per(done, l => avg(l.flatMap(s => Object.values(s.partNotes).map(p => p.rating)).filter(isNum))), 5);
  if (view.metric === "hangs") c = chart("Hangs completed", weeks, per(S.hangs, l => sum(l.map(h => h.done)))) + chart("Time under tension (s)", weeks, per(S.hangs, l => sum(l.map(h => h.tut)))) +
    chart("Heaviest added weight (kg, positive only)", weeks, per(S.hangs, l => { const w = l.filter(h => !h.noHang).map(h => h.weight).filter(v => v >= 0); return w.length ? Math.max(...w) : null; }));
  if (view.metric === "rehab") { const rs = done.filter(s => s.rehabId); c = chart("Rehab sessions", weeks, per(rs, l => l.length)) + REHAB.filter(a => rs.some(s => s.rehabId === a.id)).map(a => chart(`${a.name}: pain after (0–10)`, weeks, per(rs.filter(s => s.rehabId === a.id), mean(s => s.painAfter)), 10)).join(""); }
  return `${hero("Progress", "Weekly totals from your log.")}<div class="chips">${Object.entries(METRICS).map(([k, l]) => `<button data-act="metric" data-m="${k}" class="${view.metric === k ? "sel" : ""}">${l}</button>`).join("")}</div>
  <div class="seg">${[4, 8, 16].map(n => `<button data-act="range" data-n="${n}" class="${view.range === n ? "sel" : ""}">${n} weeks</button>`).join("")}</div>${c}`;
}

// ============ REHAB ============
const WARNING = "General information, not a diagnosis. See a physio or doctor for a new, severe or lingering injury. Keep pain at 3/10 or less during exercise, and ease off if it is worse the next morning.";
function rehabView() {
  const a = REHAB.find(x => x.id === view.rehab);
  if (!a) return `${hero("Rehab", "Pick the area that hurts.")}<p class="warn">${WARNING}</p>${REHAB.map(x => `<button class="card row session rehab" data-act="area" data-id="${x.id}">${art(null, x.exercises[0][0])}<span class="grow"><b>${esc(x.name)}</b><small>${esc(x.where)}</small></span><span>›</span></button>`).join("")}`;
  return `<header><button class="link" data-act="area" data-id="">‹ All areas</button></header><h1>${esc(a.name)}</h1><p class="muted">${esc(a.where)}</p><p class="warn">${esc(a.care)} ${WARNING}</p>
  ${a.exercises.map(([n, sets, target, unit, rest, how]) => `<div class="card">${art(null, n)}<b>${esc(n)}</b><small>${sets} × ${target} ${unit === "reps" ? "reps" : "s"} · rest ${rest}s</small><p>${esc(how)}</p></div>`).join("")}
  <button class="primary" data-act="rehabStart">Start this routine today</button><button data-act="rehabPlan">Schedule it</button>`;
}
function rehabDraft() {
  const a = REHAB.find(x => x.id === view.rehab);
  return { id: uid(), rehabId: a.id, name: "Rehab: " + a.name, date: ymd(), time: "", timed: false, minutes: 20, method: a.care, repeat: 1, status: "planned", partNotes: {}, note: "",
    items: a.exercises.map(([n, sets, target, unit, rest, how]) => makeItem("Rehab", n, sets, target, unit, rest, { how })) };
}

// ============ SETTINGS ============
function settingsView() {
  const t = (k, l) => `<label class="card row"><span>${l}</span><input type="checkbox" data-set="${k}" ${S.settings[k] ? "checked" : ""}></label>`;
  return `${hero("Settings")}<button data-act="tab" data-tab="climbers">Manage climbers</button>${t("reflection", "“How was my session?” reflection")}${t("sound", "Timer beeps")}
  <h2>Your data</h2><p class="muted">Everything is stored only on this device. A backup includes every climber.</p>
  <button data-act="export">Export backup</button><label>Import backup<input type="file" id="import" accept=".json,application/json"></label>
  <button class="danger" data-act="wipe">Erase ${esc(me().name)}'s logs</button>
  <h2>Install on iPhone</h2><p class="muted">Open this page in Safari, tap Share, then Add to Home Screen.</p>`;
}
async function exportData() {
  const file = new File([JSON.stringify(ROOT, null, 2)], `climb-backup-${ymd()}.json`, { type: "application/json" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch (e) {} return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ============ EVENTS ============
const ACTIONS = {
  tab: d => go({ tab: d.tab, openId: null, draft: null, finishing: false, rehab: null, person: null }),
  goDay: d => { view.day = d.day; go({ tab: "plan" }); },
  switch: d => { ROOT.active = d.id; use(); save(); go(fresh("home")); },
  addPerson: () => go({ person: { name: "", colour: "blue", boulder: "", sport: "", goal: "", photo: "" } }),
  editPerson: d => { const { data, ...info } = ROOT.profiles.find(p => p.id === d.id); go({ person: { ...info } }); },
  cancelPerson: () => go({ person: null }),
  colour: d => { view.person.colour = d.c; render(); },
  savePerson: () => {
    const p = view.person; p.name = p.name.trim();
    if (!p.name) return alert("Add a name for this climber.");
    if (p.id) Object.assign(ROOT.profiles.find(x => x.id === p.id), p);
    else { const n = newProfile(p); ROOT.profiles.push(n); ROOT.active = n.id; }
    use(); save(); go(fresh(p.id ? "climbers" : "home"));
  },
  removePerson: () => { if (!confirm(`Delete ${view.person.name} and all their logs?`)) return; ROOT.profiles = ROOT.profiles.filter(p => p.id !== view.person.id); if (!ROOT.profiles.some(p => p.id === ROOT.active)) ROOT.active = ROOT.profiles[0].id; use(); save(); go(fresh("climbers")); },
  emil: () => {
    let s = S.sessions.find(x => x.emil && x.date === ymd() && x.status !== "done");
    if (!s) { view.day = ymd(); s = draftFromTemplate("Emil No-Hangs"); delete s.repeat; s.emil = true; S.sessions.push(s); }
    else if (s.status === "planned") s.items = emilItems();
    view.openId = s.id; view.draft = null; render(); playSession();
  },
  addEmil: () => { view.draft.items.unshift(...emilItems()); render(); },
  new: () => { if (view.tab !== "plan") view.day = ymd(); go({ draft: draftFromTemplate("") }); },
  day: d => { view.day = d.day; render(); },
  open: d => go({ openId: d.id, finishing: false }),
  close: () => go({ openId: null }),
  cancel: () => go({ draft: null }),
  mode: d => { view.draft.timed = !!d.timed; render(); },
  up: d => { const a = view.draft.items, n = +d.n; if (n) [a[n - 1], a[n]] = [a[n], a[n - 1]]; render(); },
  del: d => { view.draft.items.splice(+d.n, 1); render(); },
  custom: () => { const n = $("#customName").value.trim(); if (!n) return alert("Name the exercise first."); const u = $("#customUnit").value; view.draft.items.push(makeItem($("#customPart").value.trim() || "Main", n, 3, u === "reps" ? 8 : 30, u, 60)); render(); },
  saveDraft,
  edit: () => go({ draft: { ...clone(sessionById(view.openId)), repeat: 1 } }),
  dup: () => { const s = sessionById(view.openId); go({ openId: null, draft: { id: uid(), rehabId: s.rehabId, name: s.name, date: ymd(), time: s.time, timed: s.timed, minutes: s.minutes, method: s.method, repeat: 1, status: "planned", partNotes: {}, note: "", items: s.items.map(i => makeItem(i.part, i.name, i.sets, i.target, i.unit, i.rest, { exId: i.exId, how: i.how })) } }); },
  remove: () => { if (confirm("Delete this session?")) { S.sessions = S.sessions.filter(s => s.id !== view.openId); save(); go({ openId: null }); } },
  tick: d => { const s = sessionById(view.openId), l = s.items.find(i => i.uid === d.uid).log[+d.n]; l.done = !l.done; if (s.status !== "done") touch(s); save(); render(); },
  rate: d => {
    const v = +d.v, [k, sub] = d.key.split(":");
    if (k === "part") { const s = sessionById(view.openId), p = parts(s)[+sub]; (s.partNotes[p] ||= {}).rating = v; save(); }
    else if (k === "r") view.form.reflection[sub] = v;
    else view.form[k] = v;
    render();
  },
  finish: startFinish,
  unfinish: () => go({ finishing: false }),
  complete,
  play: playSession,
  hangFor: d => {
    const i = sessionById(view.openId).items.find(x => x.uid === d.uid);
    Object.assign(S.timer, { grip: GRIP_FOR[i.exId] || S.timer.grip, hang: i.unit === "sec" ? i.target : S.timer.hang, reps: 1, sets: Math.max(1, i.log.filter(l => !l.done).length), setRest: i.rest });
    if (i.part === "Rehab") Object.assign(S.timer, { grip: "Open Hand", weight: 0 });
  if (i.exId === "repeaters") Object.assign(S.timer, { reps: 6, rest: 3 });
    save(); go({ link: { sid: view.openId, uid: i.uid }, openId: null, tab: "timer" });
  },
  unlink: () => { view.link = null; render(); },
  preset: d => { Object.assign(S.timer, { rep: { grip: "Repeaters", hang: 7, rest: 3, reps: 6, sets: 3, setRest: 180 }, max: { grip: "Max Hang", hang: 10, rest: 0, reps: 1, sets: 5, setRest: 180 }, rehab: { grip: "Open Hand", weight: 0, hang: 10, rest: 50, reps: 4, sets: 1, setRest: 0 } }[d.p]); save(); render(); },
  hangStart: startHang,
  delHang: d => { if (confirm("Delete this log entry?")) { S.hangs = S.hangs.filter(h => h.id !== d.id); save(); render(); } },
  pause: () => { unlockAudio(); run.paused = !run.paused; run.last = Date.now(); drawRun(); },
  skip: () => nextPhase(),
  setDone: () => { run.phases[run.i].onDone?.(); nextPhase(); },
  stop: () => endRun(false),
  metric: d => { view.metric = d.m; render(); },
  range: d => { view.range = +d.n; render(); },
  area: d => go({ rehab: d.id || null }),
  rehabStart: () => { const s = rehabDraft(); delete s.repeat; S.sessions.push(s); save(); go({ openId: s.id }); },
  rehabPlan: () => go({ draft: rehabDraft() }),
  export: exportData,
  wipe: () => { if (confirm(`Erase every session and hang for ${me().name}? This cannot be undone.`)) { me().data = fill(); use(); save(); go({ link: null }); } }
};
document.addEventListener("click", e => {
  const tip = e.target.closest("[data-tip]");
  if (tip) { tip.closest("figure").querySelector(".tip").textContent = tip.dataset.tip; return; }
  const b = e.target.closest("[data-act]");
  if (b) ACTIONS[b.dataset.act](b.dataset);
});
// Typing updates state without re-rendering, so the keyboard stays open
document.addEventListener("input", e => {
  const el = e.target, d = el.dataset, s = view.openId && sessionById(view.openId);
  if (d.p) view.person[d.p] = el.value;
  else if (d.d) view.draft[d.d] = el.value;
  else if (d.k) view.draft.items[+d.i][d.k] = el.value;
  else if (d.f) view.form[d.f] = el.value;
  else if (d.r) view.form.reflection[d.r] = el.value;
  else if (d.t) { S.timer[d.t] = el.value; save(); }
  else if (d.log) { s.items.find(i => i.uid === d.log).log[+d.n].v = +el.value || 0; save(); }
  else if (d.note) { s.items.find(i => i.uid === d.note).note = el.value; save(); }
  else if (d.part) { (s.partNotes[parts(s)[+d.part]] ||= {}).note = el.value; save(); }
  else if (d.s) { s[d.s] = el.value; save(); }
  else if (d.hang) { S.hangs.find(h => h.id === d.hang).note = el.value; save(); }
});
document.addEventListener("change", e => {
  const el = e.target;
  if (el.id === "jump" && el.value) { view.day = el.value; render(); }
  if (el.id === "template") { const d = view.draft, n = draftFromTemplate(el.value); view.draft = { ...n, date: d.date, time: d.time, timed: n.timed || d.timed }; render(); }
  if (el.id === "addEx" && el.value) { view.draft.items.push(itemFromEx(el.value)); render(); }
  if (el.dataset.set) { S.settings[el.dataset.set] = el.checked; save(); }
  if (el.id === "photo" && el.files[0]) setPhoto(el.files[0]);
  if (el.id === "import" && el.files[0]) el.files[0].text().then(t => {
    const d = JSON.parse(t), safe = v => /^[a-z0-9]+$/.test(v);
    const okData = x => Array.isArray(x?.sessions) && Array.isArray(x.hangs) && x.sessions.every(s => safe(s.id) && Array.isArray(s.items));
    const full = Array.isArray(d.profiles) && d.profiles.length && d.profiles.every(p => safe(p.id) && typeof p.name === "string" && okData(p.data));
    if (!full && !okData(d)) throw new Error("bad");
    if (!confirm(full ? "Replace all climbers with this backup?" : `Replace ${me().name}'s logs with this older backup?`)) return;
    if (full) { d.profiles.forEach(p => { p.data = fill(p.data); if (!/^data:image\/jpeg;base64,/.test(p.photo)) p.photo = ""; }); ROOT = d; } else me().data = fill(d);
    use(); save(); go(fresh("home"));
  }).catch(() => alert("That file is not a valid backup."));
});

ROOT = load(); use(); if (me()) { ROOT.active = me().id; save(); }
render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");
navigator.storage?.persist?.();
