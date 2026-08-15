# Stock Brief｜標的透視

把美股基本面、營運與獲利結構、技術位階及分析師預期，整理成客戶容易閱讀的詳盡文字報告與 1440 × 2400 一頁圖示。

> 本 repository 是與 Alpha Dashboard 分離的公開版本。目前提供 NVDA、TER 兩份可核對的示範報告；不包含任何銀行 FCN 報價、客戶資料、登入憑證或付費資料來源內容。

![Stock Brief 詳盡文字版](./stock-brief-page-preview.png)

## 功能

- 詳盡文字版：公司快照、指數成分、基本面、公司沿革、營運模式、產業鏈、財務健康、風險與分析師預期。
- 一頁圖示版：以程式繪製 1440 × 2400 PNG，避免生成式圖片文字錯誤或字體過小。
- 分部營收與獲利：營收占比與法定分部獲利分開標示，不以營收占比假冒獲利占比。
- 技術面三種檢視：A 儀表摘要、B 價格座標、C 訊號矩陣；複製與圖片輸出固定採 C。
- 最近五檔本機快取：重複代號直接開啟既有結果，第六檔淘汰最久未使用者。
- 響應式版面：支援桌面、平板、手機與鍵盤操作。
- 公開示範：NVDA 與 TER；其他股票目前不會以假資料回應。

## 快速開始

不需要安裝套件。在 repository 根目錄執行：

```sh
python3 -m http.server 4317
```

然後開啟：

- `http://localhost:4317/`：NVDA 示範
- `http://localhost:4317/ter.html`：TER 示範

## 本機快取

快取使用瀏覽器 `localStorage`，key 為 `equityBrief.recentReports.v1`。

- 每份紀錄保存代號、公司、報告路徑、資料日期、產製版本及文字／圖片所需的 payload。
- 最多保存五檔；重複開啟會移至第一位，第六檔會淘汰最久未使用者。
- 不會同步至 GitHub、Alpha Dashboard 或任何外部服務。
- Safari、Chrome 與 Codex 內建瀏覽器各自擁有獨立快取。
- 若瀏覽器禁止本機儲存，會退回當前頁面的暫時記憶體快取。

## 資料與限制

- 示範報告是特定日期的研究快照，不是即時行情。
- 所有財務數據與指數成分應在正式使用前重新核對原始來源。
- 第三方分析師共識可能因樣本、資料商與更新時間而不同。
- 目前尚未接入自動研究、行情 API、雲端資料庫、登入、FCN 報價或多標的比較。
- 公開版只引用可公開查核的公司公告、SEC 文件、指數資料與市場資料頁面；詳見 [DATA_SOURCES.md](./DATA_SOURCES.md)。

## 安全與隱私

- 不要把 API Key、Cookie、銀行或券商登入資訊寫入程式碼。
- `.env`、本機快取、產製結果與私人資料已列入 `.gitignore`。
- 發現安全問題請依 [SECURITY.md](./SECURITY.md) 私下回報，不要在公開 Issue 貼出憑證或個資。

## 驗證

```sh
node --check app.js
node --check ter.js
node --check recent-reports.js
python3 scripts/validate.py
```

GitHub Actions 也會在 push 與 pull request 時執行相同檢查。

## Roadmap

- 將硬編碼示範資料改為可驗證的結構化 JSON。
- 接入自動研究與來源信心度流程。
- 加入可選的本機／雲端報告資料庫與版本比較。
- 加入多標的比較及 FCN 條件頁面。
- 以獨立模組方式選擇性整合 Alpha Dashboard，同時保留本 repository。

歡迎閱讀 [CONTRIBUTING.md](./CONTRIBUTING.md) 後提交 Issue 或 Pull Request。

## 免責聲明

本專案僅供研究整理、教育及軟體示範，不構成投資建議、招攬、報酬保證或任何金融商品推薦。使用者應自行核對資料並諮詢合格專業人士。

## License

[MIT](./LICENSE)

---

## English

Stock Brief turns U.S. equity research into a detailed client-readable report and a programmatically rendered 1440 × 2400 visual summary.

The public demo currently includes NVDA and TER. It features company and index snapshots, operating and profit mix, value-chain analysis, financial health, three technical-analysis views, analyst expectations, PNG export, and a five-entry browser-local LRU cache.

This repository contains no brokerage credentials, bank FCN quotations, customer data, paid-data exports, or API secrets. Demo values are dated research snapshots and must be revalidated before use. Nothing in this project constitutes investment advice.
