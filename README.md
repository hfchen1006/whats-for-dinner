# 今天吃什麼 / What's for Dinner — V1.0.1 更新候選版
手機優先晚餐管理工具，週一至週五。公開靜態網頁，真實資料只留在使用者瀏覽器。無登入、無雲端同步，並非自動向餐廳下單。

## 本次為增量更新（基準 V1.0.0 首次使用教學修訂版）
先用舊版下載資料備份，關閉 dev server，備份原始碼及 lockfile。將更新包內容覆蓋至 `D:\whats-for-dinner`（保留 src、tests 等目錄）。不包含 package.json、package-lock.json、node_modules、dist；保留已修復的 Vite 7.3.8 / Vitest 4.1.12。勿清除網站資料。

```powershell
cd D:\whats-for-dinner
npm.cmd version 1.0.1 --no-git-tag-version
npm.cmd test
npm.cmd run test:vitest
npm.cmd run build
npm.cmd audit
npm.cmd audit --omit=dev
npm.cmd run preview
```
預期 86 Node + 3 Vitest；完整 React 建置與新版本 audit 待本機。Preview 預設 localhost:4173，與 dev 的 localhost:5173 資料隔離。請使用虛構資料測試，或用備份搬移。

## 使用方式
1. 學生：新增姓名、固定訂餐或需確認、備註；停用保留歷史。
2. 餐廳：新增自訂分類及顏色，再新增餐廳、固定/臨時公休、外送門檻（選填）。建議 5 種分類、10 家以上餐廳；公休可能提高需求。
3. 排程：選週、隨機產生、預覽並套用，支援單日重抽、鎖定、更換、休息與恢復訂餐。同週分類不重複、滾動 14 天餐廳不重複；手動例外需明確確認。
4. 今日：固定學生預設勾選「訂餐」，「已確認」預設不勾；修改訂餐選擇後須重新確認。需確認學生保持三態操作。統計分開預計訂餐、已確認訂餐/不訂餐與待確認；摘要標明預計名單。第一次修改或複製摘要保存快照，再逐次自動儲存。
5. 月曆：週日開頭，點日期看完整紀錄。配色與餐廳分類同步。

## 資料與備份
Schema v4，原 key `whats-for-dinner:store:v1` 不變。v1/v2/v3 讀取遷移，固定學生原訂餐選擇保留，因舊版未記錄獨立確認狀態，舊日固定學生一律未確認；不改寫舊有訂餐人數、餐廳及名單。首次儲存才寫入 v4。部署前先備份；請勿直接降版。今日 → 資料備份 → 下載備份；換手機或網址後從備份還原，將取代目前資料，先保存原本資料。無效備份拒絕；原始網站資料損壞時一般寫入/還原鎖定，允許匯出原始資料供修復。只用單分頁管理，不支援多人同步。資料與備份含姓名、未加密，請勿提交 GitHub 或公開。不要清除網站資料。

## 手機主畫面及離線
iPhone Safari：分享 → 加入主畫面；Android Chrome：選單 → 安裝應用程式/加入主畫面。依瀏覽器版本可能有差異。正式 HTTPS 網頁或 localhost production preview 首次在線載入後，等待 service worker 安裝，重新開啟或重整一次，才測試離線。dev server 不註冊 worker。離線快取僅包含建置靜態檔案，不含本機名單、備份或網路 API。新版 worker 等舊頁面全部關閉才啟用；關閉全部此網站分頁及主畫面視窗，再重新開啟。清除快取與網站資料可能造成名單遺失，不要以此作日常更新方式。不同網址/瀏覽器/主畫面環境的儲存可能隔離，必要時備份搬移。

## GitHub Pages
1. 確認測試、建置、audit 與 TEST_PLAN 的發布必要項目通過。`dist/sw.js`、manifest、icons 必須存在。
2. 建立公開 repository `whats-for-dinner`；提交原始碼與本機已驗證的 package-lock.json（勿提交任何真實姓名、備份、node_modules 或 dist）。確認 git status / staged files。不要把備份放進專案；.gitignore 不是完整防止個資外洩的機制。
3. Settings → Pages → Source 選 GitHub Actions。現有 `.github/workflows/pages.yml` 在 main 手動執行，Node 24、npm ci、audit、兩套測試、build、上傳 dist。
4. Actions → Deploy Pages → Run workflow (main)。成功後開啟 workflow 提供的 HTTPS 網址；實際驗證子路徑、實體手機、離線及備份。V1.0.0 已由使用者分享予朋友；V1.0.1 尚未部署。

## 驗收狀態
V0.3.1 使用者回報回歸通過；人工 10/15 PASS、0 已知失敗、5 待驗收。V1.0.0 本機測試由使用者回報通過，已分享朋友試用。V1.0.1 候選在開發環境 86 Node 測試、核心 strict tsc、修改 TSX 語法檢查通過；完整 React 型別檢查、Vitest、Vite build、audit、實際瀏覽器/PWA 與部署待驗證。詳見 TEST_RESULTS.txt / TEST_PLAN.md。既有未驗收項目不視為通過。

首次使用引導先顯示可略過的手機主畫面安裝教學（iPhone Safari / Android Chrome），建議安裝後再輸入名單；既有使用者可從「使用說明與加入主畫面」查看。當日名單於修改或複製摘要時自動儲存，不必另外確認預設名單。
