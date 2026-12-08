(() => {
  "use strict";

  const API = "https://oqqkbvfsyglarrzqsaii.supabase.co/functions/v1/class-chat";
  const state = { token: null, user: null, rooms: [], room: null, timer: null, sending: false };
  const $ = id => document.getElementById(id);

  const css = document.createElement("style");
  css.textContent = `
    #cchat-launch{position:fixed;z-index:1200;right:16px;bottom:82px;background:#1d4ed8;color:#fff;border:0;border-radius:30px;padding:12px 20px;font:inherit;font-weight:bold;cursor:pointer;display:none;box-shadow:0 5px 20px #0003}
    #cchat-layer{position:fixed;inset:0;z-index:1201;background:#0008;display:none;align-items:center;justify-content:center;padding:12px}
    #cchat-layer.open{display:flex}
    #cchat-panel{width:min(560px,100%);height:min(760px,92dvh);background:var(--card,#fff);color:var(--tx,#172033);border-radius:18px;overflow:hidden;display:flex;flex-direction:column;font-family:Vazirmatn,Tahoma,sans-serif}
    #cchat-head{background:var(--pri,#1d4ed8);color:#fff;padding:13px;display:flex;align-items:center;gap:10px}
    #cchat-head strong{flex:1}#cchat-head button{background:transparent;color:#fff;border:1px solid #ffffff88;padding:6px 10px;border-radius:7px;cursor:pointer}
    #cchat-content{flex:1;min-height:0;display:flex;flex-direction:column}
    #cchat-login{padding:18px;overflow:auto}#cchat-login p{font-size:13px;line-height:1.8;color:var(--mut,#777)}
    #cchat-login label{display:block;margin:12px 0 5px;font-size:13px}
    #cchat-login input{box-sizing:border-box;width:100%;padding:11px;border:1px solid var(--bd,#ccc);border-radius:8px;background:var(--bg,#f5f6fa);color:var(--tx,#172033);font:inherit}
    #cchat-login button,#cchat-send{background:var(--pri,#1d4ed8);color:#fff;border:0;padding:10px 16px;border-radius:8px;cursor:pointer;font:inherit}
    #cchat-error{color:#b91c1c;margin-top:10px;font-size:13px;white-space:pre-wrap}
    #cchat-rooms{display:none;overflow:auto;padding:12px;flex:1}
    .cchat-room{width:100%;text-align:right;padding:12px;margin-bottom:8px;border:1px solid var(--bd,#ddd);border-radius:10px;background:var(--bg,#f5f6fa);color:var(--tx,#172033);cursor:pointer;font:inherit}
    .cchat-room small{display:block;color:var(--mut,#777);margin-top:5px}
    #cchat-roomview{display:none;flex:1;min-height:0;flex-direction:column}
    #cchat-toolbar{display:flex;gap:7px;align-items:center;padding:9px;border-bottom:1px solid var(--bd,#ddd)}
    #cchat-toolbar button{padding:7px;border:1px solid var(--bd,#ddd);border-radius:7px;background:transparent;color:inherit;cursor:pointer}
    #cchat-roomtitle{flex:1;font-size:13px;font-weight:bold}
    #cchat-messages{flex:1;min-height:0;overflow-y:auto;padding:12px;background:var(--bg,#f5f6fa);display:flex;flex-direction:column;gap:9px}
    .cchat-msg{max-width:88%;align-self:flex-start;background:var(--card,#fff);border:1px solid var(--bd,#ddd);border-radius:12px;padding:9px 11px;overflow-wrap:anywhere;font-size:13px;line-height:1.8}
    .cchat-msg.mine{align-self:flex-end;background:#dbeafe;color:#172033}
    .cchat-meta{font-size:11px;color:var(--mut,#777);margin-bottom:4px}
    .cchat-msg a{display:block;margin-top:5px;color:var(--pri,#1d4ed8);word-break:break-all}
    #cchat-compose{display:flex;gap:7px;padding:9px;border-top:1px solid var(--bd,#ddd);align-items:flex-end}
    #cchat-text{flex:1;min-width:0;resize:vertical;max-height:110px;padding:9px;border:1px solid var(--bd,#ccc);border-radius:8px;background:var(--bg,#fff);color:var(--tx,#172033);font:inherit}
    #cchat-file{display:none}#cchat-attach{cursor:pointer;padding:8px;border:1px solid var(--bd,#ddd);border-radius:8px}
    #cchat-filelabel{font-size:11px;color:var(--mut,#777);padding:4px 10px}
    #cchat-members{display:none;padding:10px;font-size:12px;border-bottom:1px solid var(--bd,#ddd)}
    #cchat-foot{padding:5px;text-align:center;font-size:10px;color:var(--mut,#777)}
    @media(max-width:600px){#cchat-layer{padding:0}#cchat-panel{width:100%;height:100dvh;border-radius:0}}
  `;
  document.head.appendChild(css);

  const launch = document.createElement("button");
  launch.id = "cchat-launch";
  launch.type = "button";
  launch.textContent = "گفتگوی کلاسی";
  document.body.appendChild(launch);

  const layer = document.createElement("div");
  layer.id = "cchat-layer";
  layer.innerHTML = `
    <section id="cchat-panel" role="dialog" aria-modal="true" aria-label="گفتگوی کلاسی">
      <header id="cchat-head"><strong>گفتگوی کلاسی</strong><span id="cchat-status"></span><button id="cchat-close" type="button">بستن</button></header>
      <div id="cchat-content">
        <form id="cchat-login">
          <b>ورود به گفتگوی کلاس</b>
          <p>با نام کاربری و رمز عبور حساب فعال استاد یا دانشجویی وارد شوید. این ورود جدا از ورود اصلی برنامه است.</p>
          <label for="cchat-user">نام کاربری</label><input id="cchat-user" autocomplete="username" autocapitalize="off" required>
          <label for="cchat-pass">رمز عبور</label><input id="cchat-pass" type="password" autocomplete="current-password" required>
          <button type="submit" style="width:100%;margin-top:15px">ورود</button><div id="cchat-error" role="alert"></div>
        </form>
        <div id="cchat-rooms">
          <div style="display:flex;gap:8px;margin-bottom:12px"><b style="flex:1">گروه‌های کلاس من</b><button id="cchat-reload" type="button">بروزرسانی</button><button id="cchat-logout" type="button">خروج</button></div>
          <div id="cchat-roomlist"></div>
        </div>
        <div id="cchat-roomview">
          <div id="cchat-toolbar"><button id="cchat-back" type="button">گروه‌ها</button><span id="cchat-roomtitle"></span><button id="cchat-membersbtn" type="button">اعضا</button></div>
          <div id="cchat-members"></div><div id="cchat-messages" aria-live="polite"></div><div id="cchat-filelabel"></div>
          <form id="cchat-compose">
            <label id="cchat-attach" for="cchat-file" title="پیوست فایل">＋</label>
            <input id="cchat-file" type="file" accept="image/*,.pdf,.txt,.csv,.zip,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp3,.mp4">
            <textarea id="cchat-text" rows="1" maxlength="4000" placeholder="پیام خود را بنویسید…"></textarea>
            <button id="cchat-send" type="submit">ارسال</button>
          </form>
        </div>
      </div>
      <div id="cchat-foot">حداکثر حجم فایل: ۲۰ مگابایت</div>
    </section>`;
  document.body.appendChild(layer);

  function show(view) {
    $("cchat-login").style.display = view === "login" ? "block" : "none";
    $("cchat-rooms").style.display = view === "rooms" ? "block" : "none";
    $("cchat-roomview").style.display = view === "room" ? "flex" : "none";
  }
  function stopPolling() {
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
  }
  function setError(message) { $("cchat-error").textContent = message || ""; }

  async function api(action, payload = {}, formData = null) {
    const headers = {};
    if (state.token) headers.Authorization = "Bearer " + state.token;
    let body;
    if (formData) body = formData;
    else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify({ action, ...payload });
    }
    const response = await fetch(API, { method: "POST", headers, body, cache: "no-store" });
    let data;
    try { data = await response.json(); }
    catch { throw new Error("پاسخ سرور قابل خواندن نیست."); }
    if (!response.ok) throw new Error(data.error || "خطا در ارتباط با سرور");
    return data;
  }

  async function loadRooms() {
    show("rooms");
    $("cchat-roomlist").textContent = "در حال دریافت گروه‌ها…";
    try {
      const result = await api("rooms");
      state.rooms = result.rooms || [];
      $("cchat-status").textContent = result.user?.name || state.user?.name || "";
      renderRooms();
    } catch (e) { $("cchat-roomlist").textContent = e.message; }
  }

  function renderRooms() {
    const list = $("cchat-roomlist");
    list.replaceChildren();
    if (!state.rooms.length) {
      list.textContent = "گروهی برای حساب کاربری شما پیدا نشد.";
      return;
    }
    state.rooms.forEach(room => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "cchat-room";
      const title = document.createElement("b");
      title.textContent = [room.cls, room.course].filter(Boolean).join(" · ") || "گروه کلاس";
      const detail = document.createElement("small");
      detail.textContent = room.prof ? "استاد: " + room.prof : "";
      button.append(title, detail);
      button.addEventListener("click", () => selectRoom(room));
      list.appendChild(button);
    });
  }

  async function selectRoom(room) {
    state.room = room;
    show("room");
    $("cchat-roomtitle").textContent = [room.cls, room.course].filter(Boolean).join(" · ");
    $("cchat-messages").textContent = "در حال دریافت پیام‌ها…";
    $("cchat-members").style.display = "none";
    await refreshMessages();
    stopPolling();
    state.timer = setInterval(() => {
      if (layer.classList.contains("open") && state.room) refreshMessages(true);
    }, 8000);
  }

  function renderMessage(row) {
    const message = document.createElement("article");
    message.className = "cchat-msg" + (row.sender_id === state.user?.id ? " mine" : "");
    const meta = document.createElement("div");
    meta.className = "cchat-meta";
    const date = row.created_at ? new Date(row.created_at).toLocaleString("fa-IR") : "";
    meta.textContent = (row.sender_name || "عضو کلاس") + (date ? " · " + date : "");
    message.appendChild(meta);
    if (row.content) {
      const content = document.createElement("div");
      content.textContent = row.content;
      message.appendChild(content);
    }
    if (row.file_url) {
      const link = document.createElement("a");
      link.href = row.file_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "📎 " + (row.file_name || "دریافت فایل");
      message.appendChild(link);
    }
    $("cchat-messages").appendChild(message);
  }

  async function refreshMessages(quiet = false) {
    if (!state.room || !state.token) return;
    try {
      const result = await api("messages", { session_id: state.room.id });
      const box = $("cchat-messages");
      const nearBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 100;
      box.replaceChildren();
      (result.messages || []).forEach(renderMessage);
      if (nearBottom || !quiet) box.scrollTop = box.scrollHeight;
    } catch (e) {
      if (!quiet) $("cchat-messages").textContent = e.message;
    }
  }

  $("cchat-login").addEventListener("submit", async event => {
    event.preventDefault();
    setError("");
    const submit = $("cchat-login").querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "در حال ورود…";
    try {
      const result = await api("login", {
        username: $("cchat-user").value.trim(),
        password: $("cchat-pass").value
      });
      state.token = result.token;
      state.user = result.user;
      $("cchat-pass").value = "";
      $("cchat-status").textContent = result.user?.name || "";
      await loadRooms();
    } catch (e) { setError(e.message); }
    finally { submit.disabled = false; submit.textContent = "ورود"; }
  });

  $("cchat-compose").addEventListener("submit", async event => {
    event.preventDefault();
    if (!state.room || state.sending) return;
    const content = $("cchat-text").value.trim();
    const file = $("cchat-file").files[0];
    if (!content && !file) return;
    if (file && file.size > 20 * 1024 * 1024) {
      alert("حداکثر حجم فایل ۲۰ مگابایت است.");
      return;
    }
    state.sending = true;
    $("cchat-send").disabled = true;
    try {
      if (file) {
        const form = new FormData();
        form.append("session_id", state.room.id);
        form.append("content", content);
        form.append("file", file);
        await api("upload", {}, form);
      } else {
        await api("send", { session_id: state.room.id, content });
      }
      $("cchat-text").value = "";
      $("cchat-file").value = "";
      $("cchat-filelabel").textContent = "";
      await refreshMessages();
    } catch (e) { alert(e.message); }
    finally {
      state.sending = false;
      $("cchat-send").disabled = false;
    }
  });

  $("cchat-file").addEventListener("change", () => {
    const file = $("cchat-file").files[0];
    $("cchat-filelabel").textContent = file
      ? file.name + " · " + (file.size / 1048576).toFixed(2) + " MB"
      : "";
  });

  $("cchat-membersbtn").addEventListener("click", async () => {
    const box = $("cchat-members");
    if (box.style.display === "block") { box.style.display = "none"; return; }
    box.style.display = "block";
    box.textContent = "در حال دریافت اعضا…";
    try {
      const result = await api("members", { session_id: state.room.id });
      box.textContent = "اعضا: " + (result.members || []).join("، ");
    } catch (e) { box.textContent = e.message; }
  });

  $("cchat-reload").addEventListener("click", loadRooms);
  $("cchat-back").addEventListener("click", () => {
    state.room = null;
    stopPolling();
    loadRooms();
  });
  $("cchat-logout").addEventListener("click", () => {
    state.token = null;
    state.user = null;
    state.room = null;
    stopPolling();
    show("login");
    $("cchat-status").textContent = "";
  });

  launch.addEventListener("click", () => {
    layer.classList.add("open");
    if (state.token) state.room ? (show("room"), refreshMessages()) : loadRooms();
    else show("login");
  });
  $("cchat-close").addEventListener("click", () => {
    layer.classList.remove("open");
    stopPolling();
  });
  layer.addEventListener("click", event => {
    if (event.target === layer) {
      layer.classList.remove("open");
      stopPolling();
    }
  });
  $("cchat-text").addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      $("cchat-compose").requestSubmit();
    }
  });

  function updateVisibility() {
    launch.style.display = document.body.classList.contains("nologin") ? "none" : "block";
  }
  new MutationObserver(updateVisibility).observe(document.body, {
    attributes: true,
    attributeFilter: ["class"]
  });
  updateVisibility();
})();
