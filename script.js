const $ = s => document.querySelector(s);

/* ===== EDIT YOUR LINKS HERE ===== */
const SOCIAL = {
  discord: "https://discord.gg/3MmjZRgj2",
  discord2: "https://discord.gg/9sYvZR9nx",
  youtube: "https://www.youtube.com/@noxyt-v3w",
  instagram: "https://www.instagram.com/aditya.gg13",
  guns: "https://guns.lol/aditya.gg13"
};
for (const [key, url] of Object.entries(SOCIAL)) {
  const sel = "." + (key === "discord" ? "discord1" : key);
  document.querySelectorAll(sel).forEach(el => Object.assign(el, { href: url, target: "_blank", rel: "noopener" }));
}

/* Safe storage: falls back to memory if LocalStorage is blocked */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

/* ===== DOWNLOADS (add your own files here) =====
   Put the file in a "files" folder next to index.html, then add a line like:
   { name:"My Pack", cat:"Configs", file:"my-pack.zip", url:"files/my-pack.zip", desc:"Short text" }, */
const ITEMS = [
 { name:"Temp Cleaner", cat:"Tools", file:"temp-cleaner.bat", desc:"Deletes files in your user temp folder. Close other apps first.",
   body:String.raw`@echo off
if not defined TEMP exit /b
echo This deletes files in "%TEMP%".
pause
del /f /s /q "%TEMP%\*" 2>nul
for /d %%D in ("%TEMP%\*") do rd /s /q "%%D" 2>nul
echo Done.
pause` },
 { name:"DNS Flush", cat:"Tools", file:"dns-flush.bat", desc:"Clears the DNS cache. Helps with lookup errors, not in-game ping.",
   body:`@echo off
ipconfig /flushdns
pause` },
 { name:"High Performance Plan", cat:"Tweaks", file:"high-performance.bat", desc:"Switches Windows to the High Performance power plan.",
   body:`@echo off
powercfg /setactive SCHEME_MIN && echo High Performance is on. || echo This PC does not offer that plan.
pause` },
 { name:"Mouse Settings", cat:"Tweaks", desc:"Turn mouse acceleration off, or restore the Windows default. Sign out to apply.", files:[
   { label:"Acceleration Off", file:"mouse-accel-off.reg", body:`Windows Registry Editor Version 5.00

[HKEY_CURRENT_USER\\Control Panel\\Mouse]
"MouseSpeed"="0"
"MouseThreshold1"="0"
"MouseThreshold2"="0"` },
   { label:"Restore Default", file:"mouse-restore.reg", body:`Windows Registry Editor Version 5.00

[HKEY_CURRENT_USER\\Control Panel\\Mouse]
"MouseSpeed"="1"
"MouseThreshold1"="6"
"MouseThreshold2"="10"` }
 ]},
 { name:"BlueStacks / MSI Settings", cat:"Emulators", file:"emulator-settings.txt", desc:"Starting settings and high-FPS steps.",
   body:`Starting point (adjust for your PC)
- Turn on virtualization in BIOS
- CPU: 4 cores. RAM: 4 GB (if the PC has 8 GB or more)
- Performance mode: High performance
- Resolution: 1600x900, 240 DPI
- Enable high frame rate, then pick the highest FPS that stays stable
- Try both OpenGL and DirectX and keep the smoother one
- Update your graphics driver` },
 { name:"Sensitivity & HUD Guide", cat:"Configs", file:"ff-sensitivity-hud.txt", desc:"A step-by-step way to find your own sensitivity.",
   body:`Sensitivity
1. Keep one mouse DPI (800 is a good start)
2. Start General high, scopes a little lower
3. In training, overshooting: lower by 5. Falling short: raise by 5
4. Change one slider at a time

HUD
- Keep fire, jump, crouch and gloo wall on easy keys
- Keep the screen centre clear
- Save a backup of your layout` }
];

let counts = load("nox-counts", {}), filter = "All";
function renderItems() {
  $("#filters").innerHTML = ["All","Emulators","Tweaks","Configs","Tools"]
    .map(c => `<button class="btn ${c === filter ? "on" : ""}" data-filter="${c}">${c}</button>`).join("");
  $("#items").innerHTML = ITEMS.map((x, i) => filter !== "All" && x.cat !== filter ? "" :
    `<article class="card"><span class="tag">FREE</span><h3>${x.name}</h3><p>${x.desc}</p><small>${counts[x.name] || 0} downloads</small><div class="row">${(x.files || [x]).map((f, j) => `<button class="btn" data-dl="${i}" data-n="${j}">${f.label || "Download"}</button>`).join("")}</div></article>`).join("");
}
function download(item, n) {
  const { file, body, url } = (item.files || [item])[n];
  const a = document.createElement("a");
  a.href = url || URL.createObjectURL(new Blob([body.replace(/\n/g, "\r\n")])); // url = your uploaded file
  a.download = file;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  counts[item.name] = (counts[item.name] || 0) + 1;
  save("nox-counts", counts); renderItems();
}

/* ===== UI ===== */
document.addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.filter) { filter = d.filter; renderItems(); }
  if (d.go) { filter = d.go; renderItems(); location.hash = "free"; }
  if (d.dl) download(ITEMS[d.dl], d.n);
  if ("close" in d) e.target.closest("dialog").close();
});
$("#menu").onclick = () => $("#links").classList.toggle("open");
$("#links").onclick = () => $("#links").classList.remove("open");

/* ===== Connected particles ===== */
const cv = $("#fx"), cx = cv.getContext("2d");
const dots = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), a: Math.random() - .5, b: Math.random() - .5 }));
let last = 0;
(function draw(now = 0) {
  if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  const dt = Math.min((now - last) / 1000, .05); last = now;
  cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = "#ffffff77";
  dots.forEach((p, i) => {
    p.x = (p.x + p.a * 30 * dt / cv.width + 1) % 1; p.y = (p.y + p.b * 30 * dt / cv.height + 1) % 1;
    const x = p.x * cv.width, y = p.y * cv.height;
    cx.beginPath(); cx.arc(x, y, 2, 0, 7); cx.fill();
    dots.slice(i + 1).forEach(q => {
      const d = Math.hypot(x - q.x * cv.width, y - q.y * cv.height);
      if (d < 110) { cx.strokeStyle = `rgba(255,80,90,${.25 * (1 - d / 110)})`; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(q.x * cv.width, q.y * cv.height); cx.stroke(); }
    });
  });
  requestAnimationFrame(draw);
})();

/* ===== Phonk player: add songs here ===== */
const SONGS = [
  ["Parano (Slowed)", "phonk1.mp3"], ["Luz Roja", "phonk2.mp3"], ["Matadora", "phonk3.mp3"],
  ["Mente Má", "phonk4.mp3"], ["Rayelo", "phonk5.mp3"], ["Базовый минимум", "phonk6.mp3"]
];
const music = $("#music"), soundBtn = $("#sound"), track = $("#track");
music.volume = 0.35;
SONGS.forEach(([name], i) => track.add(new Option(name, i)));
track.value = SONGS[load("nox-track", 0)] ? load("nox-track", 0) : 0;
function setTrack(i, play) {
  track.value = i; music.src = SONGS[i][1]; save("nox-track", i);
  if (play) music.play().catch(() => {});
}
function syncSound() {
  soundBtn.classList.toggle("playing", !music.paused);
  soundBtn.setAttribute("aria-label", music.paused ? "Play music" : "Mute music");
  $("#sound-label").textContent = music.paused ? "Unmute" : "Mute";
}
const next = () => setTrack((+track.value + 1) % SONGS.length, true);
setTrack(+track.value, false);
music.onplay = music.onpause = syncSound;
music.onended = next;
$("#next").onclick = next;
track.onchange = () => setTrack(+track.value, true);
soundBtn.onclick = () => music.paused ? music.play() : music.pause();
$("#enter").showModal();
$("#enter").onclose = () => { music.play().catch(() => {}); $("#bg").play().catch(() => {}); };
$("[data-enter]").onclick = () => $("#enter").close();

/* ===== Card spotlight + scroll bar ===== */
document.addEventListener("pointermove", e => {
  const c = e.target.closest(".card");
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty("--x", e.clientX - r.left + "px");
  c.style.setProperty("--y", e.clientY - r.top + "px");
});
addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#bar").style.transform = `scaleX(${max ? scrollY / max : 0})`;
}, { passive: true });

/* ===== Profile card: typing bio + 3D tilt ===== */
const WORDS = ["Optimizer", "Paid Emulator", "Customizer", "Server Maker"];
let w = 0, n = 0, step = 1;
(function type() {
  n += step;
  $("#type").textContent = WORDS[w].slice(0, n);
  let wait = step > 0 ? 110 : 50;
  if (n === WORDS[w].length) { step = -1; wait = 1500; }
  else if (n === 0) { step = 1; w = (w + 1) % WORDS.length; }
  setTimeout(type, wait);
})();
const card = $("#profile");
card.onpointermove = e => {
  if (e.pointerType !== "mouse") return;
  const r = card.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  card.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
};
card.onpointerleave = () => card.style.transform = "";


/* ===== Pages: only the chosen section is visible ===== */
function route() {
  const id = location.hash.slice(1);
  const page = document.querySelector(`[data-page="${id}"]`) ? id : "home";
  document.querySelectorAll(".page").forEach(s => s.classList.toggle("show", s.dataset.page === page));
  document.querySelectorAll("#links a").forEach(a => a.classList.toggle("on", a.hash === "#" + page));
  scrollTo(0, 0);
}
addEventListener("hashchange", route); route();

/* ===== Sensi Pro (starting values on the 0-200 scale) ===== */
function sensi() {
  const dev = $("#s-dev").value, pc = dev === "0", feel = +$("#s-feel").value;
  const names = ["General", "Red Dot", "2x Scope", "4x Scope", "Sniper Scope", "Free Look"];
  let rows;
  if (pc) { // emulator: in-game sliders at 0, aim is set by the keymapping X / Y
    const [x, y] = { low: [0.65, 0.95], med: [1, 1.7], high: [2.65, 2.5] }[$("#s-level").value];
    const dpi = Math.min(6400, Math.max(200, +$("#s-dpi").value || 800)), k = 800 / dpi;
    rows = [["Mouse DPI", dpi], ["X sensitivity", (x * k).toFixed(2)], ["Y sensitivity", (y * k * (1 + feel / 100)).toFixed(2)], ["Tweaks", 16450], ...names.map(n => [n, 0])];
  } else {
    const add = +dev + +$("#s-style").value + feel;
    rows = [160, 145, 135, 125, 80, 110].map((v, i) => [names[i], Math.max(0, Math.min(200, v + add))]);
  }
  $("#s-level").parentElement.hidden = $("#s-dpi").parentElement.hidden = !pc;
  $("#s-style").parentElement.hidden = pc;
  $("#s-out").innerHTML = rows.map(([n, v]) => `<div><span>${n}</span><b>${v}</b></div>`).join("");
}
["#s-dev", "#s-style", "#s-feel", "#s-level", "#s-dpi"].forEach(s => $(s).oninput = sensi); sensi();
$("#s-copy").onclick = e => navigator.clipboard.writeText([...$("#s-out").children].map(d => d.firstChild.textContent + ": " + d.lastChild.textContent).join("\n"))
  .then(() => e.target.textContent = "Copied", () => e.target.textContent = "Could not copy");

/* ===== Cursor dot + ring ===== */
let mx = 0, my = 0, rx = 0, ry = 0;
addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  document.body.classList.add("mouse");
  mx = e.clientX; my = e.clientY;
  $("#dot").style.translate = `${mx}px ${my}px`;
  $("#ring").classList.toggle("big", !!e.target.closest("a,button,select"));
});
(function follow() {
  rx += (mx - rx) * .15; ry += (my - ry) * .15;
  $("#ring").style.translate = `${rx}px ${ry}px`;
  requestAnimationFrame(follow);
})();

/* ===== Live wallpapers ===== */
const wall = $("#wall");
function setWall(name) {
  const v = $("#bg");
  if (!v.src.endsWith(name + ".mp4")) { v.poster = name === "bg" ? "bg.jpg" : ""; v.src = name + ".mp4"; v.play().catch(() => {}); }
  wall.value = name; save("nox-wall", name);
}
wall.onchange = () => setWall(wall.value);
setWall(load("nox-wall", "bg") === "bg2" ? "bg2" : "bg");
