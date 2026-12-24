/* ===== Uploads: everyone can view, only the logged-in admin can upload or delete ===== */
(() => {
  const ready = SUPA.url && SUPA.key, BUCKET = "site";
  let token = sessionStorage.getItem("nox-admin");
  if (ready && token === "local") token = null;

  /* Without Supabase: files are saved in THIS browser only (IndexedDB).
     This login is a convenience, not real security. */
  const hash = t => [...t].reduce((x, c) => Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  const db = new Promise((ok, no) => {
    const r = indexedDB.open("nox-files", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("files", { autoIncrement: true, keyPath: "id" });
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const run = async (mode, fn) => {
    const t = (await db).transaction("files", mode), req = fn(t.objectStore("files"));
    return new Promise((ok, no) => { t.oncomplete = () => ok(req.result); t.onerror = t.onabort = () => no(t.error); });
  };
  const api = (path, opt = {}) => fetch(SUPA.url + path, {
    ...opt, headers: { apikey: SUPA.key, Authorization: "Bearer " + (token || SUPA.key), ...opt.headers }
  }).then(async r => { if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || r.status); return r.json(); });

  const boxes = [...document.querySelectorAll(".uploads")];
  async function show(box) {
    const folder = box.dataset.folder, list = box.querySelector("div");
    try {
      const files = !ready
        ? (await run("readonly", o => o.getAll())).filter(f => f.folder === folder).reverse()
        : await api(`/storage/v1/object/list/${BUCKET}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prefix: folder, limit: 100, sortBy: { column: "created_at", order: "desc" } })
      });
      list.textContent = "";
      files.filter(f => f.id).forEach(f => {
        const path = `${folder}/${encodeURIComponent(f.name)}`;
        const url = ready ? `${SUPA.url}/storage/v1/object/public/${BUCKET}/${path}` : URL.createObjectURL(f.blob);
        const name = f.name.replace(/^\d+-/, "");
        const card = document.createElement("article"); card.className = "card";
        if (/\.(png|jpe?g|webp|gif)$/i.test(name)) {
          const img = new Image(); img.src = url; img.alt = name; img.loading = "lazy"; card.append(img);
        }
        const title = document.createElement("p"); title.textContent = name;
        const dl = document.createElement("a"); dl.className = "btn"; dl.textContent = "Download"; dl.href = ready ? url + "?download=" + encodeURIComponent(name) : url; dl.download = name;
        card.append(title, dl);
        if (token) {
          const del = document.createElement("button"); del.className = "btn"; del.textContent = "Delete";
          del.onclick = () => confirm("Delete " + name + "?") && (ready ? api(`/storage/v1/object/${BUCKET}/${path}`, { method: "DELETE" }) : run("readwrite", o => o.delete(f.id))).then(() => show(box)).catch(fail);
          card.append(del);
        }
        list.append(card);
      });
    } catch (e) { list.textContent = "Could not load files: " + e.message; }
  }
  const fail = e => alert("Failed: " + e.message + ". If you were logged in a while ago, log out and log in again.");

  boxes.forEach(box => {
    const input = box.querySelector("input"), btn = box.querySelector("button");
    btn.onclick = () => token ? input.click() : $("#manage").click(); // not logged in: open login
    input.onchange = async () => {
      btn.disabled = true; btn.textContent = "Uploading...";
      try {
        for (const f of input.files) {
          if (!ready) { await run("readwrite", o => o.add({ folder: box.dataset.folder, name: f.name, blob: f })); continue; }
          const safe = f.name.replace(/[^\w.\-]+/g, "_");
          await api(`/storage/v1/object/${BUCKET}/${box.dataset.folder}/${Date.now()}-${safe}`, {
            method: "POST", headers: { "Content-Type": f.type || "application/octet-stream" }, body: f
          });
        }
      } catch (e) { fail(e); }
      btn.disabled = false; btn.textContent = "⬆ Upload File"; input.value = ""; show(box);
    };
  });

  function refresh() {
    document.body.classList.toggle("admin", !!token);
    $("#manage").textContent = token ? "Logout" : "Manage";
    boxes.forEach(show);
  }
  // Manage button appears on 192.168.100.2, or when the address ends in #manage
  const reveal = () => { if (location.protocol === "file:" || location.hostname === "192.168.100.2" || location.hash === "#manage" || token) {
    $("#manage").hidden = false; document.body.classList.add("owner"); } };
  addEventListener("hashchange", reveal); reveal();

  $("#manage").onclick = () => {
    if (token) { token = null; sessionStorage.removeItem("nox-admin"); return refresh(); }
    $("#login-msg").textContent = ready ? "" : "Local mode: uploads are saved only in this browser.";
    $("#login").showModal();
  };
  $("#login-form").onsubmit = async e => {
    e.preventDefault();
    if (!ready) {
      if (hash($("#email").value.trim().toLowerCase()) !== 1681325283 || hash($("#pass").value) !== 3104317299) return $("#login-msg").textContent = "Wrong email or password.";
      token = "local"; sessionStorage.setItem("nox-admin", token);
      $("#pass").value = ""; $("#login").close(); return refresh();
    }
    try {
      const d = await api("/auth/v1/token?grant_type=password", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: $("#email").value, password: $("#pass").value })
      });
      token = d.access_token; sessionStorage.setItem("nox-admin", token);
      $("#pass").value = ""; $("#login").close(); refresh();
    } catch (err) { $("#login-msg").textContent = err.message; }
  };
  $("#show-pass").onchange = e => $("#pass").type = e.target.checked ? "text" : "password";
  refresh();
})();
