(function () {
  "use strict";

  const tabs = Array.from(document.querySelectorAll("[data-view]"));
  const technicalTabs = Array.from(document.querySelectorAll("[data-tech-view]"));
  const textPanel = document.getElementById("panel-text");
  const visualPanel = document.getElementById("panel-visual");
  const copyButton = document.getElementById("copy-report");
  const exportButton = document.getElementById("export-png");
  const visualDownload = document.querySelector(".visual-download");
  const form = document.getElementById("ticker-form");
  const tickerInput = document.getElementById("ticker");
  const formMessage = document.getElementById("form-message");
  const toast = document.getElementById("toast");
  const canvas = document.getElementById("stock-poster");
  let toastTimer;

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("show");
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function openCachedReport(ticker) {
    const cached = window.StockBriefCache?.get(ticker);
    if (!cached || !cached.route) return false;
    window.StockBriefCache.touch(ticker);
    const target = new URL(cached.route, window.location.href);
    if (target.pathname === window.location.pathname) {
      document.getElementById("report").scrollIntoView({ block: "start" });
      showToast(`已從本機快取載入 ${ticker}`);
    } else {
      window.location.href = target.href;
    }
    return true;
  }

  function setView(view) {
    const isText = view === "text";
    textPanel.hidden = !isText;
    visualPanel.hidden = isText;
    tabs.forEach((tab) => {
      const selected = tab.dataset.view === view;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    if (!isText) drawPoster();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setView(tab.dataset.view));
    tab.addEventListener("keydown", (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(index + direction + tabs.length) % tabs.length];
      next.focus();
      setView(next.dataset.view);
    });
  });

  function setTechnicalView(view) {
    technicalTabs.forEach((tab) => {
      const selected = tab.dataset.techView === view;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    });
  }

  technicalTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setTechnicalView(tab.dataset.techView));
    tab.addEventListener("keydown", (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = technicalTabs[(index + direction + technicalTabs.length) % technicalTabs.length];
      next.focus();
      setTechnicalView(next.dataset.techView);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const ticker = tickerInput.value.trim().toUpperCase();
    tickerInput.value = ticker;
    if (!ticker) {
      formMessage.textContent = "請先輸入美股代號。";
      tickerInput.focus();
      return;
    }
    if (openCachedReport(ticker)) return;
    if (ticker === "NVDA") {
      window.location.href = "./";
      return;
    }
    if (ticker !== "TER") {
      formMessage.textContent = `${ticker} 的完整資料包尚未接入；目前可檢視 NVDA 或 TER。`;
      return;
    }
    formMessage.textContent = "";
    document.getElementById("report").scrollIntoView({ block: "start" });
    showToast("TER 研究報告已載入");
  });

  function getReportText() {
    return [
      "TER 泰瑞達 Teradyne, Inc.｜單一個股研究報告",
      "資料日期：行情／技術 2026/08/14；財報 2026 Q2；分析師約 2026/07/29–07/30",
      "",
      "【客戶摘要】",
      "公司品質 82/100（良好）｜基本面：強勁｜技術：中長期多頭、短線偏熱｜分析師：Moderate Buy",
      "泰瑞達是全球半導體自動測試設備主要供應商，AI 運算與 HBM／記憶體測試帶動核心事業快速成長；但現價已反映高期待，Robotics 仍為虧損事業。",
      "",
      "【市場快照】",
      "2026/08/14 收盤 $418.82（+2.02%）｜市值約 $65.5B｜EPS(TTM) $7.29｜P/E 57.45x｜P/B 約 19.1x｜P/S 約 14.7x",
      "FY2027 預估 P/E 約 42.6x｜近 63 日估算平均月成交量約 8,840 萬股｜52 週區間 $106.30–$487.91。",
      "",
      "【主要指數】",
      "已納入 S&P 500、Nasdaq Composite、Nasdaq-100、PHLX SOX、Russell 1000；未納入 DJIA、Russell 2000、S&P 400/600。TER 自 2026/06/22 納入 Nasdaq-100。",
      "",
      "【基本面與財務】",
      "Q2 2026 營收 $1.329B，年增 104%；GAAP 毛利率 59.8%；GAAP 營業利益率 32.9%；GAAP 稀釋 EPS $2.38；自由現金流約 $378M。",
      "半導體測試營收 $1.122B，占 84.4%；Product Test $107M，占 8.1%；Robotics $100M，占 7.5%。",
      "FY2025 分部稅前利益：Semiconductor Test $700.7M（占可報導分部淨額 105.8%）、Product Test $60.7M（9.2%）、Robotics -$99.4M（-15.0%）。半導體測試是絕對獲利核心，機器人虧損抵銷部分成果。",
      "備註：Q2 公告未揭露分部稅前利益，故獲利占比使用最近完整 FY2025 法定資料，不把季度營收占比當成季度獲利占比。",
      "公司沿革：1960 年創立；2008 年納入 Nextest；2011 年納入 LitePoint；2015–2018 年擴張 Universal Robots 與 MiR；今日受惠 AI、HPC 與 HBM 測試需求。",
      "營運模式：向晶片設計商、IDM、晶圓廠及封測廠銷售測試平台、儀器、介面、軟體與服務；另提供國防航太、電路板、無線／矽光子測試，以及協作與自主移動機器人。",
      "產業鏈：上游為精密電子、儀器零組件與委外製造；Teradyne 整合測試平台、儀器、介面與軟體；下游客戶為 IDM、晶圓廠、封測與系統製造商。",
      "競爭：半導體測試主要對手包括 Advantest、Cohu、SPEA。護城河來自平台安裝基礎、客戶驗證、量產資料與應用工程，但 Advantest 在高階市場競爭強。",
      "財務健康：Q2 營運現金流 $469.1M，CapEx $90.7M；現金與有價證券約 $517.1M，期末沒有短期借款。庫存較 2025 年底增約 6.3% 至 $403.3M，應收帳款增約 41% 至 $1.11B，需觀察收款效率。",
      "催化劑：AI／HPC 晶片測試複雜度、HBM／DRAM 測試、2027 年後產能需求，以及 Robotics 虧損收斂。",
      "風險：ATE 景氣循環、AI 客戶／專案集中、出口限制與關稅、委外供應、Robotics 復甦不及預期，以及高估值。",
      "Q3 2026 指引：營收 $1.20B–$1.30B；GAAP EPS $1.79–$2.09；非 GAAP EPS $1.85–$2.15。",
      "SOTP 框架：Semiconductor Test 採高成長測試設備倍數；Product Test 採成熟設備倍數；Robotics 在恢復獲利前列折價，不直接套高成長營收倍數。",
      "",
      "【技術位階｜C 訊號矩陣｜2026/08/14】",
      "短線趨勢｜價 > MA20 $370.43、MA50 $383.44｜偏多｜短中期成本線提供支撐。",
      "中期趨勢｜價 > MA100 $368.79｜偏多｜中期多頭結構延續。",
      "長期趨勢｜價 > MA200 $301.83｜偏多｜較長期均線高約 38.8%，趨勢強、乖離也大。",
      "動能｜RSI(14) 60.35｜偏強｜尚未達 70 超買門檻。",
      "波動位置｜布林 $315.58–$425.29，位置 94.1%｜留意｜接近上軌，短線追價風險提高。",
      "技術資料使用 370 個交易日收盤價重算；正式判讀為中長期多頭、短線偏熱。",
      "",
      "【分析師預期】",
      "16 位分析師：12 Buy、4 Hold、0 Sell；共識 Moderate Buy。平均目標價 $394.53、低 $175、高 $550；平均目標價較 8/14 收盤低約 5.8%。",
      "FY2026 EPS／營收共識 $7.29／$4.50B；FY2027 EPS／營收共識 $9.84／$5.55B。",
      "UBS：$440→$500（+13.6%）；Morgan Stanley：$387→$397（+2.6%）；Goldman Sachs $465；Cantor Fitzgerald $550。只有公開來源同時揭露新舊值時才顯示移動。",
      "",
      "資料來源：Teradyne Investor Relations、SEC、Nasdaq SOX／Nasdaq-100、ChartExchange、MarketBeat、StockAnalysis／S&P Global。",
      "本資料僅供研究溝通，不構成投資建議、招攬或報酬保證。"
    ].join("\n");
  }

  window.StockBriefCache?.remember({
    ticker: "TER",
    company: "泰瑞達 Teradyne",
    route: "./ter.html",
    marketDate: "2026-08-14",
    financialDate: "2026 Q2",
    analystDate: "2026-07-30",
    generatedAt: "2026-08-15T13:27:00+08:00",
    payload: {
      schema: "equity-brief-v1",
      reportText: getReportText(),
      poster: { width: 1440, height: 2400, technicalView: "C" }
    }
  });

  window.addEventListener("stockbriefcachehit", (event) => {
    showToast(`已從本機快取載入 ${event.detail.ticker}`);
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(getReportText());
      copyButton.querySelector("span").textContent = "已複製";
      showToast("TER 詳盡文字版已複製 · 技術面採 C 型");
      window.setTimeout(() => { copyButton.querySelector("span").textContent = "複製文字"; }, 1800);
    } catch {
      showToast("瀏覽器未允許剪貼簿，請手動選取文字。 ");
    }
  });

  function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, Math.min(radius, width / 2, height / 2));
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }

  function text(ctx, value, x, y, options = {}) {
    const { size = 28, weight = 500, color = "#10231f", align = "left", family = '"PingFang TC", "Microsoft JhengHei", sans-serif' } = options;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.fillText(value, x, y);
  }

  function wrapText(ctx, value, x, y, maxWidth, lineHeight, options = {}) {
    const lines = [];
    let line = "";
    Array.from(value).forEach((char) => {
      const candidate = line + char;
      if (ctx.measureText(candidate).width > maxWidth && line) {
        lines.push(line);
        line = char;
      } else line = candidate;
    });
    if (line) lines.push(line);
    lines.slice(0, options.maxLines || 99).forEach((item, index) => text(ctx, item, x, y + index * lineHeight, options));
  }

  function icon(ctx, type, x, y, size, inverse = false) {
    const color = inverse ? "#ffffff" : "#075640";
    roundRect(ctx, x, y, size, size, 12, inverse ? "#ffffff16" : "#e5f2ec", inverse ? "#ffffff35" : "#bfd5ca");
    const cx = x + size / 2;
    const cy = y + size / 2;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (type === "chip") {
      ctx.roundRect(cx - 12, cy - 12, 24, 24, 4);
      ctx.rect(cx - 5, cy - 5, 10, 10);
      [-7, 7].forEach((offset) => { ctx.moveTo(cx + offset, cy - 20); ctx.lineTo(cx + offset, cy - 13); ctx.moveTo(cx + offset, cy + 13); ctx.lineTo(cx + offset, cy + 20); ctx.moveTo(cx - 20, cy + offset); ctx.lineTo(cx - 13, cy + offset); ctx.moveTo(cx + 13, cy + offset); ctx.lineTo(cx + 20, cy + offset); });
    } else if (type === "robot") {
      ctx.rect(cx - 14, cy - 11, 28, 22);
      ctx.moveTo(cx, cy - 11); ctx.lineTo(cx, cy - 19); ctx.arc(cx, cy - 21, 2, 0, Math.PI * 2);
      ctx.moveTo(cx - 7, cy + 11); ctx.lineTo(cx - 7, cy + 18); ctx.moveTo(cx + 7, cy + 11); ctx.lineTo(cx + 7, cy + 18);
      ctx.moveTo(cx - 7, cy); ctx.lineTo(cx - 5, cy); ctx.moveTo(cx + 5, cy); ctx.lineTo(cx + 7, cy);
    } else if (type === "factory") {
      ctx.moveTo(cx - 18, cy + 15); ctx.lineTo(cx - 18, cy - 12); ctx.lineTo(cx - 8, cy - 12); ctx.lineTo(cx - 8, cy - 1); ctx.lineTo(cx + 3, cy - 8); ctx.lineTo(cx + 3, cy - 1); ctx.lineTo(cx + 15, cy - 8); ctx.lineTo(cx + 15, cy + 15); ctx.closePath();
    } else {
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.moveTo(cx - 8, cy); ctx.lineTo(cx - 2, cy + 6); ctx.lineTo(cx + 9, cy - 7);
    }
    ctx.stroke();
    ctx.restore();
  }

  function statCard(ctx, x, y, width, label, value, note, tone = "green") {
    const palette = tone === "gold" ? ["#fbf1dc", "#895c17"] : tone === "red" ? ["#f9e9e9", "#9b3f44"] : ["#e8f3ed", "#075640"];
    roundRect(ctx, x, y, width, 116, 18, palette[0], "#d7e1da");
    text(ctx, label, x + 22, y + 32, { size: 17, weight: 750, color: "#71847f" });
    text(ctx, value, x + 22, y + 73, { size: 29, weight: 800, color: palette[1], family: 'Georgia, "PingFang TC", serif' });
    text(ctx, note, x + 22, y + 101, { size: 15, color: "#526761" });
  }

  function drawPoster() {
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    ctx.clearRect(0, 0, W, canvas.height);
    ctx.fillStyle = "#fffdf8";
    ctx.fillRect(0, 0, W, canvas.height);

    ctx.fillStyle = "#075640";
    ctx.fillRect(0, 0, W, 245);
    text(ctx, "標的透視  ·  EQUITY BRIEF", 70, 62, { size: 20, weight: 800, color: "#b9d9cc" });
    roundRect(ctx, 70, 92, 100, 54, 12, "#e6f3ed");
    text(ctx, "TER", 120, 129, { size: 25, weight: 850, color: "#075640", align: "center" });
    text(ctx, "泰瑞達 TERADYNE", 194, 135, { size: 51, weight: 700, color: "#ffffff", family: 'Georgia, "PingFang TC", serif' });
    text(ctx, "NASDAQ · 半導體自動測試設備 · 1960 年創立", 72, 196, { size: 22, color: "#d7eae2" });
    text(ctx, "$418.82", W - 72, 130, { size: 54, weight: 750, color: "#ffffff", align: "right", family: "Georgia, serif" });
    text(ctx, "+2.02%  ·  2026/08/14 收盤", W - 72, 179, { size: 22, weight: 650, color: "#91e0ba", align: "right" });

    text(ctx, "公司品質", 72, 300, { size: 18, weight: 800, color: "#71847f" });
    text(ctx, "良好 · 82 / 100", 72, 348, { size: 38, weight: 750, color: "#075640", family: 'Georgia, "PingFang TC", serif' });
    wrapText(ctx, "AI 運算與 HBM／記憶體測試需求推動核心事業高速成長；半導體測試是主要獲利來源，機器人仍虧損。現價已反映高成長期待。", 386, 296, 982, 32, { size: 22, weight: 550, color: "#334e47", maxLines: 3 });

    text(ctx, "簡易沿革｜從半導體測試到工業自動化", 72, 414, { size: 22, weight: 800 });
    const history = [["1960", "創立", "電晶體測試"], ["2008", "Nextest", "記憶體測試"], ["2011", "LitePoint", "無線測試"], ["2015–18", "Robotics", "UR＋MiR"], ["今日", "AI 測試", "HPC＋HBM"]];
    history.forEach((item, index) => {
      const x = 70 + index * 264;
      if (index < 4) text(ctx, "→", x + 244, 488, { size: 24, weight: 800, color: "#86a499", align: "center" });
      roundRect(ctx, x, 442, 224, 108, 17, index === 4 ? "#075640" : "#f3f5f1", index === 4 ? "#075640" : "#dce3dd");
      text(ctx, item[0], x + 20, 472, { size: 16, weight: 800, color: index === 4 ? "#b9d9cc" : "#0f7a5a" });
      text(ctx, item[1], x + 20, 507, { size: 22, weight: 800, color: index === 4 ? "#ffffff" : "#10231f" });
      text(ctx, item[2], x + 20, 535, { size: 15, color: index === 4 ? "#d7eae2" : "#71847f" });
    });

    const metrics = [["市值", "$65.5B"], ["EPS · TTM", "$7.29"], ["P/E · TTM", "57.45×"], ["P/B", "19.1×"], ["P/S · TTM", "14.7×"]];
    metrics.forEach((item, index) => {
      const x = 70 + index * 264;
      roundRect(ctx, x, 592, 246, 108, 17, "#f3f5f1", "#dce3dd");
      text(ctx, item[0], x + 20, 625, { size: 17, weight: 700, color: "#71847f" });
      text(ctx, item[1], x + 20, 674, { size: 31, weight: 800, family: "Georgia, serif" });
    });

    text(ctx, "主要指數", 72, 752, { size: 20, weight: 800 });
    ["S&P 500", "NASDAQ", "NDX 100", "SOX", "RUSSELL 1000"].forEach((label, index) => {
      const x = 70 + index * 264;
      roundRect(ctx, x, 772, 246, 52, 26, "#e5f2ec", "#bcd5c8");
      icon(ctx, "check", x + 12, 781, 34);
      text(ctx, label, x + 58, 806, { size: 17, weight: 750, color: "#075640" });
    });

    text(ctx, "如何營運與獲利", 72, 878, { size: 22, weight: 800 });
    const models = [["chip", "半導體測試", "SoC、AI、HBM／記憶體測試平台"], ["check", "產品測試", "國防航太、電路板、無線與矽光子"], ["robot", "工業自動化", "Universal Robots 協作機器人＋MiR"]];
    models.forEach((item, index) => {
      const x = 70 + index * 438;
      roundRect(ctx, x, 904, 420, 122, 18, index === 0 ? "#e8f3ed" : "#f3f5f1", "#d7e1da");
      icon(ctx, item[0], x + 20, 926, 48);
      text(ctx, item[1], x + 84, 950, { size: 22, weight: 800 });
      wrapText(ctx, item[2], x + 84, 982, 310, 25, { size: 16, color: "#526761", maxLines: 2 });
    });

    text(ctx, "分部結構｜Q2 2026 營收＋FY2025 稅前利益", 72, 1082, { size: 20, weight: 800 });
    text(ctx, "不同期間並列 · 法定口徑", W - 72, 1082, { size: 16, color: "#71847f", align: "right" });
    roundRect(ctx, 70, 1105, 1300, 265, 16, "#f3f5f1", "#dce3dd");
    ctx.fillStyle = "#e6ebe7"; ctx.fillRect(70, 1105, 1300, 42);
    text(ctx, "分部／主要收入", 94, 1133, { size: 15, weight: 800, color: "#71847f" });
    text(ctx, "Q2 營收／占比", 650, 1133, { size: 15, weight: 800, color: "#71847f" });
    text(ctx, "FY25 稅前利益／占淨額", 1010, 1133, { size: 15, weight: 800, color: "#71847f" });
    const rows = [
      ["Semiconductor Test", "SoC · AI 運算 · HBM／記憶體", "$1,122M · 84.4%", "$700.7M · 105.8%", "#075640"],
      ["Product Test", "國防航太 · 板測 · 無線 · 矽光子", "$107M · 8.1%", "$60.7M · 9.2%", "#163a55"],
      ["Robotics", "Universal Robots · MiR", "$100M · 7.5%", "-$99.4M · -15.0%", "#9b3f44"]
    ];
    rows.forEach((row, index) => {
      const y = 1183 + index * 62;
      text(ctx, row[0], 94, y, { size: 20, weight: 800 });
      text(ctx, row[1], 300, y, { size: 15, color: "#526761" });
      text(ctx, row[2], 650, y, { size: 21, weight: 780, color: "#075640" });
      text(ctx, row[3], 1010, y, { size: 21, weight: 780, color: row[4] });
      if (index < 2) { ctx.strokeStyle = "#dbe2dc"; ctx.beginPath(); ctx.moveTo(94, y + 24); ctx.lineTo(1346, y + 24); ctx.stroke(); }
    });
    text(ctx, "判讀：半導體測試貢獻超過全部分部淨獲利；Robotics 虧損是 SOTP 的折價項。", 94, 1350, { size: 17, weight: 750, color: "#075640" });

    text(ctx, "產業鏈位置", 72, 1420, { size: 22, weight: 800 });
    const chain = [["factory", "上游", "精密電子＋委外製造"], ["chip", "TER", "平台＋儀器＋介面＋軟體"], ["check", "下游", "IDM＋晶圓廠＋封測＋系統商"]];
    chain.forEach((item, index) => {
      const x = 70 + index * 438;
      if (index < 2) text(ctx, "→", x + 429, 1499, { size: 28, weight: 800, color: "#86a499", align: "center" });
      roundRect(ctx, x, 1446, 420, 132, 18, index === 1 ? "#075640" : "#f3f5f1", index === 1 ? "#075640" : "#dce3dd");
      icon(ctx, item[0], x + 20, 1464, 46, index === 1);
      text(ctx, item[1], x + 82, 1491, { size: 18, weight: 800, color: index === 1 ? "#b9d9cc" : "#0f7a5a" });
      wrapText(ctx, item[2], x + 22, 1535, 375, 26, { size: 20, weight: 750, color: index === 1 ? "#ffffff" : "#10231f", maxLines: 2 });
    });

    text(ctx, "基本面與財務健康｜Q2 2026", 72, 1632, { size: 22, weight: 800 });
    statCard(ctx, 70, 1658, 305, "營收", "$1.329B", "年增 104%", "green");
    statCard(ctx, 393, 1658, 305, "GAAP 毛利率", "59.8%", "營業利益率 32.9%", "green");
    statCard(ctx, 716, 1658, 305, "自由現金流", "$378M", "營運現金流 $469M", "green");
    statCard(ctx, 1039, 1658, 331, "應收帳款", "$1.11B", "較 2025 年底 +41%", "red");
    roundRect(ctx, 70, 1798, 1300, 86, 16, "#075640");
    text(ctx, "Q3 指引  營收 $1.20B–$1.30B", 96, 1836, { size: 27, weight: 800, color: "#ffffff" });
    text(ctx, "GAAP EPS $1.79–$2.09", 96, 1866, { size: 18, color: "#d7eae2" });
    text(ctx, "催化劑：AI／HPC＋HBM測試  ·  風險：週期、集中、Robotics虧損、高估值", 1340, 1851, { size: 18, color: "#d7eae2", align: "right" });

    text(ctx, "技術線型｜C 訊號矩陣 · 2026/08/14", 72, 1940, { size: 22, weight: 800 });
    roundRect(ctx, 70, 1966, 855, 246, 16, "#f3f5f1", "#dce3dd");
    ctx.fillStyle = "#e6ebe7"; ctx.fillRect(70, 1966, 855, 42);
    text(ctx, "觀察面向", 94, 1994, { size: 14, weight: 800, color: "#71847f" });
    text(ctx, "數值關係", 310, 1994, { size: 14, weight: 800, color: "#71847f" });
    text(ctx, "訊號", 675, 1994, { size: 14, weight: 800, color: "#71847f" });
    [["短線趨勢", "價 > MA20／MA50", "偏多", "#075640"], ["中長期趨勢", "價 > MA100／MA200", "偏多", "#075640"], ["動能", "RSI 60.35", "偏強", "#075640"], ["波動位置", "布林位置 94.1%", "留意", "#895c17"]].forEach((row, index) => {
      const y = 2043 + index * 43;
      text(ctx, row[0], 94, y, { size: 17, weight: 750 });
      text(ctx, row[1], 310, y, { size: 16, color: "#526761" });
      text(ctx, row[2], 675, y, { size: 16, weight: 800, color: row[3] });
    });
    text(ctx, "結論：中長期多頭、短線偏熱", 94, 2192, { size: 18, weight: 800, color: "#163a55" });

    roundRect(ctx, 945, 1966, 425, 112, 16, "#e8f3ed", "#c8ded2");
    text(ctx, "分析師共識 · 16 位", 970, 2001, { size: 16, weight: 800, color: "#71847f" });
    text(ctx, "MODERATE BUY", 970, 2042, { size: 27, weight: 800, color: "#075640", family: "Georgia, serif" });
    text(ctx, "12 買進 · 4 持有 · 0 賣出", 970, 2067, { size: 15, color: "#526761" });
    roundRect(ctx, 945, 2094, 425, 118, 16, "#fbf1dc", "#ead6ab");
    text(ctx, "平均目標價", 970, 2128, { size: 16, weight: 800, color: "#895c17" });
    text(ctx, "$394.53", 970, 2172, { size: 32, weight: 800, color: "#895c17", family: "Georgia, serif" });
    text(ctx, "較現價低 5.8%", 1340, 2172, { size: 17, weight: 700, color: "#9b3f44", align: "right" });

    roundRect(ctx, 70, 2250, 1300, 84, 16, "#163a55");
    wrapText(ctx, "客戶一句話｜AI 測試需求推動核心獲利，但現價已跑在部分平均目標價之前；追蹤訂單、Robotics 虧損與估值消化。", 96, 2285, 1200, 27, { size: 20, weight: 650, color: "#ffffff", maxLines: 2 });
    ctx.fillStyle = "#075640"; ctx.fillRect(0, 2360, W, 40);
    text(ctx, "研究摘要，不構成投資建議 · 行情／技術 2026/08/14 · 財報 2026 Q2", 72, 2387, { size: 15, color: "#d7eae2" });
  }

  function downloadPoster() {
    drawPoster();
    const link = document.createElement("a");
    link.download = "TER-equity-brief-2026-08-14.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("TER 1440 × 2400 PNG 已產出 · 技術面採 C 型");
  }

  exportButton.addEventListener("click", downloadPoster);
  visualDownload.addEventListener("click", downloadPoster);
  drawPoster();
})();
