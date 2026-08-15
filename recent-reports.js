try {
(function () {
  "use strict";

  const STORAGE_KEY = "equityBrief.recentReports.v1";
  const MAX_ENTRIES = 5;
  const memoryFallback = [];
  let storageAvailable = true;

  function normalizeTicker(value) {
    return String(value || "").trim().toUpperCase().replace(/[^A-Z0-9.-]/g, "").slice(0, 10);
  }

  function safeParse(value) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function sanitizeEntry(entry) {
    const ticker = normalizeTicker(entry && entry.ticker);
    if (!ticker) return null;
    return {
      ticker,
      company: String(entry.company || ticker).slice(0, 80),
      route: String(entry.route || "").slice(0, 300),
      marketDate: String(entry.marketDate || "").slice(0, 20),
      financialDate: String(entry.financialDate || "").slice(0, 40),
      analystDate: String(entry.analystDate || "").slice(0, 40),
      generatedAt: String(entry.generatedAt || "").slice(0, 40),
      cachedAt: String(entry.cachedAt || "").slice(0, 40),
      lastOpenedAt: String(entry.lastOpenedAt || "").slice(0, 40),
      payload: entry.payload && typeof entry.payload === "object" ? entry.payload : {}
    };
  }

  function read() {
    if (!storageAvailable) return memoryFallback.slice();
    try {
      return safeParse(window.localStorage.getItem(STORAGE_KEY))
        .map(sanitizeEntry)
        .filter(Boolean)
        .sort((a, b) => Date.parse(b.lastOpenedAt || b.cachedAt || 0) - Date.parse(a.lastOpenedAt || a.cachedAt || 0))
        .slice(0, MAX_ENTRIES);
    } catch {
      storageAvailable = false;
      return memoryFallback.slice();
    }
  }

  function write(entries) {
    const safeEntries = entries.map(sanitizeEntry).filter(Boolean).slice(0, MAX_ENTRIES);
    memoryFallback.splice(0, memoryFallback.length, ...safeEntries);
    if (storageAvailable) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safeEntries));
      } catch {
        storageAvailable = false;
      }
    }
    render();
    window.dispatchEvent(new CustomEvent("stockbriefcachechange", { detail: { entries: safeEntries.slice(), persistent: storageAvailable } }));
    return safeEntries;
  }

  function list() {
    return read();
  }

  function get(ticker) {
    const normalized = normalizeTicker(ticker);
    return read().find((entry) => entry.ticker === normalized) || null;
  }

  function remember(entry, options = {}) {
    const normalized = sanitizeEntry(entry);
    if (!normalized) return null;
    const now = new Date().toISOString();
    const entries = read();
    const existing = entries.find((item) => item.ticker === normalized.ticker);
    const shouldReplace = options.replace === true || !existing || (normalized.generatedAt && normalized.generatedAt !== existing.generatedAt);
    const next = {
      ...(existing || {}),
      ...normalized,
      payload: shouldReplace ? normalized.payload : existing.payload,
      cachedAt: shouldReplace ? now : existing.cachedAt,
      generatedAt: shouldReplace ? (normalized.generatedAt || now) : existing.generatedAt,
      lastOpenedAt: now
    };
    const result = write([next, ...entries.filter((item) => item.ticker !== next.ticker)]);
    return result[0] || null;
  }

  function touch(ticker) {
    const normalized = normalizeTicker(ticker);
    const entries = read();
    const entry = entries.find((item) => item.ticker === normalized);
    if (!entry) return null;
    entry.lastOpenedAt = new Date().toISOString();
    const result = write([entry, ...entries.filter((item) => item.ticker !== normalized)]);
    return result[0] || null;
  }

  function remove(ticker) {
    const normalized = normalizeTicker(ticker);
    write(read().filter((entry) => entry.ticker !== normalized));
  }

  function clear() {
    write([]);
  }

  function formatDate(value) {
    if (!value) return "日期未標示";
    const match = String(value).match(/(20\d{2})[-/]?(\d{2})[-/]?(\d{2})/);
    return match ? `${match[1]}/${match[2]}/${match[3]}` : String(value);
  }

  function formatRelative(value) {
    const time = Date.parse(value || "");
    if (!Number.isFinite(time)) return "已保存";
    const diff = Math.max(0, Date.now() - time);
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "剛剛使用";
    if (minutes < 60) return `${minutes} 分鐘前`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} 小時前`;
    const days = Math.floor(hours / 24);
    return days < 30 ? `${days} 天前` : formatDate(value);
  }

  function createIcon() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const circle = document.createElementNS(svg.namespaceURI, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "8");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", "M12 8v4l3 2");
    svg.append(circle, path);
    return svg;
  }

  function render() {
    const container = document.getElementById("recent-cache-list");
    const count = document.getElementById("recent-cache-count");
    const clearButton = document.getElementById("clear-cache");
    const status = document.getElementById("cache-storage-status");
    if (!container || !count || !clearButton) return;

    const entries = read();
    const currentTicker = normalizeTicker(document.body.dataset.ticker);
    count.textContent = `${entries.length} / ${MAX_ENTRIES}`;
    clearButton.hidden = entries.length === 0;
    if (status) status.textContent = storageAvailable ? "保存在這台裝置" : "暫時保存在此頁面";
    container.replaceChildren();

    entries.forEach((entry) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "cache-slot filled";
      button.dataset.ticker = entry.ticker;
      if (entry.ticker === currentTicker) {
        button.classList.add("current");
        button.setAttribute("aria-current", "page");
      }
      button.setAttribute("aria-label", `開啟 ${entry.ticker} ${entry.company} 的本機快取報告，行情日期 ${formatDate(entry.marketDate)}`);

      const symbol = document.createElement("strong");
      symbol.textContent = entry.ticker;
      const detail = document.createElement("span");
      const company = document.createElement("b");
      company.textContent = entry.company;
      const meta = document.createElement("small");
      meta.textContent = `行情 ${formatDate(entry.marketDate)} · ${formatRelative(entry.lastOpenedAt)}`;
      detail.append(company, meta);
      button.append(createIcon(), symbol, detail);
      button.addEventListener("click", () => {
        touch(entry.ticker);
        const target = entry.route ? new URL(entry.route, window.location.href) : null;
        if (target && target.pathname === window.location.pathname) {
          document.getElementById("report")?.scrollIntoView({ block: "start" });
          window.dispatchEvent(new CustomEvent("stockbriefcachehit", { detail: entry }));
          return;
        }
        if (target) window.location.href = target.href;
      });
      container.append(button);
    });

    for (let index = entries.length; index < MAX_ENTRIES; index += 1) {
      const empty = document.createElement("div");
      empty.className = "cache-slot empty";
      empty.setAttribute("aria-label", `暫存位置 ${index + 1}，尚未使用`);
      empty.innerHTML = `<span>${index + 1}</span><small>尚未使用</small>`;
      container.append(empty);
    }
  }

  function setupControls() {
    const clearButton = document.getElementById("clear-cache");
    if (clearButton && !clearButton.dataset.bound) {
      clearButton.dataset.bound = "true";
      clearButton.addEventListener("click", () => {
        if (!window.confirm("清除最近 5 檔本機快取？未來自動產製的報告清除後需要重新查詢。")) return;
        clear();
      });
    }
    render();
  }

  window.StockBriefCache = Object.freeze({
    key: STORAGE_KEY,
    maxEntries: MAX_ENTRIES,
    list,
    get,
    remember,
    touch,
    remove,
    clear,
    render,
    isPersistent: () => storageAvailable
  });

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY) render();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupControls, { once: true });
  else setupControls();
})();
} catch (error) {
  window.StockBriefCacheError = String(error && error.stack ? error.stack : error);
  console.error("StockBriefCache failed to initialize", error);
}
