(function () {
  "use strict";

  const tabs = Array.from(document.querySelectorAll("[data-view]"));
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
  const technicalTabs = Array.from(document.querySelectorAll("[data-tech-view]"));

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
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const nextIndex = event.key === "ArrowRight" ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
      tabs[nextIndex].focus();
      setView(tabs[nextIndex].dataset.view);
    });
  });

  function setTechnicalView(view) {
    technicalTabs.forEach((tab) => {
      const selected = tab.dataset.techView === view;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      panel.hidden = !selected;
    });
  }

  technicalTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setTechnicalView(tab.dataset.techView));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (index + direction + technicalTabs.length) % technicalTabs.length;
      technicalTabs[nextIndex].focus();
      setTechnicalView(technicalTabs[nextIndex].dataset.techView);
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
    if (ticker === "TER") {
      window.location.href = "./ter.html";
      return;
    }
    if (ticker !== "NVDA") {
      formMessage.textContent = `${ticker} 的完整資料包尚未接入；目前可檢視 NVDA 或 TER。`;
      return;
    }
    formMessage.textContent = "";
    document.getElementById("report").scrollIntoView({ block: "start" });
    showToast("NVDA 研究報告已載入");
  });

  function getReportText() {
    return [
      "NVDA 輝達 NVIDIA Corporation｜單一個股研究報告",
      "資料日期：行情 2026/08/12；財報 FY2027 Q1；技術 2026/07/28；分析師約 2026/07/27",
      "",
      "【客戶摘要】",
      "公司品質：優良｜基本面趨勢：改善｜技術位階：中性偏強｜分析師共識：Strong Buy",
      "輝達是基本面品質優良、成長動能清楚的 AI 基礎建設龍頭；但高品質不代表任何價格都便宜，財報與政策事件是近期最重要的風險節點。",
      "",
      "【市場快照】",
      "收盤價 $224.09｜市值 $5.42T｜EPS(TTM) $6.53｜P/E 34.32x｜P/B 27.74x｜P/S 21.39x",
      "Forward P/E 約 24.9x｜估算平均月成交量約 27.8 億股｜52週區間 $164.07–$236.54｜預定財報 2026/08/26",
      "",
      "【主要指數】",
      "DJIA、S&P 500、Nasdaq Composite、Nasdaq-100、PHLX SOX、Russell 1000；未納入 Russell 2000、S&P 400/600。",
      "",
      "【基本面】",
      "Q1 FY27 營收 $81.6B，年增 85%；資料中心營收 $75.2B，年增 92%；GAAP 毛利率 74.9%；GAAP 營業利益 $53.5B，年增 147%；GAAP 稀釋 EPS $2.39，年增 214%；自由現金流 $48.6B。",
      "公司沿革：1993 年以 3D 圖形運算起家；1999 年建立 GPU 類別；2006 年 CUDA 把 GPU 平行運算帶進通用運算；2012 年 GPU 加速 AlexNet，成為現代 AI 重要轉折；今日已從晶片公司延伸為 AI Factory 全端平台。",
      "營運與獲利模式：核心收入來自資料中心 GPU、AI 系統、網路產品與 Edge Computing。GPU、網路、CPU、整機、CUDA 函式庫與企業軟體共同銷售，將單一晶片商機擴大為整座 AI 基礎建設。備註：軟體營收未單獨揭露，本期不列占比。",
      "獲利結構（法定部門）：Compute & Networking 營收 $74.55B，占 91.3%；部門營業利益 $53.34B，占 94.8%；部門利益率約 71.5%。Graphics 營收 $7.07B，占 8.7%；部門營業利益 $2.94B，占 5.2%；部門利益率約 41.6%。Compute & Networking 是目前主要獲利引擎。",
      "市場平台營收：Data Center $75.25B，占 92.2%；Edge Computing $6.37B，占 7.8%。備註：公司未按市場平台揭露營業利益，因此不把營收占比當作獲利占比。",
      "產業鏈：上游為晶圓製造、先進封裝、HBM 與零組件；NVIDIA 負責架構、晶片、網路、系統與軟體；下游包括雲端、AI Cloud、企業、政府、車用及遊戲，並經 OEM/ODM 與系統商交付。",
      "市場位置：NVIDIA 是 AI 加速運算平台領導者。備註：精確 AI GPU 市占率因訓練／推論、晶片／整機口徑不同，本期未提供。",
      "財務健康：GAAP 營業利益率約 65.6%，自由現金流約為淨利 83%；現金與可出售債券約 $50.3B，高於總債務約 $8.5B。庫存季增約 20.5% 至 $25.8B，應收帳款季增約 5.8% 至 $40.7B，需持續追蹤新品備貨是否順利轉成營收。",
      "客戶集中：Q1 FY27 三個直接客戶分別占營收 21%、17%、16%，合計 54%。供應鏈存在超過 12 個月的長交期，需求預估或零組件短缺可能放大波動。",
      "成長動能：Blackwell 放量、Vera Rubin 世代銜接、AI Factory 建置，以及網路、整機與軟體平台化。競爭來自 AMD 等通用加速器、大型雲端自研 ASIC，以及部分推論場景的其他架構。",
      "主要風險：中國出口管制、先進製程／封裝／HBM 供應集中、客戶資本支出延後、模型效率提升，以及高估值下的財報事件波動。",
      "管理階層 Q2 FY27 指引：營收 $91.0B ±2%，GAAP 毛利率 74.9% ±0.5 個百分點；未假設中國資料中心運算收入。",
      "估值與 SOTP：Forward P/E 約 24.9x。先用 Compute & Networking/Graphics 的部門營業利益拆分獲利，再分別套用成長率、合理倍數與淨現金；若公司沒有揭露分部利益，則簡短備註未提供，不以營收占比取代獲利占比。",
      "",
      "【技術位階｜C 訊號矩陣｜2026/07/28】",
      "短線趨勢｜價 > MA20、價 < MA50｜整理｜等待站回 MA50 或跌破 MA20。",
      "中期趨勢｜價 > MA100｜偏多｜中期成本線仍提供支撐。",
      "長期趨勢｜價 > MA200｜偏多｜長期上升結構尚未破壞。",
      "動能｜RSI(14) 51.09｜中性｜沒有過熱或超賣。",
      "波動位置｜布林通道 $190–$215，中上段｜留意｜接近上半區但未碰上軌。",
      "備註：技術日期早於行情日，正式產製時以同一收盤日重新計算。",
      "",
      "【分析師預期】",
      "37 位分析師：36 Buy、1 Hold、0 Sell；平均目標價 $309.94，低 $250、高 $500。下季 EPS 共識 $2.13、營收共識 $93.59B；FY EPS $9.00、FY 營收 $393.42B。",
      "RBC Capital：$270 → $300（+11.1%）；Bernstein $315；TD Cowen $275。公開資料未提供一致的 30/90 日共識歷史，故不虛構移動值。",
      "",
      "資料來源：NVIDIA Investor Relations、SEC、S&P Dow Jones Indices、Nasdaq、FinGuider、TipRanks、ChartMill。",
      "本資料僅供研究溝通，不構成投資建議、招攬或報酬保證。"
    ].join("\n");
  }

  window.StockBriefCache?.remember({
    ticker: "NVDA",
    company: "輝達 NVIDIA",
    route: "./",
    marketDate: "2026-08-12",
    financialDate: "FY2027 Q1",
    analystDate: "2026-07-27",
    generatedAt: "2026-08-13T00:00:00+08:00",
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
      showToast("詳盡文字版已複製");
      window.setTimeout(() => { copyButton.querySelector("span").textContent = "複製文字"; }, 1800);
    } catch {
      showToast("瀏覽器未允許剪貼簿，請改用列印或手動選取。 ");
    }
  });

  function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }

  function drawPosterIcon(ctx, type, x, y, size, options = {}) {
    const { color = "#075640", background, border } = options;
    if (background || border) roundRect(ctx, x, y, size, size, Math.round(size * 0.24), background, border);
    const scale = size / 24;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (type === "chip") {
      ctx.roundRect(7, 7, 10, 10, 2);
      [[9, 1, 9, 4], [15, 1, 15, 4], [9, 20, 9, 23], [15, 20, 15, 23], [1, 9, 4, 9], [1, 15, 4, 15], [20, 9, 23, 9], [20, 15, 23, 15]].forEach((p) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); });
      ctx.rect(10, 10, 4, 4);
    } else if (type === "platform") {
      ctx.moveTo(12, 3); ctx.lineTo(20, 7); ctx.lineTo(12, 11); ctx.lineTo(4, 7); ctx.closePath();
      ctx.moveTo(4, 11); ctx.lineTo(12, 15); ctx.lineTo(20, 11);
      ctx.moveTo(4, 15); ctx.lineTo(12, 19); ctx.lineTo(20, 15);
    } else if (type === "code") {
      ctx.moveTo(8, 8); ctx.lineTo(4, 12); ctx.lineTo(8, 16);
      ctx.moveTo(16, 8); ctx.lineTo(20, 12); ctx.lineTo(16, 16);
      ctx.moveTo(13, 5); ctx.lineTo(11, 19);
    } else if (type === "factory") {
      ctx.moveTo(3, 21); ctx.lineTo(3, 7); ctx.lineTo(8, 7); ctx.lineTo(8, 12); ctx.lineTo(13, 9); ctx.lineTo(13, 12); ctx.lineTo(18, 9); ctx.lineTo(18, 21); ctx.closePath();
      ctx.moveTo(5, 7); ctx.lineTo(5, 3); ctx.lineTo(8, 3); ctx.lineTo(8, 7);
      ctx.moveTo(7, 17); ctx.lineTo(9, 17); ctx.moveTo(12, 17); ctx.lineTo(14, 17); ctx.moveTo(17, 17); ctx.lineTo(19, 17);
    } else if (type === "cloud") {
      ctx.moveTo(17.5, 19); ctx.lineTo(7, 19);
      ctx.bezierCurveTo(1.5, 19, 1.3, 10.2, 6.2, 9.1);
      ctx.bezierCurveTo(7.3, 2.3, 17.1, 2.5, 18.7, 11);
      ctx.bezierCurveTo(23.4, 11.6, 22.7, 19, 17.5, 19);
      ctx.moveTo(8, 15); ctx.lineTo(16, 15);
    } else if (type === "check") {
      ctx.arc(12, 12, 9, 0, Math.PI * 2);
      ctx.moveTo(8, 12); ctx.lineTo(10.5, 14.5); ctx.lineTo(16, 9);
    }
    ctx.stroke();
    ctx.restore();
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
    const chars = Array.from(value);
    let line = "";
    let cursorY = y;
    const lines = [];
    chars.forEach((char) => {
      const candidate = line + char;
      if (ctx.measureText(candidate).width > maxWidth && line) {
        lines.push(line);
        line = char;
      } else line = candidate;
    });
    if (line) lines.push(line);
    lines.slice(0, options.maxLines || 99).forEach((item) => {
      text(ctx, item, x, cursorY, options);
      cursorY += lineHeight;
    });
    return cursorY;
  }

  function card(ctx, x, y, width, height, label, value, note, tone = "green") {
    const colors = tone === "gold" ? ["#fbf1dc", "#895c17"] : tone === "red" ? ["#f9e9e9", "#9b3f44"] : ["#e8f3ed", "#075640"];
    roundRect(ctx, x, y, width, height, 20, colors[0], "#d7e1da");
    text(ctx, label, x + 24, y + 34, { size: 19, weight: 700, color: "#71847f" });
    text(ctx, value, x + 24, y + 78, { size: 32, weight: 750, color: colors[1], family: 'Georgia, "PingFang TC", serif' });
    if (note) text(ctx, note, x + 24, y + 108, { size: 17, color: "#526761" });
  }

  function drawPoster() {
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fffdf8";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#075640";
    ctx.fillRect(0, 0, W, 245);
    text(ctx, "標的透視  ·  EQUITY BRIEF", 70, 62, { size: 20, weight: 800, color: "#b9d9cc" });
    roundRect(ctx, 70, 92, 114, 54, 12, "#e6f3ed");
    text(ctx, "NVDA", 127, 129, { size: 24, weight: 850, color: "#075640", align: "center" });
    text(ctx, "輝達 NVIDIA", 206, 135, { size: 52, weight: 700, color: "#ffffff", family: 'Georgia, "PingFang TC", serif' });
    text(ctx, "NASDAQ · AI 加速運算／半導體 · 1993 年創立", 72, 196, { size: 22, color: "#d7eae2" });
    text(ctx, "$224.09", W - 72, 130, { size: 54, weight: 750, color: "#ffffff", align: "right", family: "Georgia, serif" });
    text(ctx, "+3.03%  ·  2026/08/12 收盤", W - 72, 179, { size: 22, weight: 650, color: "#91e0ba", align: "right" });

    text(ctx, "公司品質", 72, 303, { size: 19, weight: 800, color: "#71847f" });
    text(ctx, "優良 · 92 / 100", 72, 351, { size: 38, weight: 750, color: "#075640", family: 'Georgia, "PingFang TC", serif' });
    wrapText(ctx, "AI 基礎建設的全端平台領導者：由 GPU 延伸到網路、系統與軟體。營運與現金流強勁，但高預期、客戶集中與出口管制會放大波動。", 392, 303, 975, 32, { size: 22, weight: 550, color: "#334e47", maxLines: 3 });

    text(ctx, "簡易沿革｜從圖形晶片到 AI Factory", 72, 416, { size: 22, weight: 800, color: "#10231f" });
    const history = [["1993", "創立", "3D 圖形"], ["1999", "GPU", "GeForce 256"], ["2006", "CUDA", "通用平行運算"], ["2012", "AI", "加速 AlexNet"], ["今日", "全端平台", "AI Factory"]];
    history.forEach((item, index) => {
      const x = 70 + index * 264;
      if (index < history.length - 1) text(ctx, "→", x + 244, 493, { size: 25, weight: 800, color: "#86a499", align: "center" });
      roundRect(ctx, x, 444, 224, 112, 18, index === 4 ? "#075640" : "#f3f5f1", index === 4 ? "#075640" : "#dce3dd");
      text(ctx, item[0], x + 22, 475, { size: 17, weight: 800, color: index === 4 ? "#b9d9cc" : "#0f7a5a" });
      text(ctx, item[1], x + 22, 510, { size: 24, weight: 800, color: index === 4 ? "#ffffff" : "#10231f" });
      text(ctx, item[2], x + 22, 539, { size: 16, color: index === 4 ? "#d7eae2" : "#71847f" });
    });

    const statY = 608;
    const statW = 246;
    const statGap = 18;
    [["市值", "$5.42T"], ["EPS · TTM", "$6.53"], ["P/E · TTM", "34.32×"], ["P/B", "27.74×"], ["P/S · TTM", "21.39×"]].forEach((item, index) => {
      roundRect(ctx, 70 + index * (statW + statGap), statY, statW, 112, 18, "#f3f5f1", "#dce3dd");
      text(ctx, item[0], 92 + index * (statW + statGap), statY + 34, { size: 18, weight: 700, color: "#71847f" });
      text(ctx, item[1], 92 + index * (statW + statGap), statY + 82, { size: 32, weight: 750, color: "#10231f", family: "Georgia, serif" });
    });

    text(ctx, "主要指數", 72, 780, { size: 20, weight: 800, color: "#10231f" });
    const indexes = ["DJIA", "S&P 500", "NASDAQ", "NDX 100", "SOX", "RUSSELL 1000"];
    indexes.forEach((label, index) => {
      const x = 70 + index * 216;
      roundRect(ctx, x, 800, 198, 52, 26, "#e5f2ec", "#bcd5c8");
      drawPosterIcon(ctx, "check", x + 14, 813, 26, { color: "#0f7a5a" });
      text(ctx, label, x + 50, 834, { size: 17, weight: 750, color: "#075640" });
    });

    text(ctx, "如何營運與獲利", 72, 908, { size: 22, weight: 800, color: "#10231f" });
    const models = [
      ["chip", "硬體與系統", "GPU、AI 系統與網路設備是核心收入"],
      ["platform", "全端平台化", "把單一晶片商機擴大為整座 AI Factory"],
      ["code", "軟體生態", "CUDA、函式庫與 SDK 提高開發黏著"]
    ];
    models.forEach((item, index) => {
      const x = 70 + index * 438;
      roundRect(ctx, x, 936, 420, 126, 18, index === 1 ? "#e8f3ed" : "#f3f5f1", "#d7e1da");
      drawPosterIcon(ctx, item[0], x + 22, 958, 46, { color: "#ffffff", background: "#075640" });
      text(ctx, item[1], x + 86, 979, { size: 22, weight: 800, color: "#10231f" });
      wrapText(ctx, item[2], x + 86, 1011, 305, 26, { size: 17, color: "#526761", maxLines: 2 });
    });
    text(ctx, "部門營收與獲利占比｜FY2027 Q1", 72, 1116, { size: 20, weight: 800, color: "#10231f" });
    text(ctx, "法定部門口徑 · GAAP", W - 72, 1116, { size: 16, color: "#71847f", align: "right" });
    roundRect(ctx, 70, 1140, 1300, 206, 16, "#f3f5f1", "#dce3dd");
    ctx.fillStyle = "#e6ebe7";
    ctx.fillRect(70, 1140, 1300, 44);
    text(ctx, "營運部門", 94, 1169, { size: 15, weight: 800, color: "#71847f" });
    text(ctx, "營收／占比", 640, 1169, { size: 15, weight: 800, color: "#71847f" });
    text(ctx, "營業利益／占比", 1030, 1169, { size: 15, weight: 800, color: "#71847f" });
    text(ctx, "Compute & Networking", 94, 1224, { size: 22, weight: 800, color: "#10231f" });
    text(ctx, "資料中心加速運算 · 網路 · AI 系統 · 車用", 94, 1253, { size: 16, color: "#526761" });
    text(ctx, "$74.55B", 640, 1219, { size: 26, weight: 800, color: "#075640", family: "Georgia, serif" });
    roundRect(ctx, 640, 1232, 280, 12, 6, "#dce7e1");
    roundRect(ctx, 640, 1232, 256, 12, 6, "#0f7a5a");
    text(ctx, "91.3%", 928, 1244, { size: 16, weight: 800, color: "#075640" });
    text(ctx, "$53.34B", 1030, 1219, { size: 26, weight: 800, color: "#163a55", family: "Georgia, serif" });
    roundRect(ctx, 1030, 1232, 250, 12, 6, "#dce4e9");
    roundRect(ctx, 1030, 1232, 237, 12, 6, "#163a55");
    text(ctx, "94.8%", 1288, 1244, { size: 16, weight: 800, color: "#163a55" });
    ctx.strokeStyle = "#dbe2dc";
    ctx.beginPath(); ctx.moveTo(94, 1271); ctx.lineTo(1346, 1271); ctx.stroke();
    text(ctx, "Graphics", 94, 1311, { size: 21, weight: 800, color: "#10231f" });
    text(ctx, "GeForce 遊戲 GPU · RTX 專業視覺化", 260, 1311, { size: 16, color: "#526761" });
    text(ctx, "$7.07B · 8.7%", 640, 1311, { size: 20, weight: 750, color: "#075640" });
    text(ctx, "$2.94B · 5.2%", 1030, 1311, { size: 20, weight: 750, color: "#163a55" });
    text(ctx, "判讀：Compute & Networking 是主要獲利引擎，91.3% 營收貢獻 94.8% 部門營業利益。", 72, 1384, { size: 18, weight: 700, color: "#075640" });
    text(ctx, "備註：未按 Data Center／軟體揭露營業利益，不以營收占比代替獲利占比。", W - 72, 1384, { size: 16, color: "#71847f", align: "right" });

    text(ctx, "產業鏈位置", 72, 1448, { size: 22, weight: 800, color: "#10231f" });
    const chain = [
      ["factory", "上游", "製造與關鍵零組件", "晶圓 · 先進封裝 · HBM"],
      ["platform", "NVIDIA", "全端協同設計", "架構 · 晶片 · 網路 · 系統 · 軟體"],
      ["cloud", "下游", "多元算力客戶", "雲端 · 企業 · 政府 · 車用 · 遊戲"]
    ];
    chain.forEach((item, index) => {
      const x = 70 + index * 438;
      if (index < 2) text(ctx, "→", x + 429, 1529, { size: 29, weight: 800, color: "#86a499", align: "center" });
      roundRect(ctx, x, 1476, 420, 138, 18, index === 1 ? "#075640" : "#f3f5f1", index === 1 ? "#075640" : "#dce3dd");
      drawPosterIcon(ctx, item[0], x + 22, 1492, 42, { color: index === 1 ? "#ffffff" : "#075640", background: index === 1 ? "#ffffff14" : "#e5f2ec", border: index === 1 ? "#ffffff35" : "#bfd5ca" });
      text(ctx, item[1], x + 78, 1519, { size: 17, weight: 800, color: index === 1 ? "#b9d9cc" : "#0f7a5a" });
      text(ctx, item[2], x + 24, 1555, { size: 24, weight: 800, color: index === 1 ? "#ffffff" : "#10231f" });
      text(ctx, item[3], x + 24, 1588, { size: 17, color: index === 1 ? "#d7eae2" : "#526761" });
    });
    text(ctx, "市場位置：AI 加速運算平台領導者 · 前三大直接客戶合計占營收 54%", 72, 1653, { size: 18, weight: 700, color: "#163a55" });
    text(ctx, "備註：精確 AI GPU 市占率因口徑不同，本期未提供。", W - 72, 1653, { size: 16, color: "#71847f", align: "right" });

    text(ctx, "基本面｜FY2027 Q1", 72, 1718, { size: 22, weight: 800, color: "#10231f" });
    card(ctx, 70, 1746, 305, 126, "營收", "$81.6B", "年增 85%", "green");
    card(ctx, 393, 1746, 305, 126, "GAAP 毛利率", "74.9%", "季減 0.1ppt", "gold");
    card(ctx, 716, 1746, 305, 126, "自由現金流", "$48.6B", "約為淨利 83%", "green");
    card(ctx, 1039, 1746, 331, 126, "庫存", "$25.8B", "季增約 20.5% · 追蹤", "red");
    roundRect(ctx, 70, 1890, 1300, 72, 16, "#075640");
    text(ctx, "Q2 指引  營收 $91.0B ±2%", 96, 1935, { size: 27, weight: 800, color: "#ffffff" });
    text(ctx, "GAAP 毛利率 74.9% ±0.5ppt · 未假設中國資料中心運算收入", 1340, 1933, { size: 18, color: "#d7eae2", align: "right" });

    text(ctx, "技術線型｜C 訊號矩陣 · 2026/07/28", 72, 2022, { size: 22, weight: 800, color: "#10231f" });
    roundRect(ctx, 70, 2050, 850, 230, 16, "#f3f5f1", "#dce3dd");
    ctx.fillStyle = "#e6ebe7"; ctx.fillRect(70, 2050, 850, 42);
    text(ctx, "觀察面向", 94, 2078, { size: 14, weight: 800, color: "#71847f" });
    text(ctx, "數值關係", 300, 2078, { size: 14, weight: 800, color: "#71847f" });
    text(ctx, "訊號", 580, 2078, { size: 14, weight: 800, color: "#71847f" });
    text(ctx, "短線趨勢", 94, 2122, { size: 17, weight: 750 }); text(ctx, "價 > MA20、價 < MA50", 300, 2122, { size: 16, color: "#526761" }); text(ctx, "整理", 580, 2122, { size: 16, weight: 800, color: "#895c17" });
    text(ctx, "中期趨勢", 94, 2161, { size: 17, weight: 750 }); text(ctx, "價 > MA100", 300, 2161, { size: 16, color: "#526761" }); text(ctx, "偏多", 580, 2161, { size: 16, weight: 800, color: "#075640" });
    text(ctx, "長期趨勢", 94, 2200, { size: 17, weight: 750 }); text(ctx, "價 > MA200", 300, 2200, { size: 16, color: "#526761" }); text(ctx, "偏多", 580, 2200, { size: 16, weight: 800, color: "#075640" });
    text(ctx, "動能／波動", 94, 2239, { size: 17, weight: 750 }); text(ctx, "RSI 51.09 · 布林中上段", 300, 2239, { size: 16, color: "#526761" }); text(ctx, "中性留意", 580, 2239, { size: 16, weight: 800, color: "#895c17" });
    roundRect(ctx, 940, 2050, 430, 108, 16, "#e8f3ed", "#c8ded2");
    text(ctx, "分析師共識 · 37 位", 966, 2084, { size: 16, weight: 800, color: "#71847f" });
    text(ctx, "STRONG BUY", 966, 2124, { size: 28, weight: 800, color: "#075640", family: "Georgia, serif" });
    text(ctx, "36 買進 · 1 持有 · 0 賣出", 966, 2148, { size: 15, color: "#526761" });
    roundRect(ctx, 940, 2172, 430, 108, 16, "#fbf1dc", "#ead6ab");
    text(ctx, "平均目標價", 966, 2206, { size: 16, weight: 800, color: "#895c17" });
    text(ctx, "$309.94", 966, 2248, { size: 32, weight: 800, color: "#895c17", family: "Georgia, serif" });
    text(ctx, "參考價 $206.84 · 公開樣本會變動", 1340, 2248, { size: 14, color: "#526761", align: "right" });

    ctx.fillStyle = "#163a55";
    ctx.fillRect(0, 2330, W, 70);
    text(ctx, "客戶一句話｜獲利集中於 Compute & Networking；成長與現金流強，仍須追蹤資本支出、庫存、出口限制與估值。", 72, 2372, { size: 20, weight: 650, color: "#ffffff" });
    text(ctx, "研究摘要，不構成投資建議", W - 72, 2372, { size: 15, color: "#b9cbd4", align: "right" });
  }

  function downloadPoster() {
    drawPoster();
    const link = document.createElement("a");
    link.download = "NVDA-equity-brief-2026-08-12.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    showToast("1440 × 2400 PNG 已產出 · 技術面採 C 型");
  }

  exportButton.addEventListener("click", downloadPoster);
  visualDownload.addEventListener("click", downloadPoster);

  drawPoster();
})();
