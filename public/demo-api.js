// famops demo backend. Everything runs in this browser tab: no server, no accounts, no real data.
// It answers the same /api calls the real app makes, with made-up sample data saved in localStorage.
(() => {
  const STORE = "famops-demo-v2";
  try { localStorage.setItem("key", "demo"); } catch {}

  const iso = (add = 0) => {
    const d = new Date(); d.setDate(d.getDate() + add);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const stamp = (add = 0, hour = 9) => { const d = new Date(); d.setDate(d.getDate() + add); d.setHours(hour, 0, 0, 0); return d.toISOString(); };

  function seed() {
    const epics = [
      { id: 1, name: "Kitchen refresh", code: "KIT", status: "active", closed_at: null, lane: "work", next_step: "Pick the cabinet paint", needs_from_you: "Approve the quote" },
      { id: 2, name: "Summer road trip", code: "TRP", status: "active", closed_at: null, lane: "work", next_step: "Book the first two nights", needs_from_you: "" },
      { id: 3, name: "School year setup", code: "SCH", status: "active", closed_at: null, lane: "work", next_step: "Order supplies", needs_from_you: "" },
      { id: 4, name: "Garden plan", code: "GRD", status: "active", closed_at: null, lane: "work", next_step: "Sketch the raised beds", needs_from_you: "" },
      { id: 5, name: "Family budget", code: "BUD", status: "active", closed_at: null, lane: "work", next_step: "Review last month's spending", needs_from_you: "Confirm the savings goal" },
      { id: 6, name: "Car care", code: "CAR", status: "paused", closed_at: stamp(-9), lane: "work", next_step: "", needs_from_you: "" }
    ];
    // [epic, title, priority, state, dueOffset, progress, sprint, someday, note]
    const rows = [
      [1, "Choose cabinet paint color", 3, "doing", 1, "doing", 2, 0, "Narrowed it to two samples."],
      [1, "Get a second quote for countertops", 2, "todo", 3, "todo", 2, 0, ""],
      [1, "Measure the pantry shelves", 1, "done", -2, "todo", 2, 0, ""],
      [2, "Book the first two nights", 3, "doing", 2, "doing", 2, 0, "Prefer a place with a kitchen."],
      [2, "Make a packing list", 2, "todo", 4, "todo", 2, 0, ""],
      [2, "Check the tire pressure", 1, "product", 10, "todo", null, 0, ""],
      [3, "Order school supplies", 3, "todo", 2, "todo", 2, 0, ""],
      [3, "Sign the field trip forms", 2, "done", -1, "todo", 2, 0, ""],
      [3, "Set up the homework corner", 1, "product", 12, "todo", null, 0, ""],
      [4, "Sketch the raised beds", 2, "product", 8, "todo", null, 0, "Three beds, south side."],
      [4, "Compare soil delivery prices", 1, "product", 14, "todo", null, 0, ""],
      [4, "Try a small herb planter", 1, "product", null, "todo", null, 1, ""],
      [5, "Review last month's spending", 3, "product", -1, "todo", null, 0, ""],
      [5, "Cancel two unused subscriptions", 2, "product", 5, "todo", null, 0, ""],
      [5, "Set the monthly savings goal", 2, "planned", 6, "todo", null, 0, ""],
      [6, "Schedule the oil change", 2, "product", 9, "todo", null, 0, ""],
      [1, "Replace the cabinet handles", 1, "done", -6, "todo", null, 0, ""],
      [3, "Pick up the uniform order", 2, "done", -4, "todo", null, 0, ""],
      [3, "Return the library books", 2, "todo", 0, "todo", 2, 0, "Due back today."],
      [1, "Call the plumber about the faucet", 3, "doing", 0, "doing", 2, 0, ""],
      [2, "Renew the car registration", 3, "todo", -2, "todo", 2, 0, "Overdue, do this first."],
      [5, "Pay the electric bill", 3, "product", 1, "todo", null, 0, ""],
      [4, "Buy tomato seedlings", 1, "product", 2, "todo", null, 0, ""]
    ];
    const counters = {};
    const backlog = rows.map((r, i) => {
      const [epic_id, title, priority, state, dueOff, progress, sprint_id, someday, notes] = r;
      counters[epic_id] = (counters[epic_id] || 0) + 1;
      return {
        id: i + 1, title, priority, epic_id, state, sprint_id, due: dueOff === null ? null : iso(dueOff), progress,
        done_at: state === "done" ? stamp(dueOff ?? -1) : null, notes: notes || null, someday, on_board: sprint_id ? null : (progress === "doing" ? 1 : null),
        created_at: stamp(-12 + i % 6), updated_at: stamp(-(i % 5)), num: counters[epic_id]
      };
    });
    const appointments = [
      { id: 1, title: "Contractor visit", date: iso(1), time: "10:00", location: "At home", notes: "Walk through the kitchen plan.", epic_id: 1 },
      { id: 2, title: "Parent-teacher night", date: iso(3), time: "18:30", location: "Lincoln Elementary", notes: "", epic_id: 3 },
      { id: 3, title: "Budget check-in", date: iso(5), time: "20:00", location: "", notes: "Fifteen minutes with a coffee.", epic_id: 5 },
      { id: 4, title: "Garden center trip", date: iso(7), time: "09:30", location: "Green Thumb Nursery", notes: "", epic_id: 4 }
    ];
    const sprint = {
      active: { id: 2, open: 1, days: 5, started_at: stamp(-2), name: "Kitchen and trip prep" },
      history: [
        { id: 1, open: null, days: 5, started_at: stamp(-14), ended_at: stamp(-9), name: "School year kickoff",
          went_well: "We finished the forms early.", didnt: "Supplies were ordered too late.", change_next: "Order supplies the first day.",
          done_list: JSON.stringify(["Register for school", "Buy backpacks", "Update emergency contacts"]), returned_list: JSON.stringify(["Set up the homework corner"]) }
      ]
    };
    return { epics, backlog, appointments, sprint, nextId: { backlog: 100, epic: 100, appt: 100, sprint: 3 } };
  }

  let db;
  try { db = JSON.parse(localStorage.getItem(STORE) || "null"); } catch { db = null; }
  if (!db) db = seed();
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(db)); } catch {} };
  const fail = (error, status = 400) => new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json" } });
  const ok = (data = { ok: true }, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
  const epicById = id => db.epics.find(e => e.id === id);
  const view = row => {
    const e = epicById(row.epic_id);
    return { ...row, key: e && row.num ? e.code + "-" + row.num : null, epic: e ? e.name : null, lane: e ? e.lane : null };
  };
  const running = () => db.sprint.active;

  function backlogApi(method, url, body) {
    if (method === "GET") return ok(db.backlog.map(view));
    if (method === "DELETE") {
      const id = Number(url.searchParams.get("id"));
      const before = db.backlog.length;
      db.backlog = db.backlog.filter(r => r.id !== id);
      save();
      return before === db.backlog.length ? fail("Item not found", 404) : ok();
    }
    const old = method === "PATCH" ? db.backlog.find(r => r.id === Number(body.id)) : null;
    if (method === "PATCH" && !old) return fail("Item not found", 404);
    const next = { epic_id: null, state: "product", sprint_id: null, due: null, progress: "todo", ...old };
    for (const k of ["title", "priority", "epic_id", "due"]) if (body[k] !== undefined) next[k] = body[k];
    next.title = String(next.title || "").trim().slice(0, 200);
    if (!next.title) return fail("Title must be 1 to 200 characters");
    if (body.notes !== undefined) next.notes = String(body.notes).trim() || null;
    if (![1, 2, 3].includes(next.priority)) return fail("Priority must be 1, 2 or 3");
    if (!epicById(next.epic_id)) return fail("Pick a project");
    if (body.someday !== undefined) next.someday = body.someday === true ? 1 : 0;
    next.someday = next.due ? 0 : next.someday ? 1 : 0;
    const NEED_DUE = "Add a due date, or mark it as an idea or someday with no date";
    if (!old) {
      if (!next.due && !next.someday) return fail(NEED_DUE);
      const n = db.backlog.filter(r => r.epic_id === next.epic_id).reduce((m, r) => Math.max(m, r.num || 0), 0) + 1;
      const id = db.nextId.backlog++;
      db.backlog.push({ id, title: next.title, priority: next.priority, epic_id: next.epic_id, state: body.state === "planned" ? "planned" : "product", sprint_id: null,
        due: next.due, progress: "todo", done_at: null, notes: next.notes ?? null, someday: next.someday, on_board: null,
        created_at: new Date().toISOString(), updated_at: new Date().toISOString(), num: n });
      save();
      return ok({ ok: true, id }, 201);
    }
    const sprint = running();
    const inSprint = !!sprint && old.sprint_id === sprint.id;
    if (body.status !== undefined) {
      if (!["todo", "doing", "done"].includes(body.status)) return fail("Unknown status");
      if (inSprint) next.state = body.status;
      else {
        next.sprint_id = null;
        next.state = body.status === "done" ? "done" : old.state === "planned" ? "planned" : "product";
        next.progress = body.status === "done" ? "todo" : body.status;
        if (body.status !== "done") next.on_board = 1;
      }
    } else if (body.state !== undefined && body.state !== old.state) {
      if (!["product", "planned", "todo", "doing", "done"].includes(body.state)) return fail("Unknown state");
      if (["todo", "doing"].includes(body.state) && !inSprint) return fail("That item is not in the running sprint");
      if (["product", "planned"].includes(body.state)) next.progress = old.state === "doing" ? "doing" : (old.state === "todo" || old.state === "done") ? "todo" : old.progress;
      next.state = body.state;
      next.sprint_id = inSprint && !["product", "planned"].includes(body.state) ? sprint.id : null;
    }
    if (body.status === undefined && body.state === "product") next.on_board = null;
    if ((body.title !== undefined || body.due !== undefined) && !next.due && !next.someday && next.state !== "done" && next.progress !== "done") return fail(NEED_DUE);
    next.done_at = next.state !== "done" ? null : old.state === "done" ? old.done_at : new Date().toISOString();
    next.updated_at = new Date().toISOString();
    Object.assign(old, next);
    save();
    return ok();
  }

  function epicsApi(method, url, body) {
    if (method === "GET") return ok(db.epics.filter(e => !e.hidden));
    if (method === "POST") {
      const name = String(body.name || "").trim().slice(0, 80);
      if (!name) return fail("Name the project, 1 to 80 characters");
      if (db.epics.some(e => e.name.toLowerCase() === name.toLowerCase())) return fail("You already have that project", 409);
      const code = name.replace(/[^a-z]/gi, "").slice(0, 3).toUpperCase() || "NEW";
      db.epics.push({ id: db.nextId.epic++, name, code, status: "active", closed_at: null, lane: "work", next_step: "", needs_from_you: "" });
      save();
      return ok({ ok: true }, 201);
    }
    if (method === "PATCH") {
      const e = epicById(body.id);
      if (!e) return fail("Unknown project", 404);
      if (body.hidden === false) { delete e.hidden; save(); return ok(); }
      let touched = false;
      for (const f of ["next_step", "needs_from_you"]) if (Object.hasOwn(body, f)) { e[f] = String(body[f] ?? "").trim(); touched = true; }
      if (!touched) {
        if (typeof body.closed !== "boolean") return fail("Pick a project");
        e.status = body.closed ? "paused" : "active";
        e.closed_at = body.closed ? new Date().toISOString() : null;
      }
      save();
      return ok();
    }
    return fail("Method not allowed", 405);
  }

  function apptApi(method, url, body) {
    if (method === "GET") return ok(db.appointments.map(a => ({ ...a, epic: epicById(a.epic_id)?.name || null })).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)));
    if (method === "DELETE") {
      const id = Number(url.searchParams.get("id"));
      db.appointments = db.appointments.filter(a => a.id !== id);
      save();
      return ok();
    }
    const title = String(body.title || "").trim().slice(0, 200);
    if (!title) return fail("What is it? 1 to 200 characters");
    if (!body.date || !body.time) return fail("An appointment needs a date and a time");
    const row = { title, date: body.date, time: body.time, location: String(body.location || "").slice(0, 200), notes: String(body.notes || "").slice(0, 2000), epic_id: body.epic_id ?? null };
    if (method === "POST") { db.appointments.push({ id: db.nextId.appt++, ...row }); save(); return ok({ ok: true }, 201); }
    const a = db.appointments.find(x => x.id === Number(body.id));
    if (!a) return fail("Appointment not found", 404);
    Object.assign(a, row);
    save();
    return ok();
  }

  function sprintApi(method, url, body) {
    const active = running();
    if (method === "GET") return ok({ active, history: [...db.sprint.history].sort((a, b) => b.id - a.id) });
    const now = new Date().toISOString();
    if (method === "POST" && body.finished) return fail("Not available in the demo.");
    if (method === "POST") {
      if (active) return fail("A sprint is already running", 409);
      if (!(body.days >= 3 && body.days <= 7)) return fail("Sprint length must be 3 to 7 days");
      const ids = [...new Set(Array.isArray(body.ids) ? body.ids : [])];
      if (!ids.length) return fail("Tick at least one item");
      const rows = db.backlog.filter(r => ids.includes(r.id) && ["product", "planned"].includes(r.state));
      if (rows.length !== ids.length) return fail("Some of those items changed. Reload and tick them again.", 409);
      if (rows.some(r => !r.due)) return fail("Give every item a due date before it goes into a sprint");
      const id = db.nextId.sprint++;
      db.sprint.active = { id, open: 1, days: body.days, started_at: now, name: String(body.name || "").trim().slice(0, 80) || "New sprint" };
      for (const r of rows) { r.state = r.progress; r.on_board = null; r.sprint_id = id; }
      save();
      return ok({ ok: true }, 201);
    }
    if (method === "PATCH" && body.name !== undefined) {
      const name = String(body.name).trim().slice(0, 80);
      if (!name) return fail("Type a name, 80 characters at most");
      const s = active && active.id === body.id ? active : db.sprint.history.find(h => h.id === body.id);
      if (!s) return fail("Sprint not found", 404);
      s.name = name; save(); return ok();
    }
    if (!active) return fail("No sprint is running", 409);
    if (method === "PATCH" && body.add !== undefined) {
      const ids = [...new Set(Array.isArray(body.add) ? body.add : [])];
      const rows = db.backlog.filter(r => ids.includes(r.id) && ["product", "planned"].includes(r.state));
      if (!ids.length || rows.length !== ids.length) return fail("Some of those items changed. Ask again.", 409);
      if (rows.some(r => !r.due)) return fail("Give every item a due date before it goes into a sprint");
      for (const r of rows) { r.state = r.progress; r.on_board = null; r.sprint_id = active.id; r.updated_at = now; }
      save(); return ok();
    }
    if (method === "PATCH") {
      if (!(body.days >= 3 && body.days <= 7)) return fail("Sprint length must be 3 to 7 days");
      active.days = body.days; save(); return ok();
    }
    if (method === "PUT") {
      const retro = [body.went_well, body.didnt, body.change_next].map(v => String(v || "").trim());
      if (retro.some(v => !v)) return fail("Answer all three retrospective questions");
      const mine = db.backlog.filter(r => r.sprint_id === active.id);
      db.sprint.history.push({ ...active, open: null, ended_at: now, went_well: retro[0], didnt: retro[1], change_next: retro[2],
        done_list: JSON.stringify(mine.filter(r => r.state === "done").map(r => r.title)),
        returned_list: JSON.stringify(mine.filter(r => r.state !== "done").map(r => r.title)) });
      for (const r of mine) if (r.state !== "done") { r.progress = r.state; r.state = "product"; r.sprint_id = null; }
      db.sprint.active = null;
      save();
      return ok({ ok: true, id: active.id });
    }
    return fail("Method not allowed", 405);
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const raw = typeof input === "string" ? input : input.url;
    const url = new URL(raw, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith("/api/")) return realFetch(input, init);
    const method = (init.method || "GET").toUpperCase();
    let body = {};
    try { body = init.body ? JSON.parse(init.body) : {}; } catch {}
    switch (url.pathname) {
      case "/api/epics": return epicsApi(method, url, body);
      case "/api/backlog": return backlogApi(method, url, body);
      case "/api/sprint": return sprintApi(method, url, body);
      case "/api/appointments": return apptApi(method, url, body);
      case "/api/items": return ok([]);
      default: return fail("Not available in the demo.", 404);
    }
  };

  addEventListener("click", event => {
    if (event.target.closest("#resetDemo")) {
      try { localStorage.removeItem(STORE); } catch {}
      location.reload();
    }
  });
})();
