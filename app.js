/* Phrasebook: tap an English phrase, show the Vietnamese in big letters, and let the other person answer by tapping.
   Everything is in the app's own files: nothing is fetched and nothing is sent. What you type (an address, saved
   phrases) stays on the phone, in localStorage under "vnphrase.". */
"use strict";
(function () {
/* ===== PURE LOGIC ===== */
const VN = {};
VN.fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
VN.money = digits => { const d = String(digits).replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 10); return d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " đồng" : ""; };
VN.clock = (h, m) => h + ":" + String(m).padStart(2, "0");
VN.clock12 = (h, m) => (h % 12 || 12) + ":" + String(m).padStart(2, "0") + (h < 12 ? " AM" : " PM");
/* the sentence with its blanks filled; an empty blank shows as … */
VN.fill = (vi, v) => vi.replace(/\{(\w+)\}/g, (_, k) => {
  const x = v[k];
  if (Array.isArray(x)) return x.length ? x.join(", ") : "…";
  return x === undefined || x === null || x === "" ? "…" : String(x);
});
/* for the voice: one word where the text offers two, and no brackets */
VN.spoken = s => s.replace(/\s*\([^)]*\)/g, "").replace(/anh\/chị/gi, "anh chị").replace(/xe\/tàu/gi, "xe").replace(/…/g, "").replace(/\s+/g, " ").trim();
VN.size = s => s.length <= 12 ? "xl" : s.length <= 28 ? "l" : s.length <= 60 ? "m" : "s";
const TAGS = {
  toilet: "bathroom restroom loo wc", bill: "check pay", pharmacy: "chemist drugstore medicine", atm: "cash machine money bank", "how-much": "price cost", "too-dear": "price dear", lower: "discount bargain cheaper haggle",
  "wifi-password": "internet", "wifi-broken": "internet", "wifi-slow": "internet", "ac-on": "aircon air conditioning cold hot", "ac-broken": "aircon air conditioning", takeaway: "take out to go", "no-coriander": "cilantro", "to-address": "taxi grab hotel go",
  shop: "supermarket store 7 eleven", water: "bottled", vegetarian: "vegan", "contains": "allergy allergic", "food-allergy": "allergy", "med-allergy": "allergy drug", "allergic-reaction": "allergy anaphylaxis", "hurts-here": "pain", "need-medicine": "pharmacy chemist", vomiting: "throwing up nausea sick", fever: "temperature",
  towels: "towel", laundry: "washing clothes", bags: "luggage suitcase", "late-checkout": "checkout", "check-out": "checkout", "check-in": "checkin", police: "cops", stolen: "stole theft robbed thief", hospital: "emergency", cards: "credit card visa", receipt: "invoice", sell: "buy", "rent-motorbike": "scooter hire", "rent-bikes": "bicycle hire", helmets: "helmet", "fill-up": "petrol gas fuel", ambulance: "emergency", "new-year": "tet", condition: "medical", "whats-good": "recommend"
};
const ALL = CATEGORIES.flatMap(c => c.phrases.map(p => Object.assign(p, { cat: c.id })));
const BYID = new Map(ALL.map(p => [p.id, p]));
/* every typed word must start a word of the phrase (English, Vietnamese without marks, or another common name for it) */
const starts = (hay, words) => { const h = " " + hay; return words.every(w => h.includes(" " + w)); };
VN.search = q => {
  const words = VN.fold(q).split(" ").filter(Boolean);
  if (!words.length) return null;
  const hits = [], read = [];
  for (const p of ALL) {
    const en = VN.fold(p.en), rest = en + " " + VN.fold(p.vi.replace(/\{\w+\}/g, "")) + " " + (TAGS[p.id] || "");
    if (starts(en, words)) hits.push({ p, rank: 0 });
    else if (starts(rest, words)) hits.push({ p, rank: 1 });
    else if (p.list) {
      const o = LISTS[p.list].findIndex(x => { const o = VN.fold(x[0]) + " " + VN.fold(x[1]); return words.some(w => starts(o, [w])) && starts(rest + " " + o, words); });
      if (o >= 0) hits.push({ p, rank: 2, pick: o });
    }
  }
  for (const g of READ) for (const w of g.words) if (starts(VN.fold(w[0]) + " " + VN.fold(w[1]), words)) read.push(w);
  hits.sort((a, b) => a.rank - b.rank);
  return { hits, read };
};
/* ===== END PURE LOGIC ===== */

const store = {
  get(k, d) { try { const v = localStorage.getItem("vnphrase." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("vnphrase." + k, JSON.stringify(v)); } catch (e) { /* private window: just not kept */ } }
};
let saved = store.get("saved", []); if (!Array.isArray(saved)) saved = [];
saved = saved.filter(id => BYID.has(id));

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v === undefined || v === false || v === null) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat().filter(x => x !== null && x !== undefined && x !== false));
  return el;
}
const SVG = "http://www.w3.org/2000/svg";
const ICON = {
  basics: "M4 5h16v11H11l-4 4v-4H4zM8 9.5h8M8 12.5h5", food: "M3 11h18a9 7 0 0 1-6 7v1H9v-1a9 7 0 0 1-6-7zM8 8c-1-1.500 1-2 0-4M12 8c-1-1.500 1-2 0-4M16 8c-1-1.500 1-2 0-4",
  rides: "M5 11l1.600-4.500h10.800L19 11M3.500 11h17v6h-17zM6 17v2M18 17v2M7 14h1.500M15.500 14H17", around: "M12 21s6.500-6 6.500-11a6.500 6.500 0 0 0-13 0c0 5 6.500 11 6.500 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
  shopping: "M5 8h14l-1 12H6zM9 10.500V7a3 3 0 0 1 6 0v3.500", hotel: "M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6M7 13.200a1.700 1.700 0 1 0 0-3.400 1.700 1.700 0 0 0 0 3.400z",
  health: "M9.500 4h5v5.500H20v5h-5.500V20h-5v-5.500H4v-5h5.500z", emergency: "M12 4l9 16H3zM12 10v4.500M12 17v.300",
  answer: "M9 21c-2-2-5-5.500-5-7 0-1.500 2-1.500 3 0l1.500 1.800V6a1.500 1.500 0 0 1 3 0v5l5 1c1.500.300 2.500 1.300 2.500 3 0 2-.500 4-1.500 6M6 8a4.500 4.500 0 1 1 8.300-.500", read: "M12 7c-2-1.700-5-2-8-2v13c3 0 6 .300 8 2 2-1.700 5-2 8-2V5c-3 0-6 .300-8 2zM12 7v13",
  back: "M14.500 5l-7 7 7 7", star: "M12 4l2.400 5.200 5.600.700-4.100 3.900 1.100 5.600L12 16.700 7 19.400l1.100-5.600L4 9.900l5.600-.700z", voice: "M4 10v4h3.500L12 18V6L7.500 10zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11",
  flip: "M8 20V5M8 5L4.500 8.500M8 5l3.500 3.500M16 4v15M16 19l-3.500-3.500M16 19l3.500-3.500", phone: "M6 4h3.500l1.500 4.500-2 1.500a11 11 0 0 0 5 5l1.500-2 4.500 1.500V18a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2z", clear: "M6 6l12 12M18 6L6 18", find: "M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM15.500 15.500L20 20"
};
function icon(name) {
  const s = document.createElementNS(SVG, "svg"), p = document.createElementNS(SVG, "path");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "ic ic-" + name); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", ICON[name]); s.append(p); return s;
}
const main = document.getElementById("app");
const vi = (tag, attrs, ...kids) => h(tag, Object.assign({ lang: "vi" }, attrs), ...kids);

/* ---- voice: the phone's own. The button shows only when the phone lists a Vietnamese voice. ---- */
const synth = window.speechSynthesis;
const viVoice = () => { try { return synth && synth.getVoices().find(v => /^vi([-_]|$)/i.test(v.lang)); } catch (e) { return null; } };
function say(text) {
  const v = viVoice(); if (!v) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(VN.spoken(text)); u.voice = v; u.lang = "vi-VN"; u.rate = .85; synth.speak(u);
}
if (synth && synth.addEventListener) synth.addEventListener("voiceschanged", () => { const b = document.querySelector(".act-voice"); if (b) b.hidden = !viVoice(); });

/* ---- answers the other person can tap: [Vietnamese, English] ---- */
const REPLIES = {
  yn: [["Có / Được", "Yes"], ["Không", "No"], ["Tôi không biết", "I don't know"], ["Chờ một chút", "Wait a moment"]],
  where: [["Ở ngay đây", "Right here"], ["Đi thẳng", "Straight ahead"], ["Rẽ trái", "Turn left"], ["Rẽ phải", "Turn right"], ["Quay lại", "Go back"], ["Bên kia đường", "Across the road"], ["Ở gần đây", "Near here"], ["Xa lắm, nên đi xe", "Too far, take a ride"], ["Tầng trên", "Upstairs"], ["Tầng dưới", "Downstairs"], ["Tôi không biết", "I don't know"]],
  howlong: [["5 phút", "5 minutes"], ["10 phút", "10 minutes"], ["15 phút", "15 minutes"], ["20 phút", "20 minutes"], ["30 phút", "30 minutes"], ["45 phút", "45 minutes"], ["1 tiếng", "1 hour"], ["1 tiếng rưỡi", "1½ hours"], ["2 tiếng", "2 hours"], ["3 tiếng", "3 hours"], ["4 tiếng", "4 hours"], ["Hơn 4 tiếng", "More than 4 hours"]],
  food: [["Thịt bò", "Beef"], ["Thịt heo (lợn)", "Pork"], ["Thịt gà", "Chicken"], ["Cá", "Fish"], ["Tôm", "Shrimp"], ["Mực", "Squid"], ["Cua", "Crab"], ["Trứng", "Egg"], ["Đậu phụ (đậu hũ)", "Tofu"], ["Nấm", "Mushrooms"], ["Rau", "Vegetables"], ["Đậu phộng (lạc)", "Peanuts"], ["Ớt", "Chilli"], ["Nước mắm", "Fish sauce"], ["Nội tạng", "Offal"], ["Tiết (huyết)", "Blood"]],
  often: [["Ngày 1 lần", "Once a day"], ["Ngày 2 lần", "Twice a day"], ["Ngày 3 lần", "3 times a day"], ["Ngày 4 lần", "4 times a day"]],
  tablets: [["Mỗi lần nửa viên", "Half a tablet each time"], ["Mỗi lần 1 viên", "1 tablet each time"], ["Mỗi lần 2 viên", "2 tablets each time"]],
  when: [["Trước khi ăn", "Before eating"], ["Sau khi ăn", "After eating"], ["Trước khi ngủ", "Before bed"], ["Khi cần thiết", "Only when needed"]],
  common: [["Hết rồi", "Sold out"], ["Hết phòng rồi", "No rooms left"], ["Đóng cửa rồi", "We're closed"], ["Chỉ nhận tiền mặt", "Cash only"], ["Không được phép", "That's not allowed"], ["Tôi không hiểu", "I don't understand"], ["Để tôi gọi người khác", "I'll get someone else"], ["Ngày mai quay lại nhé", "Come back tomorrow"]]
};
/* a set of buttons; many = more than one can be on */
function choices(list, many) {
  const box = h("div", { class: "opts" });
  list.forEach(([v, e]) => box.append(h("button", { type: "button", class: "opt", "aria-pressed": "false", onclick: ev => {
    const b = ev.currentTarget, on = b.getAttribute("aria-pressed") === "true";
    if (!many) box.querySelectorAll(".opt").forEach(x => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", String(!on));
  } }, vi("b", {}, v), h("span", {}, e))));
  return box;
}
/* keys for a price. local = the other person is typing, so the keys speak Vietnamese */
function pricePad(local, onchange) {
  let d = "";
  const out = h("output", { class: "big-out", "aria-live": "polite" });
  const show = () => { const m = VN.money(d); if (local) out.textContent = m || "0 đồng"; if (onchange) onchange(m); };
  const press = k => { d = k === "del" ? d.slice(0, -1) : (d + k).replace(/^0+/, "").slice(0, 10); show(); };
  const pad = h("div", { class: "pad" }, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0"].map(k => h("button", { type: "button", onclick: () => press(k) }, k)),
    h("button", { type: "button", class: "del", "aria-label": local ? "Xóa" : "Delete", onclick: () => press("del") }, "⌫"));
  show();
  return h("div", { class: "price" }, local ? out : null, pad);
}
/* pick an hour, then minutes. local adds today and tomorrow and shows the answer in both ways */
function timePick(local, onchange) {
  let hr = null, mi = 0, day = "";
  const out = h("output", { class: "big-out", "aria-live": "polite" });
  const hours = h("div", { class: "grid6" }), mins = h("div", { class: "grid4" }), days = h("div", { class: "opts" });
  const mark = (box, v) => box.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === String(v))));
  const show = () => {
    mark(hours, hr); mark(mins, hr === null ? "" : mi); mark(days, day);
    if (local) { out.textContent = hr === null ? "" : VN.clock(hr, mi); const e = [day === "today" ? "Today" : day === "tomorrow" ? "Tomorrow" : "", hr === null ? "" : VN.clock12(hr, mi)].filter(Boolean).join(", "); if (e) out.append(h("small", {}, e)); }
    if (onchange) onchange(hr === null ? "" : VN.clock(hr, mi));
  };
  for (let i = 0; i < 24; i++) { const n = (i + 5) % 24; hours.append(h("button", { type: "button", "data-v": n, onclick: () => { hr = n; show(); } }, String(n))); }
  [0, 15, 30, 45].forEach(n => mins.append(h("button", { type: "button", "data-v": n, onclick: () => { mi = n; if (hr !== null) show(); } }, ":" + String(n).padStart(2, "0"))));
  if (local) [["today", "Hôm nay", "Today"], ["tomorrow", "Ngày mai", "Tomorrow"]].forEach(([k, v, e]) => days.append(h("button", { type: "button", class: "opt", "data-v": k, onclick: () => { day = day === k ? "" : k; show(); } }, vi("b", {}, v), h("span", {}, e))));
  show();
  return h("div", { class: "time" }, local ? out : null, local ? days : null, hours, mins);
}
const typeBox = () => vi("textarea", { class: "write", rows: "2", placeholder: "Viết vào đây", "aria-label": "Viết vào đây", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
function replyArea(kind) {
  if (kind === "price") return pricePad(true);
  if (kind === "time") return timePick(true);
  if (kind === "type") return typeBox();
  if (kind === "food") return choices(REPLIES.food, true);
  if (kind === "dose") return h("div", { class: "stack" }, choices(REPLIES.often), choices(REPLIES.tablets), choices(REPLIES.when, true));
  return choices(REPLIES[kind]);
}

/* ---- pages ---- */
let depth = 0;                                    // how many pages deep inside the app, so that Back never leaves it by surprise
const go = hash => { depth++; location.hash = hash; };
const goBack = () => { if (depth > 0) history.back(); else location.replace("#/"); };
const top = (title, ...acts) => h("header", { class: "bar" }, h("button", { type: "button", class: "act", "aria-label": "Back", onclick: goBack }, icon("back")), h("h1", {}, title), ...acts);
const row = (p, pick) => h("li", {}, h("button", { type: "button", class: "row", onclick: () => { if (pick !== undefined) preset = { id: p.id, pick }; go("#/p/" + p.id); } },
  h("b", {}, pick !== undefined ? p.en.replace("…", " " + LISTS[p.list][pick][0]) : p.en), vi("span", {}, VN.fill(p.vi, pick !== undefined ? { count: "…", pick: LISTS[p.list][pick][1] } : {}))));
const wordRow = w => h("li", { class: "word" }, vi("b", {}, w[0]), h("span", {}, w[1]));
let preset = null, query = "";

function home() {
  const results = h("div", { class: "results" }), rest = h("div", { class: "rest" });
  const input = h("input", { type: "search", id: "q", placeholder: "Search", "aria-label": "Search phrases", autocomplete: "off", autocapitalize: "off", enterkeyhint: "search", value: query });
  const run = () => {
    query = input.value; const r = VN.search(query);
    rest.hidden = !!r; results.hidden = !r; results.replaceChildren();
    if (!r) return;
    if (r.hits.length) results.append(h("ul", { class: "rows" }, r.hits.slice(0, 40).map(x => row(x.p, x.pick))));
    if (r.read.length) results.append(h("ul", { class: "words" }, r.read.slice(0, 30).map(wordRow)));
    if (!r.hits.length && !r.read.length) results.append(h("p", { class: "none" }, "No phrase for that. Try another word."));
  };
  input.addEventListener("input", run);
  input.addEventListener("keydown", e => { if (e.key === "Enter") input.blur(); });
  const tile = (id, name, href) => h("li", {}, h("button", { type: "button", class: "tile tile-" + id, onclick: () => go(href) }, icon(id), h("span", {}, name)));
  if (saved.length) rest.append(h("h2", {}, "Saved"), h("ul", { class: "rows" }, saved.map(id => row(BYID.get(id)))));
  rest.append(h("ul", { class: "tiles" },
    CATEGORIES.filter(c => c.id !== "emergency").map(c => tile(c.id, c.name, "#/c/" + c.id)), tile("answer", "They answer", "#/answer"),
    tile("read", "Signs and menus", "#/read"), tile("emergency", "Emergency", "#/c/emergency")));
  main.replaceChildren(h("header", { class: "head" }, h("h1", {}, "Phrasebook"), h("div", { class: "find" }, icon("find"), input)), results, rest);
  run();
}
const CALLS = [["Ambulance", "Cấp cứu", "115"], ["Ambulance, if 115 fails", "Cấp cứu", "113"], ["Police", "Công an", "113"], ["Fire", "Cứu hỏa", "114"], ["Search and rescue", "Cứu nạn", "112"]];
function category(c) {
  const body = [];
  if (c.id === "emergency") body.push(h("ul", { class: "calls" }, CALLS.map(([e, v, n]) => h("li", {}, h("a", { href: "tel:" + n }, h("span", {}, h("b", {}, e), vi("i", {}, v)), h("strong", {}, n), icon("phone"))))));
  main.replaceChildren(top(c.name), ...body, h("ul", { class: "rows" }, c.phrases.map(p => row(p))));
}
function readPage() {
  main.replaceChildren(top("Signs and menus"), ...READ.flatMap(g => [h("h2", {}, g.name), h("ul", { class: "words" }, g.words.map(wordRow))]));
}
function answerPage() {
  const part = (title, el) => h("section", {}, h("h2", {}, title), el);
  main.replaceChildren(top("They answer"), h("div", { class: "stage answers" }, vi("p", { class: "ask" }, "Anh/chị chạm vào đây để trả lời giúp tôi"),
    choices(REPLIES.yn), choices(REPLIES.common), part("Price", pricePad(true)), part("Time", timePick(true)), part("How long", choices(REPLIES.howlong)), part("Where", choices(REPLIES.where, true)), part("Anything else", typeBox())));
}
function phrase(p) {
  const v = { count: p.start || 2, pick: [] };
  const text = vi("p", { class: "vi" }), extra = vi("p", { class: "vi-extra" }), en = h("p", { class: "en" });
  const sentence = () => VN.fill(p.vi, v);
  const paint = () => {
    const s = sentence(); text.textContent = s; text.dataset.size = VN.size(s + (v.text || ""));
    extra.textContent = v.text || ""; extra.hidden = !v.text;
    en.textContent = p.en;
  };
  const tools = [];
  for (const s of p.slot || []) {
    if (s === "count") {
      const n = h("output", { "aria-live": "polite" }, String(v.count));
      const step = d => { v.count = Math.min(30, Math.max(1, v.count + d)); n.textContent = v.count; paint(); };
      tools.push(h("div", { class: "step" }, h("button", { type: "button", "aria-label": "One less", onclick: () => step(-1) }, "−"), n, h("button", { type: "button", "aria-label": "One more", onclick: () => step(1) }, "+")));
    } else if (s === "text") {
      v.text = store.get("text." + p.id, ""); if (typeof v.text !== "string") v.text = "";
      const a = h("textarea", { class: "write", rows: "2", placeholder: p.hint, "aria-label": p.hint, autocomplete: "off", spellcheck: "false", oninput: e => { v.text = e.target.value.trim(); store.set("text." + p.id, v.text); paint(); } });
      a.value = v.text;
      tools.push(h("div", { class: "field" }, a, h("button", { type: "button", class: "act", "aria-label": "Clear", onclick: () => { a.value = ""; v.text = ""; store.set("text." + p.id, ""); paint(); a.focus(); } }, icon("clear"))));
    } else if (s === "price") tools.push(pricePad(false, m => { v.price = m; paint(); }));
    else if (s === "time") tools.push(timePick(false, t => { v.time = t; paint(); }));
    else if (s === "pick") {
      const list = LISTS[p.list], on = new Set(preset && preset.id === p.id ? [preset.pick] : []);
      const box = h("div", { class: "chips" });
      const sync = () => { v.pick = list.filter((_, i) => on.has(i)).map(x => x[1]); box.childNodes.forEach((b, i) => b.setAttribute("aria-pressed", String(on.has(i)))); paint(); };
      list.forEach((x, i) => box.append(h("button", { type: "button", class: "chip", onclick: () => { if (on.has(i)) on.delete(i); else { if (!p.many) on.clear(); on.add(i); } sync(); } }, x[0])));
      tools.push(box); sync();
    }
  }
  preset = null;
  const star = h("button", { type: "button", class: "act act-star", "aria-label": "Save", "aria-pressed": String(saved.includes(p.id)), onclick: () => {
    saved = saved.includes(p.id) ? saved.filter(x => x !== p.id) : saved.concat(p.id); store.set("saved", saved); star.setAttribute("aria-pressed", String(saved.includes(p.id)));
  } }, icon("star"));
  const stage = h("div", { class: "stage" });
  const flip = h("button", { type: "button", class: "act", "aria-label": "Turn upside down for someone facing you", "aria-pressed": "false", onclick: () => { const on = stage.classList.toggle("flipped"); flip.setAttribute("aria-pressed", String(on)); } }, icon("flip"));
  const voice = h("button", { type: "button", class: "act act-voice", "aria-label": "Read aloud", hidden: !viVoice(), onclick: () => say(sentence() + (v.text ? " " + v.text : "")) }, icon("voice"));
  paint();
  stage.append(h("div", { class: "card" }, text, extra));
  if (p.reply) stage.append(h("section", { class: "reply" }, vi("h2", {}, "Chạm để trả lời"), replyArea(p.reply)));
  main.replaceChildren(h("header", { class: "bar" }, h("button", { type: "button", class: "act", "aria-label": "Back", onclick: goBack }, icon("back")), h("span", { class: "gap" }), voice, flip, star), en, ...(tools.length ? [h("div", { class: "tools" }, tools)] : []), stage);
}

const scrolls = {};
let current = null, back = false, lastDepth = 0;
function route() {
  if (current !== null) scrolls[current] = window.scrollY;
  if (synth) { try { synth.cancel(); } catch (e) { /* no voice */ } }
  const at = location.hash || "#/", m = /^#\/(\w+)(?:\/([\w-]+))?$/.exec(at);
  const cat = m && m[1] === "c" && CATEGORIES.find(c => c.id === m[2]), p = m && m[1] === "p" && BYID.get(m[2]);
  document.body.className = cat && cat.id === "emergency" || p && p.cat === "emergency" ? "alert" : "";
  if (cat) category(cat); else if (p) phrase(p); else if (m && m[1] === "read") readPage(); else if (m && m[1] === "answer") answerPage(); else home();
  window.scrollTo(0, p || current === null ? 0 : back ? scrolls[at] || 0 : 0);
  current = at; back = false;
}
window.addEventListener("hashchange", e => { const forward = depth > lastDepth; back = !forward; if (!forward && depth > 0) depth--; lastDepth = depth; route(); });
route();
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
window.VN = VN;
})();
