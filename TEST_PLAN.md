# Test Plan — Phase 1
## 已執行
`npm test`: 27 passed, 0 failed, 0 skipped，完整輸出 TEST_RESULTS.txt。
`tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM src/model.ts`: passed.
TypeScript transpileModule main.tsx: 0 syntax diagnostics（非完整型別檢查）。

## 本機待執行
1. `npm install`（產生 lockfile）、`npm test`、`npm run test:vitest`、`npm run build`；回報完整輸出。
2. `npm run dev`，localhost 首次開啟空白資料；建立虛構學生：固定、需確認、同名；編輯姓名及停用，搜尋、顯示停用、再啟用。
3. 新增分類便當/鍋貼；餐廳名稱、無門檻/0/500、公休、臨時日期、電話、備註；編輯、停用、重新啟用。重複分類/餐廳拒絕；不合法金額或日期拒絕。
4. 重新整理後資料相同；今日預設計數、排程可用資料數與啟用狀態吻合；不得誤稱正式當日人數。
5. DevTools responsive 320/375/390/430 px 與 desktop：無水平溢出、表單可操作、導覽不蓋內容；實際 iOS Safari/Android Chrome 待 HTTPS 測試。
6. 無真實學生資料。模擬儲存損壞、quota 拒絕：既有資料不被清除或覆寫；顯示錯誤。使用隔離的測試瀏覽器。
7. `npm run preview`：正式 build 可載入；GitHub Pages 子路徑實際驗證延至 Phase 5。

Phase 1 Gate：上述本機檢查與人工測試通過後才進 Phase 2。尚未測試的項目不能宣稱通過。

## Phase 1 使用者回報 — 2026-12-01
30/30 自動化、11/11 人工驗收、Vite 7.3.8 build、npm audit / --omit=dev 0。未聲稱實體手機已測。

## Phase 2A/2B 候選版驗收
1. 停止舊 dev server，備份原始碼/lockfile，套用更新包；保留同一 localhost origin 及既有網站資料。npm.cmd version 0.2.0 --no-git-tag-version（保留依賴版本），npm.cmd audit、npm.cmd test（預期 48）、npm.cmd run test:vitest（預期 3）、npm.cmd run build。任何失敗停止驗收並回報完整輸出。
2. 初次打開新頁後原學生、餐廳及分類仍存在；先匯出 JSON 備份。今日固定勾選、需確認預設待確認；按訂餐/不訂餐/再按恢復待確認；固定學生取消後人數即時正確。
3. 明日預設不繼承今日選擇；返回及重整後保存的今日狀態仍在。新增學生後既有快照不被修改；按加入新學生保留原狀態；改名/停用學生不改寫舊快照。
4. 切換過去未記錄日：不可自動顯示為已完成。建立需確認；修改過去日期需確認，取消不得改寫。週末不得建立。
5. 月曆週日置左、週六置右（2026-12-01 應在週二欄）、換月/跨年/返回本月，點日期進入正確詳細頁；手動選餐廳後月曆顯示分類與人數、返回日期顯示完整餐廳名稱。測試公休餐廳不出現在候選，重複餐廳/分類警告取消不改、明確例外可存，14天邊界合法。
6. 複製摘要人數及名單正確；未保存日期先保存；備份還原確認/取消、無效 JSON 拒絕且不覆寫；只用虛構資料測試，保留原備份。
7. 320/375/390/430 px：五頁底部導覽、月曆、每日姓名/確認按鈕及日期欄無溢出或遮蓋；實體 Safari/Chrome 留 Phase 4。自動排程仍顯示尚未開放。

## Phase 3 candidate
- 62 Node 測試、核心 strict tsc、TSX 語法通過；本機應再跑 npm.cmd test、npm.cmd run test:vitest、npm.cmd run build、npm.cmd audit，預期 62+3。
- 升級前由舊版下載備份，保存原始碼與 lockfile；新版既有名單、月曆及餐廳保留。
- 今日固定預設收合、需確認展開；各自收合不改人數，切頁返回保持，管理頁搜尋結果展開。
- 測試 5 分類、每類2家：下週抽籤，預覽取消不改，套用後月曆同步；次週不重複餐廳；第三週14天合法。
- 鎖定日期重抽不改；跳過不計數，恢復後重選；單日重抽不改其他日；公休、停用、未來衝突排除；不足時預覽顯示未安排日期，不自動放寬。
- 新增學生後已排程未確認日期應使用新名單；已有確認紀錄重抽保留。
- 在虛構資料或隔離瀏覽器測試下載備份、還原確認/取消、無效檔拒絕、名單與餐廳/排程及鎖定/跳過均恢復。不要在真實資料直接測試覆寫。
- 手機 320/375/390/430px、實體手機、鍵盤操作及觸控、底部選單不遮擋。


## V0.3.1 分類顏色人工驗收
1. 舊資料直接升級，學生、餐廳、歷史紀錄均保留；分類無需重新新增。
2. 新增數個分類，各有不同預設色；選色票或原生選色器、儲存、重整後顏色保留。
3. 改色後餐廳、今日、排程、過去及未來月曆同步；日期及人數不改變。
4. 白、黑、黃背景文字清楚；手機 320/375/390px 不溢出。
5. 備份還原保留顏色；舊備份無色碼可讀取。
6. 空白排程重抽、更換正常；休息及恢復訂餐文案正確。
7. Node 69 項、Vitest 3 項、完整 build 及 audit。

## V1.0.0 Release gate
1. 先以舊版下載真實資料備份（若有），備份專案；覆蓋增量更新，不改依賴；npm.cmd version 1.0.0 --no-git-tag-version、npm.cmd test（75）、npm.cmd run test:vitest（3）、npm.cmd run build、npm.cmd audit、npm.cmd audit --omit=dev。所有輸出核實後才發布。既有 69 Node 測試及 3 Vitest 應無回歸。
2. Production preview（通常 localhost:4173）使用虛構資料，空白首次引導可關閉、按鈕導到正確頁。建立學生、餐廳、顏色、選餐廳、日期名單及鎖定/休息；下載備份檔，修改虛構資料，再從備份還原。確認/取消、錯誤檔拒絕不覆寫、重整後資料完全一致。正式網址和 preview/dev 各自資料隔離。
3. 檢查 dist 只有核准靜態檔、sw.js、manifest、圖示；Chrome Application 檢查 worker 已安裝且 scope 正確，重新載入確保 controlled；選 Offline 或飛航模式再開啟相同網址，確認今日、月曆、排程及修改/重整持久化。測試恢復連線。更新另一 build 時先關閉所有舊頁，重新開啟應使用新版，資料保留；不同 scope cache 不受刪除。Node 模擬測試不是實際瀏覽器驗收。
4. GitHub main 手動工作流通過，確認正式 HTTPS project subpath（含 trailing slash）載入 manifest/sw/icons/js/css。iPhone Safari、Android Chrome 至少在可取得裝置驗證主畫面及離線；不可把未取得裝置標為 PASS。正式網址不會自動繼承 localhost 名單。
5. V0.3.1 使用者人工通過 10/15，待驗收：14日跨週限制、休息/恢復、下載備份、還原、完整資料持久化。前兩項可留 UAT 觀察（既有單元測試已覆蓋核心）；備份/還原與持久化在發布前用虛構資料驗證。記錄失敗及回報，不把未驗收標成通過。

- UI 修訂：空白資料首次引導顯示四步驟，安裝說明可收合；三個管理按鈕正確導航，關閉引導後可從使用說明再次查看。檢查今日無「確認預設名單」，修改或複製摘要仍儲存當日紀錄；歷史紀錄建立功能仍在。實體 iPhone / Android 安裝及資料保留待驗收。
