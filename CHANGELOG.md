# Changelog
## V0.1.0 Alpha — 2026-12-01
- updated: 專案命名、繁體中文手機優先 UI、四頁導覽。
- added: 學生/餐廳/分類管理、搜尋、停用、自訂公休及外送門檻。
- added: 版本化本機資料及嚴格驗證；損壞資料禁止覆寫。
- added: 27 個 Node 資料層測試及 3 個待執行 Vitest smoke tests。
- added: GitHub Pages 手動部署 workflow（須先生成 lockfile）。
- pending: npm install、完整 build、手機人工驗收。今日及排程頁仍是明確標示的 Phase 1 框架。

## V0.1.0 驗收收尾 — 2026-12-01
- verified (使用者本機): 27 Node + 3 Vitest，11/11 人工驗收，完整 TypeScript/Vite build。
- updated (使用者本機): Vite 7.3.8 / Vitest 4.1.12；完整與 production audit 均 0，tinypool 不在列出的依賴樹。保留本機 lockfile。

## V0.2.0 Alpha candidate — 2026-12-01
- added: 每日確認、日期快照、即時人數、歷史確認、摘要複製。
- added: 五頁導覽、月曆、手動選餐廳與限制檢查、資料連動。
- added: schema v1 → v2 非破壞性讀取遷移、JSON 備份/還原與原始資料匯出。
- updated: 底部導覽 SVG 圖示及手機版排版。
- verified: 47 Node tests (27 舊 + 20 新)、核心 strict tsc、TSX syntax transpile。
- pending: 本機完整 tsc/Vite/Vitest、人工及實體手機驗收；未部署。自動排程、假日跳過、鎖定及 PWA 待後續。

## V0.2.0 Alpha candidate — 月曆顯示修訂
- updated: 月曆週日置左、週六置右；同步調整日期格偏移。訂餐日及週一至週日排程週期不變。
- added: 48 個月份的欄位對齊回歸測試；保留週一排程週期測試。

## V0.3.0 Alpha candidate — 2026-12-01
- updated: 今日及學生管理名單可展開/收合，今日固定預設收合、需確認展開；當次頁面切換保留。
- updated: 精簡餐廳卡與學生列、確認操作自動保存、備份改用直觀中文。
- added: 每週分類優先隨機回溯、公休與14天/同週限制、預覽套用、部分解提示、鎖定、跳過、單日重抽、手動更換；月曆同步。
- added: schema v3 遷移、排程與名單快照建立時機分離。
- verified: 62 Node tests、核心 strict tsc、TSX parse；Phase 2 回歸由使用者回報通過，未提供逐項完整輸出，備份還原未做人工測試。
- pending: 完整 React build、Vitest、audit、本機瀏覽器驗收；實體手機、PWA、獨立實際下單確認與正式部署未完成。


## V0.3.1 Alpha candidate — 2026-12-01
- added: 12 色預設色票、原生自訂色彩選擇、自動黑白文字、分類色彩跨頁連動與舊資料相容。
- fixed: ScheduleView 兩處 undefined 防護（整合使用者端先前修復）；休息日顯示文案。
- verified: 69 Node tests、核心 strict tsc。
- pending: 完整 React/Vite build、Vitest、手機人工與備份還原。未部署。

## 1.0.0 — 2026-12-01 (release candidate; not deployed)
- updated: 版本升級目標 1.0.0（取消 0.9 Beta），首次使用導引與手機主畫面說明。
- added: 餐盤/餐具品牌圖示、manifest、Favicon、Apple touch icon、版本化靜態離線 service worker 生成器。
- updated: 備份驗證共用函式、無效備份錯誤提示，原 schema/key 不變。
- updated: GitHub Pages 手動部署工作流 Node 24 + audit gate，保留使用者 lockfile 及套件版本。
- tested: 75 Node tests、核心 strict tsc、TSX 語法檢查通過；其中 6 新測試包括備份往返、非法備份、舊版相容、快取版本、部署資產白名單及 scope/離線模擬。完整 React/Vite/Vitest/audit、實機、部署尚未執行。
- UAT: V0.3.1 使用者回報人工 10/15 PASS；5 項未驗收列 ROADMAP，非失敗亦非 PASS。
- updated: 移除頁首右上角「本機資料」標籤；本機儲存及隱私說明不變。僅驗證文字修改，完整建置待本機執行。

## V1.0.0 介面修訂 — 2026-12-01
- updated: 首次引導新增手機主畫面安裝教學，與使用說明共用內容。
- removed: 確認預設名單按鈕；保留既有自動儲存、歷史紀錄建立及資料格式。
- pending: 本機完整建置、實體手機安裝驗收與重新部署。

## V1.0.1 — 首次使用者回饋（2026-12-01）
- added: 固定學生獨立已確認勾選、分組確認進度、預計/已確認人數與摘要。
- changed: 修改訂餐選擇後需重新確認；每日預設訂餐但未確認。
- migration: schema v4，保留 v1/v2/v3 資料與原 key；舊固定生確認狀態無證據，初始化未確認，不改原訂餐選擇。
- tested: 86 Node tests（75 原有案例按新語意更新、11 新增）、核心 strict tsc、修改 TSX 語法通過；完整 React/Vite/Vitest/audit、瀏覽器、正式部署待本機。
