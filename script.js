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

/* ===== GALLERY =====
   LocalStorage is private to ONE browser: visitors will not see your uploads.
   For a public gallery, replace load/save with:
   - Supabase: storage.from('gallery').upload(), then insert title/category/url in a table
   - Firebase: Storage for images + Firestore for details
   - Cloudinary: upload widget, store the returned secure_url in a database
   Protect uploads with login and server-side rules (a hidden button is not security). */
let photos = load("nox-photos", []);
function renderPhotos() {
  const g = $("#gallery-grid");
  g.textContent = photos.length ? "" : "No photos yet. Upload your first FPS proof or HUD.";
  photos.forEach(p => { // textContent keeps user text from running as HTML
    const f = document.createElement("figure"), img = new Image(), cap = document.createElement("figcaption"),
          del = document.createElement("button"), t = document.createElement("strong"), s = document.createElement("small");
    img.src = p.src; img.alt = p.title; img.tabIndex = 0;
    t.textContent = p.title; s.textContent = " " + p.cat; del.textContent = "Delete";
    img.onclick = img.onkeydown = e => {
      if (e.key && e.key !== "Enter") return;
      $("#big").src = p.src; $("#big").alt = p.title;
      $("#big-title").textContent = p.title; $("#big-desc").textContent = p.desc;
      $("#box").showModal();
    };
    del.onclick = () => { photos = photos.filter(x => x !== p); save("nox-photos", photos); renderPhotos(); };
    cap.append(del, t, s); f.append(img, cap); g.append(f);
  });
}
/* Read with FileReader, then shrink so LocalStorage (about 5 MB) lasts longer */
const shrink = file => new Promise((ok, fail) => {
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = img.width * k; c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      ok(c.toDataURL("image/jpeg", .8));
    };
    img.onerror = fail; img.src = r.result;
  };
  r.onerror = fail; r.readAsDataURL(file);
});
$("#form").onsubmit = async e => {
  e.preventDefault();
  try {
    const src = await shrink($("#file").files[0]);
    photos.unshift({ src, title: $("#title").value, cat: $("#cat").value, desc: $("#desc").value });
    const stored = save("nox-photos", photos);
    renderPhotos(); e.target.reset(); $("#msg").textContent = "";
    if (stored) $("#upload").close();
    else $("#msg").textContent = "Shown for this visit only: storage is full or blocked.";
  } catch { $("#msg").textContent = "Could not read that image. Try a JPG or PNG."; }
};

/* ===== UI ===== */
document.addEventListener("click", e => {
  const d = e.target.dataset;
  if (d.filter) { filter = d.filter; renderItems(); }
  if (d.go) { filter = d.go; renderItems(); $("#free").scrollIntoView(); }
  if (d.dl) download(ITEMS[d.dl], d.n);
  if ("close" in d) e.target.closest("dialog").close();
});
$("#open-upload").onclick = () => $("#upload").showModal();
$("#menu").onclick = () => $("#links").classList.toggle("open");
$("#links").onclick = () => $("#links").classList.remove("open");

const io = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && x.target.classList.add("show")));
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

/* Rising red particles */
const cv = $("#fx"), cx = cv.getContext("2d");
const dots = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: 12 + Math.random() * 20 })); // v = pixels per second
let last = 0;
(function draw(now = 0) {
  if (cv.width !== cv.clientWidth || cv.height !== cv.clientHeight) { cv.width = cv.clientWidth; cv.height = cv.clientHeight; }
  const dt = Math.min((now - last) / 1000, 0.05); last = now;
  cx.clearRect(0, 0, cv.width, cv.height); cx.fillStyle = "#ff1e1e";
  dots.forEach(p => { p.y = (p.y - p.v * dt / cv.height + 1) % 1; cx.fillRect(p.x * cv.width, p.y * cv.height, 2.5, 2.5); });
  requestAnimationFrame(draw);
})();

renderItems(); renderPhotos();

/* ===== Phonk music ===== */
const music = $("#music"), soundBtn = $("#sound"), VOLUME = 0.35; // 0 to 1
let fade;
function syncSound() {
  const on = !music.paused;
  soundBtn.classList.toggle("playing", on);
  soundBtn.setAttribute("aria-label", on ? "Mute music" : "Play music");
  $("#sound-label").textContent = on ? "Mute" : "Unmute";
}
function playMusic() {
  clearInterval(fade);
  music.volume = 0;
  music.play().then(() => {
    fade = setInterval(() => { // smooth fade in
      music.volume = Math.min(VOLUME, music.volume + 0.02);
      if (music.volume >= VOLUME) clearInterval(fade);
    }, 80);
  }).catch(syncSound);
}
music.onplay = music.onpause = syncSound;
soundBtn.onclick = () => music.paused ? playMusic() : music.pause();
$("#enter").showModal();
document.querySelectorAll("[data-enter]").forEach(b => b.onclick = () => {
  if (b.dataset.enter === "sound") playMusic();
  $("#enter").close();
});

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

/* Retry the background video after the first click, if autoplay was blocked */
addEventListener("click", () => $("#bg").play().catch(() => {}), { once: true });
