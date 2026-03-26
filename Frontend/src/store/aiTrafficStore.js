// src/store/aiTrafficStore.js
// -----------------------------------------------------------
// Tiny pub/sub wrapper around localStorage so every page
// reacts instantly when Dashboard pushes new AI data —
// even within the SAME tab (native "storage" events only
// fire in OTHER tabs, not the one that wrote the value).
// -----------------------------------------------------------

const EVENT = "aiTrafficUpdate";

const DEFAULT_DATA = {
  vehicles:   0,
  congestion: "NONE",
  avgWait:    0,
};

export function publishAITraffic(data) {
  localStorage.setItem("aiTraffic", JSON.stringify(data));

  const history = JSON.parse(localStorage.getItem("aiHistory") || "[]");
  const updated = [
    ...history,
    { time: new Date().toLocaleTimeString(), traffic: data.vehicles },
  ].slice(-10);
  localStorage.setItem("aiHistory", JSON.stringify(updated));

  // FIX 2: Only dispatch the CustomEvent for same-tab listeners.
  // Native "storage" events fire automatically in OTHER tabs — dispatching
  // a fake one here caused a double re-render in the SAME tab because
  // onStorage() in useAITraffic also responds to it.
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { data, history: updated } }));
}

export function getAITraffic() {
  const raw = localStorage.getItem("aiTraffic");
  return raw ? JSON.parse(raw) : { ...DEFAULT_DATA };
}

export function getAIHistory() {
  const raw = localStorage.getItem("aiHistory");
  return raw ? JSON.parse(raw) : [];
}

export function subscribeAITraffic(callback) {
  const handler = (e) => callback(e.detail.data, e.detail.history);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}