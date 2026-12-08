(() => {
  const PRIORITY = [[3, "3 - Critical"], [2, "2 - Medium"], [1, "1 - Low"]];
  const STATE = { product: "Product backlog", planned: "Sprint backlog", todo: "To do", doing: "Doing", done: "Done" };
  const LIMIT = 3;
  const statusOf = r => ["todo", "doing", "done"].includes(r.state) ? r.state : r.progress;
  const wouldExceedDoingLimit = (rows, id, limit = LIMIT) => {
    const item = rows.find(r => r.id === id);
    return !!item && statusOf(item) !== "doing" && rows.filter(r => r.id !== id && statusOf(r) === "doing").length >= limit;
  };
  const createApi = ({ getKey, setKey, onUnauthorized, storage = localStorage }) => async (opts = {}, path) => {
    const key = getKey();
    if (!key) {
      onUnauthorized();
      throw new Error("Enter your passcode.");
    }
    const res = await fetch(path, {
      ...opts,
      headers: {
        authorization: "Bearer " + encodeURIComponent(key),
        ...(opts.body instanceof FormData ? {} : { "content-type": "application/json" })
      }
    });
    if (res.status === 401) {
      setKey("");
      try { storage.removeItem("key"); } catch {}
      onUnauthorized("Wrong passcode. Try again.");
      throw new Error("Wrong passcode.");
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || "Something went wrong (" + res.status + "). Try again.");
    try { storage.setItem("key", key); } catch {}
    return data;
  };
  const createSend = (api, { beforeSend, afterSend } = {}) => async (method, path, body, undoing) => {
    await beforeSend?.(method, path, body, undoing);
    const out = await api({ method, body: body && JSON.stringify(body) }, path);
    afterSend?.(method, path, body, out);
    return out;
  };
  const isoDay = (add = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + add);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const niceDate = s => new Date(s + "T12:00").toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
  const niceTime = s => new Date("2000-01-01T" + s).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const shift = (date, days) => {
    const d = new Date(date + "T12:00");
    d.setDate(d.getDate() + days);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  const clock = time => new Date("2000-01-01T" + time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  window.FamopsShared = Object.freeze({ PRIORITY, STATE, LIMIT, statusOf, wouldExceedDoingLimit, createApi, createSend, isoDay, niceDate, niceTime, shift, clock });
})();
