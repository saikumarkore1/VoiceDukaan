const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>VoiceDukaan</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Segoe UI, system-ui, sans-serif; background: #eef3fb; color: #0f172a; }
  .wrap { max-width: 430px; margin: 0 auto; min-height: 100vh; padding-bottom: 76px; }
  header { background: #0b3a82; color: #fff; padding: 22px 18px 18px; }
  header p { margin: 0; letter-spacing: .16em; font-size: 11px; color: #bfdbfe; font-weight: 700; }
  header h1 { margin: 6px 0 4px; font-size: 26px; }
  header span { font-size: 14px; color: #dbeafe; }
  .grid { display: grid; grid-cols: 2; gap: 10px; padding: 14px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 14px; }
  .card, article, .box { background: #fff; border-radius: 16px; padding: 14px; box-shadow: 0 1px 4px rgba(15,23,42,.06); }
  .label { color: #64748b; font-size: 12px; }
  .big { font-size: 22px; font-weight: 700; margin-top: 4px; }
  button { font: inherit; cursor: pointer; }
  .mic { width: 148px; height: 148px; border: 0; border-radius: 999px; background: #0b3a82; color: #fff; font-size: 20px; font-weight: 700; display: block; margin: 22px auto 8px; }
  .mic.on { background: #dc2626; }
  .note { text-align: center; color: #475569; font-size: 14px; padding: 0 16px; }
  .heard { text-align: center; color: #94a3b8; font-size: 12px; }
  .warn { margin: 10px 16px; background: #fff7ed; color: #9a3412; border-radius: 12px; padding: 10px 12px; font-size: 14px; }
  form { padding: 8px 16px; }
  input { width: 100%; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px; font: inherit; }
  .go, .ok, .no { width: 100%; border: 0; border-radius: 12px; padding: 12px; font-weight: 700; margin-top: 8px; }
  .go, .ok { background: #0b3a82; color: #fff; }
  .no { background: #f1f5f9; }
  .row { display: flex; gap: 8px; }
  .row button { flex: 1; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; padding: 4px 16px 16px; }
  .chips button { border: 0; background: #fff; border-radius: 999px; padding: 8px 10px; font-size: 12px; text-align: left; box-shadow: 0 1px 3px rgba(15,23,42,.08); }
  .list { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
  .between { display: flex; justify-content: space-between; align-items: center; }
  nav { position: fixed; left: 0; right: 0; bottom: 0; display: flex; background: #fff; border-top: 1px solid #e2e8f0; max-width: 430px; margin: 0 auto; }
  nav button { flex: 1; border: 0; background: #fff; padding: 16px 4px; font-weight: 700; color: #94a3b8; }
  nav button.on { color: #0b3a82; }
  .hide { display: none; }
  ul { margin: 8px 0; padding: 0; list-style: none; }
  li { display: flex; justify-content: space-between; font-size: 14px; padding: 4px 0; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <p>VOICEDUKAAN</p>
    <h1>Don't type. Just talk.</h1>
    <span>Credit and stock for a small shop, by voice.</span>
  </header>
  <section id="voice">
    <button class="mic" id="mic" type="button">Speak</button>
    <p class="note" id="note">Tap Speak, or tap an example sentence.</p>
    <p class="heard" id="heard"></p>
    <div id="warn" class="warn hide"></div>
    <div id="preview" class="box hide" style="margin:12px 16px"></div>
    <form id="form">
      <div class="label">OR TYPE THE SAME SENTENCE</div>
      <input id="draft" placeholder="Ravi took 3 Kurkure and 2 water bottles on credit"/>
      <button class="go" type="submit">Understand</button>
    </form>
    <div class="chips" id="chips"></div>
  </section>
  <section id="home" class="hide"></section>
  <section id="people" class="hide"></section>
  <section id="stock" class="hide"></section>
  <nav>
    <button type="button" data-tab="home">Home</button>
    <button type="button" data-tab="voice" class="on">Voice</button>
    <button type="button" data-tab="people">People</button>
    <button type="button" data-tab="stock">Stock</button>
  </nav>
</div>
<script>
const SEED = {
  customers: [
    { id: "ravi", name: "Ravi", balance: 150 },
    { id: "suresh", name: "Suresh", balance: 80 },
    { id: "ramesh", name: "Ramesh", balance: 0 }
  ],
  products: [
    { id: "kurkure", name: "Kurkure", aliases: ["kurkure"], price: 10, stock: 50 },
    { id: "water", name: "Water Bottle", aliases: ["water", "water bottle", "water bottles", "bottle", "bottles"], price: 20, stock: 30 },
    { id: "biscuits", name: "Biscuits", aliases: ["biscuit", "biscuits"], price: 10, stock: 40 }
  ],
  txs: []
};
const KEY = "voicedukaan-v1";
let shop = load();
let preview = null;
const EXAMPLES = [
  "Ravi took 3 Kurkure and 2 water bottles on credit",
  "Who owes me money?",
  "How many Kurkure are left?",
  "Which products are running low?",
  "Show today's sales"
];

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(SEED);
    const p = JSON.parse(raw);
    if (!p.customers || !p.products) return structuredClone(SEED);
    return p;
  } catch (e) { return structuredClone(SEED); }
}
function save() { localStorage.setItem(KEY, JSON.stringify(shop)); }
function inr(n) { return "₹" + n; }
function words(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9\\s]/g, " ").replace(/\\s+/g, " ").trim(); }
function findCustomer(text) {
  const t = words(text);
  return shop.customers.find((c) => t.includes(c.name.toLowerCase()));
}
function findProduct(phrase) {
  const p = words(phrase);
  let best, score = 0;
  shop.products.forEach((product) => {
    [product.name.toLowerCase(), ...product.aliases].forEach((alias) => {
      if (p.includes(alias) && alias.length > score) { best = product; score = alias.length; }
    });
  });
  return best;
}
function todaySales() {
  const start = new Date(); start.setHours(0,0,0,0);
  return shop.txs.filter((t) => t.at >= start.getTime()).reduce((s, t) => s + t.total, 0);
}
function speak(text) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-IN";
  speechSynthesis.speak(u);
}
function setNote(t) { document.getElementById("note").textContent = t; }
function setWarn(t) {
  const el = document.getElementById("warn");
  el.textContent = t || "";
  el.classList.toggle("hide", !t);
}
function parseCommand(raw) {
  const text = words(raw);
  if (!text) return { kind: "clarify", message: "I did not hear anything. Try again." };
  if (/who owes|pending credit|outstanding/.test(text)) {
    const owing = shop.customers.filter((c) => c.balance > 0);
    if (!owing.length) return { kind: "query", answer: "Nobody owes you money right now." };
    const total = owing.reduce((s, c) => s + c.balance, 0);
    return { kind: "query", answer: owing.map((c) => c.name + " owes " + inr(c.balance)).join(". ") + ". Total pending is " + inr(total) + "." };
  }
  if (/how much does|owe/.test(text)) {
    const c = findCustomer(text);
    if (!c) return { kind: "clarify", message: "Which customer? Say the name, like Ravi." };
    return { kind: "query", answer: c.name + " owes " + inr(c.balance) + "." };
  }
  if (/today/.test(text) && /sale/.test(text)) return { kind: "query", answer: "Today's credit sales are " + inr(todaySales()) + "." };
  if (/running low|low stock|which products/.test(text)) {
    const low = shop.products.filter((p) => p.stock <= 10);
    if (!low.length) return { kind: "query", answer: "No product is running low." };
    return { kind: "query", answer: low.map((p) => p.name + " has " + p.stock + " left").join(". ") + "." };
  }
  if (/how many|left|stock/.test(text)) {
    const p = findProduct(text);
    if (!p) return { kind: "clarify", message: "Which product? Try Kurkure, water bottle, or biscuits." };
    return { kind: "query", answer: p.name + ": " + p.stock + " left, priced at " + inr(p.price) + "." };
  }
  const customer = findCustomer(text);
  const qtyRe = /(\\d+)\\s+([a-z][a-z\\s]{1,40}?)(?=\\s+\\d+\\s+|\\s+and\\s+|\\s+on\\s+|$)/g;
  const lines = [];
  const unknown = [];
  const scan = text.replace(/\\band\\b/g, " ");
  let m;
  while ((m = qtyRe.exec(scan))) {
    const qty = Number(m[1]);
    const phrase = m[2].replace(/\\b(packets?|bottles?|on|credit|took|packet)\\b/g, " ").trim();
    const product = findProduct(phrase) || findProduct(m[2]);
    if (!product) unknown.push(qty + " " + m[2].trim());
    else if (!lines.some((l) => l.product.id === product.id)) lines.push({ product, qty });
  }
  if (!customer && !lines.length) return { kind: "clarify", message: "Say a sale like: Ravi took 3 Kurkure and 2 water bottles on credit." };
  if (!customer) return { kind: "clarify", message: "I heard the items, but not the customer. Include a name like Ravi." };
  if (!lines.length) return { kind: "clarify", message: "I know " + customer.name + ", but not the products. Use Kurkure, water bottle, or biscuits with a number." };
  return { kind: "sale", customer, lines, unknown };
}
function run(text) {
  document.getElementById("heard").textContent = text ? "Heard: “" + text + "”" : "";
  document.getElementById("draft").value = text;
  const parsed = parseCommand(text);
  preview = null;
  paintPreview();
  if (parsed.kind === "sale") {
    preview = parsed;
    const total = parsed.lines.reduce((s, l) => s + l.qty * l.product.price, 0);
    const msg = "Check this: " + parsed.customer.name + ", " + inr(total) + ". Confirm to save.";
    setNote(msg);
    setWarn(parsed.unknown.length ? "Skipped unknown items: " + parsed.unknown.join(", ") : "");
    speak(msg);
    paintPreview();
    return;
  }
  const msg = parsed.kind === "query" ? parsed.answer : parsed.message;
  setNote(msg);
  setWarn(parsed.kind === "clarify" ? msg : "");
  speak(msg);
}
function confirmSale() {
  if (!preview) return;
  for (const line of preview.lines) {
    const live = shop.products.find((p) => p.id === line.product.id);
    if (live.stock < line.qty) {
      const msg = "Not enough " + live.name + ". Only " + live.stock + " left.";
      setWarn(msg); speak(msg); return;
    }
  }
  let total = 0;
  const savedLines = preview.lines.map((line) => {
    const live = shop.products.find((p) => p.id === line.product.id);
    live.stock -= line.qty;
    total += line.qty * live.price;
    return { name: live.name, qty: line.qty, price: live.price };
  });
  const customer = shop.customers.find((c) => c.id === preview.customer.id);
  customer.balance += total;
  shop.txs.unshift({ id: String(Date.now()), at: Date.now(), customerName: customer.name, lines: savedLines, total });
  save();
  preview = null;
  const msg = "Saved. " + customer.name + " now owes " + inr(customer.balance) + ".";
  setNote(msg); setWarn(""); speak(msg);
  paintPreview(); paint();
}
function paintPreview() {
  const el = document.getElementById("preview");
  if (!preview) { el.classList.add("hide"); el.innerHTML = ""; return; }
  const total = preview.lines.reduce((s, l) => s + l.qty * l.product.price, 0);
  el.classList.remove("hide");
  el.innerHTML = "<h3 style='margin:0 0 6px;color:#0b3a82'>Confirm before saving</h3><strong>" + preview.customer.name + "</strong><ul>" +
    preview.lines.map((l) => "<li><span>" + l.qty + " × " + l.product.name + "</span><span>" + inr(l.qty * l.product.price) + "</span></li>").join("") +
    "</ul><div class='between'><b>New credit</b><b>" + inr(total) + "</b></div><div class='label'>Balance becomes " + inr(preview.customer.balance + total) + "</div>" +
    "<div class='row'><button class='ok' id='yes' type='button'>Confirm</button><button class='no' id='no' type='button'>Cancel</button></div>";
  document.getElementById("yes").onclick = confirmSale;
  document.getElementById("no").onclick = () => { preview = null; paintPreview(); };
}
function paint() {
  document.getElementById("home").innerHTML = "<div class='grid'>" +
    stat("Today's credit", inr(todaySales())) + stat("Pending credit", inr(shop.customers.reduce((s,c)=>s+c.balance,0))) +
    stat("Customers", shop.customers.length) + stat("Products", shop.products.length) +
    "</div><div class='box' style='margin:0 14px'><div class='label'>Recent</div>" +
    (shop.txs.length ? "<ul>" + shop.txs.slice(0,6).map((t) => "<li><span>" + t.customerName + "<br><small>" + t.lines.map((l)=>l.qty+" "+l.name).join(", ") + "</small></span><b>" + inr(t.total) + "</b></li>").join("") + "</ul>" : "<p class='label'>No sales yet. Use Voice.</p>") +
    "</div>";
  document.getElementById("people").innerHTML = "<div class='list'>" + shop.customers.map((c) => "<article><div class='between'><h2 style='margin:0'>" + c.name + "</h2><b style='color:#0b3a82'>" + inr(c.balance) + "</b></div><div class='label'>Outstanding credit</div></article>").join("") + "</div>";
  document.getElementById("stock").innerHTML = "<div class='list'>" + shop.products.map((p) => "<article><div class='between'><h2 style='margin:0'>" + p.name + "</h2><b" + (p.stock<=10?" style='color:#dc2626'":"") + ">" + p.stock + " left</b></div><div class='label'>" + inr(p.price) + " each" + (p.stock<=10?" · low stock":"") + "</div></article>").join("") +
    "<button class='no' id='reset' type='button'>Reset sample shop</button></div>";
  const reset = document.getElementById("reset");
  if (reset) reset.onclick = () => { shop = structuredClone(SEED); save(); preview = null; setNote("Sample shop restored."); paint(); paintPreview(); };
}
function stat(label, value) { return "<div class='card'><div class='label'>" + label + "</div><div class='big'>" + value + "</div></div>"; }
function show(tab) {
  ["home","voice","people","stock"].forEach((id) => document.getElementById(id).classList.toggle("hide", id !== tab));
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
}
document.getElementById("chips").innerHTML = EXAMPLES.map((q) => "<button type='button'>" + q + "</button>").join("");
document.getElementById("chips").onclick = (e) => { if (e.target.tagName === "BUTTON") run(e.target.textContent); };
document.getElementById("form").onsubmit = (e) => { e.preventDefault(); run(document.getElementById("draft").value.trim()); };
document.querySelector("nav").onclick = (e) => { if (e.target.dataset.tab) show(e.target.dataset.tab); };
document.getElementById("mic").onclick = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const btn = document.getElementById("mic");
  if (!SR) { setWarn("This browser has no microphone speech. Type the sentence instead."); return; }
  const rec = new SR();
  rec.lang = "en-IN";
  rec.onstart = () => { btn.classList.add("on"); btn.textContent = "Listening…"; };
  rec.onend = () => { btn.classList.remove("on"); btn.textContent = "Speak"; };
  rec.onerror = () => { setWarn("Mic blocked or unavailable. Type the sentence below."); };
  rec.onresult = (ev) => run(ev.results[0][0].transcript || "");
  rec.start();
};
paint();
</script>
</body>
</html>`;

app.get("/", (_req, res) => {
  res.type("html").send(html);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("VoiceDukaan listening on " + PORT);
});
