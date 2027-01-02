# AGENTS.md：虹彩六號 戰術桌遊（網頁版）交接說明

給接手的 AI 程式助理（Codex 等）。**動手前先讀完這份。** 這份是精簡版（Codex 只會自動讀進 AGENTS.md 前 32 KiB）；每一版的細節記錄在 [`docs/HISTORY.md`](docs/HISTORY.md)，要改某個功能前，先用 `grep -n "vNNN\|函式名" docs/HISTORY.md` 查那一版當時怎麼做、踩過什麼坑。

---

## 0. 三十秒摘要

- 《Rainbow Six Siege – The Board Game》的粉絲網頁版：對戰電腦、新手教學、訓練關卡、線上配對／自訂房間／組隊、培養自訂幹員、商店、成就、獎盃段位、排行榜、好友、名片。
- 線上版：**https://r6-boardgame.github.io/**（GitHub Pages，`main` 分支根目錄直接發佈，**push 到 main 就是上線**）。
- **目前版本：v498**（2027-01-02）。下一版是 **v499**。
- 沒有 build、沒有 npm 專案、沒有框架。**整個遊戲幾乎都在 `index.html` 一個檔案裡**（約 8 MB、1.5 萬行，含超長的單行 base64 / 內嵌函式庫）。
- 使用者（「吾主」）講**繁體中文**，主要用**手機**看。回覆請用繁中、口語、先講結果。

## 1. 使用者的工作規則（最重要，照做）

1. **做好的改動直接合併上線，不用等使用者回 OK。** 順序：**先上線，再測試**；有問題再改，沒問題就不動。
2. 例外：**大的 UI／美術改動**，使用者會說「先出示意圖／先給我看」，那就先截圖（手機＋電腦各一張）給他，確認後才上線。新風格類功能（例如微縮模式）預設做成**網址參數開關、預設關閉**，不影響原畫面。
3. **不要動到使用者沒提到的 UI。** 只改被要求的那一塊。
4. 手機直式和電腦都要能玩、版面要精緻。**手機只有直式介面**（橫放也維持直式，v262 使用者指定）。
5. 畫面**不能捲動**（成就頁、商店、部分清單框內例外）。
6. 英文字變長時**不要縮小字級**，改放大格子或換短同義詞。
7. 使用者給的素材（立繪、背景、段位圖）優先用原圖；不要自己生成角色圖去取代使用者的人物。
8. 不清楚的地方，選最可能的解讀先做，回覆時說你選了哪個解讀。

## 2. 檔案地圖

| 路徑 | 內容 |
|---|---|
| `index.html` | **整個遊戲**：CSS、HTML、所有 JS、規則書 Markdown、幹員資料、多語系表、部分 base64 圖。唯一原始碼，直接改它。 |
| `portrait.html` / `portrait.js` | 手機入口：偵測手機後進同源 `portrait.html`，用 iframe（id `r6PortraitFrame`）載入遊戲並反向旋轉，讓橫放仍是直式。 |
| `pve257.js` / `pve257.css` | 電腦版（≥1000×620）對戰電腦七步「戰術簡報」選單（v259）。 |
| `pick330.js` | 4v4 與線上對戰的揭曉、選角、裝備、確認畫面（v330），樣式共用 `pve257.css`／`desk311.css`（選擇器 `:is(#wiz,#pk330)`）。 |
| `lobby-editor.html` | 「遊戲畫面編輯器」（v280–v282）：不從遊戲連結，直接開網址。預覽遊戲、調整大廳背景／每名幹員立繪位置、任意元件的位置／大小／文字／隱藏，按 Publish 透過 GitHub API（瀏覽器內輸入 token）直接 commit `data/lobby.json`、`data/ui.json` 到 main。**commit 訊息像 `lobby: publish from lobby editor` 的就是它產生的，不要回退。** |
| `data/skills.csv` | 技能名稱／說明／數值表（`tblLoad('r6skills',[SKILL_SHEET,'data/skills.csv'],skApply)`，會覆蓋程式內預設）。`SKILL_SHEET` 可填 Google Sheet 發佈的 CSV 網址（目前空）。 |
| `data/achievements.csv` | 成就表（id、圖示、成就名稱、達成條件），`achApply` 會蓋掉 `ACH`。 |
| `data/lobby.json`, `data/ui.json` | 編輯器輸出，遊戲啟動時 fetch 套用。 |
| `fb/app.js`, `fb/auth.js`, `fb/firestore.js` | Firebase compat SDK 的本地副本（Google 登入＋雲端存檔），由 `fbLoad()` 動態載入。 |
| `img/` | `face/`、`face_s/` 頭像；`aim/` 瞄準圖；`cop/` 培養幹員立繪；`av/` 頭像；`map/` 地圖封面；`bar/` 吧台場景素材（Poly Haven CC0）；`rank/` 段位徽章（使用者提供的圖切的）；`ach/` 成就徽章；`ui/` 各版 UI 素材（多半帶版號子目錄，裡面常有 README 記來源）。 |
| `snd/` | 音效與音樂（真實錄音／使用者 Foley 素材）。 |
| `tests/*.cjs` | Playwright 回歸腳本（見 §5）。少數 `.html` 是測試用頁面。 |
| `docs/HISTORY.md` | 舊版 AGENTS.md：v1–v303 每版的實作細節與坑。 |
| `i3-*.png`, `i4-*.png`, `editor-icon-*`, `*.webmanifest` | PWA 圖示與 manifest（遊戲 `app2.webmanifest`、編輯器 `editor.webmanifest`）。 |
| `blender-1.4.tar.gz` | 以前做模型用的工具包，遊戲不載入，別動。 |
| `.nojekyll` | 讓 Pages 不跑 Jekyll。 |

另一個 repo `aesopfilmedit-svg/r6-siege-the-board-game` 是**很早期的舊快照**（只有一個 4 MB 的 `index.html`，2 個 commit），已不維護。**所有開發都在 `r6-boardgame/r6-boardgame.github.io`。**

使用者的原版桌遊 PDF（規則書、任務手冊、地圖包）和轉錄資料不在 repo 裡；需要時請使用者提供。

## 3. 怎麼讀 `index.html`（很重要）

- 有十幾行是**超長單行**（數萬到數百萬字元：內嵌 MQTT 函式庫、base64 圖片、規則書）。**絕對不要整檔 cat 或用會印整行的指令**，會塞爆 context。
- 正確做法：`grep -n "function 名稱" index.html` 找位置 → `sed -n 'A,Bp' index.html | cut -c1-300` 看片段。搜尋結果也記得 `| cut -c1-200`。
- 行號每版都會變，**一律用搜尋找，不要寫死行號**。
- 改檔用精確字串取代（Python `str.replace` 檢查只出現一次，或編輯工具）。不要用會重排整檔的格式化工具。
- 大致順序：開頭 `<style>` → 內嵌 `mqtt` 函式庫 → **claude.ai 執行環境 shim**（約第 20–100 行，把舊 Artifact 的 `claude.use("db"/"room"/"user")` 轉接到 MQTT／localStorage，**不要刪**）→ Firebase 設定 `FBC`、`R6FB`（Google 登入）→ 編輯器設定套用（`LOBCFG`、`UICFG`）→ HTML → `<script type="text/plain" id="rulesmd">`／`rulesmd_en` 規則書 → `<script id="opdata">` 幹員資料 → 主程式 → 之後一段一段以版本命名的 `<script id="...">` 增補區塊（例如 `<script id="mini302">`）與 `<style id="menus251">` 之類的覆寫樣式。
- 很多功能是用「包裝原函式」加上去的：`const _orig=fn; fn=function(...){ _orig.apply(this,arguments); /* 新行為 */ }`。改某函式時，**grep 全檔看有沒有後面的版本又包了一層**。

## 4. 架構

- **純前端**、全域變數＋全域函式（非模組）。`"use strict"`。
- **3D**：three.js r147（v409 起放在本站 `vendor/three-0.147.0/`，從 npm 原封不動複製，不再走 CDN；含 OrbitControls、GLTFLoader、EffectComposer 後製）。狀態在 `R3`（`R3.mats`、`R3.hq` 畫質、`R3.bar` 場景）。`init3D` → `buildStatic`（牆、地板、門窗）→ `update3D`／`unit3D`（每幀單位）。`size3D`、`setView`、`followCam`、`setupPost`。背景是吧台場景（`barInit`／`barBuild`）。
- **2D UI**：`render()` 是總渲染；`renderPanel`、`renderOpsBar`（上方頭像列）、`renderActs`（動作按鈕）。`SCREEN` 決定選單頁（`title` 大廳、`train`、`lib` 作戰檔案、`board` 排行榜…），大廳畫在 `#tlob`（`lobRender()`；`lobMob()` = 寬 ≤760px 手機版型）。手機底部分頁列 `#gnav`（`lobNav`、`gnavGo`）。電腦工作區 `desktop247`（≥1000×620），選單返回鍵 `menuRoute250`。
- **線上**：
  - 即時資料：`claude.use("db"/"room")` shim → **MQTT**（`BROKERS`：`broker.emqx.io`，備援 `broker.hivemq.com`，可用 `window.R6_BROKERS` 覆寫）。對外介面仿 Firestore（`db.doc(path).onSnapshot/set/get`）。
  - 對戰同步：`games/<code>` 文件＋ **WebRTC 直連**（`rtcStart`，v202），共用計時（v200）。新舊版相容（v201）：改同步格式時要保留舊欄位。
  - 其他集合：`board/`（排行榜）、`picks/`（選角鎖定）、`pt/`（組隊）、`inv/`（邀請）、`on/`（好友上線）、`freq/`、`fans/`（好友請求）。
- **帳號與存檔**：沒登入時用 localStorage（`r6bg.uid`、`r6bg.profile`）。經濟資料 `ECO`（聲望、培養幹員 `ECO.cop`、學長姐 `ECO.alum`、熟練度、稱號、獎盃…）存 localStorage `EKEY`，`ecoSave()` 後 `gaPush()` 推到 **Firebase Firestore `users/<uid>`**（整包 JSON 字串，因為 Firestore 不收巢狀陣列，v106）。Google 登入：`R6FB.signIn()`（popup，失敗改 redirect；直式 iframe 裡要跳到頂層，v256）。**重裝 App 後重新登入不能蓋掉雲端資料**（v285 的坑，見 HISTORY）。
- **音效**：`snd/`，音量 localStorage `r6vol289`／`r6mvol289`。

## 5. 執行、測試、發佈

### 本機執行
```bash
python3 -m http.server 8000   # 開 http://localhost:8000/
```
至少看兩種尺寸：**手機直式 390×844**、**電腦 1400×900**（電腦版很多版面只在 ≥1000×620 啟用）。

### 自動化測試（Playwright）
- 測試是獨立的 Node 腳本，沒有 package.json。需要 `playwright`（全域或用 `R6_PLAYWRIGHT=/path/to/playwright` 指定）。
- 跑法（每個檔案開頭註解有寫）：
  ```bash
  python3 -m http.server 8016 &
  node tests/ach-titles-v301.cjs
  ```
- 環境變數：`R6_TEST_URL`（預設 `http://127.0.0.1:8016/`）、`R6_PLAYWRIGHT`、`R6_CHROME`（Chromium 路徑）、`R6_SHOT_DIR`／`R6_SHOTS`（截圖輸出，預設 `/tmp`）、`R6_THREE_DIR`（本機 three@0.147.0，離線時用）、`R6_VIEW=phone|desktop`。
- 測試套路：開頁 → 等全域函式出現（`page.waitForFunction(()=>typeof X==='function')`）→ 移除 `#boot,#loading,#login,#lgate` → 在 `page.evaluate` 裡直接改全域狀態／呼叫函式（例如 `WZ.step=2;renderWiz()`、`openSettings()`）→ 斷言＋截圖 → **`pageerror` 必須是空的**。
- 測試資料只放在測試瀏覽器記憶體，**不要寫進真的雲端帳號或排行榜**。
- 已知既有失敗：`tests/shield-classes.cjs` 的 `4 !== 3`（v245 以前就存在）。
- 新功能請加 `tests/<功能>-v<版號>.cjs`。

### 發佈流程
1. 改 `index.html`（和需要的素材／資料檔）。
2. 版號 +1。**commit 訊息格式：`vNNN: 一句英文說明`**（例如 `v304: ...`）。透過 PR 合併時 GitHub 會在後面加 `(#PR號)`。
3. 在 `index.html` 的 `NEWS` 陣列（最新在最前）加玩家看得懂的繁中公告：`{d:'YYYY-MM-DD',v:'vNNN',i:['條目']}`，同一天併進同一筆。玩家沒看過最新一筆時，大廳大聲公會有紅點（`newsBadge`，localStorage `newsSeen`）。純內部修正可不寫。
4. 在本檔 §8「最近版本」加一行，詳細實作寫進 `docs/HISTORY.md` 最上面（格式：`- vNNN：做了什麼，關鍵函式／變數，坑，回歸測試檔`）。
5. 合併到 `main` → GitHub Pages 約 1 分鐘內上線。之後再開線上版確認沒有錯誤。
6. 快取：資料檔用 `?t=Date.now()` 讀；新素材建議檔名帶版號（例如 `lobby-phone-v275.jpg`）避免舊快取。

## 6. 慣例與一定要注意的坑

- **多語系**：程式裡的文字一律寫繁中，切英文時 `MutationObserver` 用對照表替換文字節點與 `title`／`placeholder`／`aria-label`。
  - 表：`I18N`（舊手寫）、`I18X`（整句 `'中文':['English','日本語']`）、`I18T`（有變數的句型 `['{0} 摧毀了{1}', '{0} destroyed {1}', …]`）。`trKey` 會試句型→去標點→拆段。
  - **新增／修改任何顯示的中文，要同時在 `I18X` 或 `I18T` 補英文**，否則英文版露中文。主控台 `I18MISS` 列出缺的（日文／韓文缺的在 `I18MISS2`，畫面上先顯示英文，不會露中文）。
  - 語言（v415）：`LANGS`＝繁中 `zh`、简中 `zhs`、`en`、`ja`、`ko`。日文／韓文的表在 `i18n/ja-v416.js`、`ko-v416.js`，简中在 `i18n/zhs-v415.js`（`LX415.<lang>`＝`{x:整句, t:句型, r:I18R 的 re.source, c:幹員卡規則（卡片 id）}`；改了內容要換檔名版本，`lxLoad415` 的路徑一起改）。日韓規則書在 `i18n/rules-<lang>-v416.js`（`RBX416`），打開規則書才載入，改 `#rulesmd` 時這兩份也要改，**只有選那個語言時才用 `lxLoad415` 載入**，進遊戲不多下載。简中＝opencc-js 自動從繁中轉（規則書也轉）。新句子要日文／韓文就加進那兩個檔（以繁中原文當 key），沒加會自動用英文。字型只用系統字型（`html:lang(...)` 的 `--body`），不要加網路字型。
  - canvas 上的字和 `confirm()` 不會自動換，要包 `tt('中文')`。
  - 規則書改中文 `rulesmd` 也要同步 `rulesmd_en`。
  - 幹員卡在英文模式直接用卡片英文原文（`cardText`、`c.g.ab`）。
- **成就改名要三處一起改**：`ACH[].n`、`data/achievements.csv`、`I18X`（v301）。
- **技能文字**：以 `data/skills.csv` 為準（`skText`／`CSK`），改技能說明時 CSV 和英文翻譯同步。
- `nm()` 回傳含 `<b>` 的 HTML，不可 escape；純文字名用 `OPS.name`。
- `catchThrow` 是 async，呼叫要 `await`。`destroyCell` 第三參數 `quiet` 不播音效。
- 電腦版的特殊按鈕是代理手機原生按鈕（`deskSpecial247`），**原生按鈕不能刪**，只能隱藏。
- 新手教學會找固定 id（`t-pve`、`t-rank`、`t-cop`、`t-shop`、`t-lib`、`#scanBtn` 等），改大廳時保留這些 id。
- 線上同步格式要向下相容（舊版客戶端還在跑）。
- 效能：手機是主要平台，避免每幀大量 DOM 重建；`setInterval` 小心疊加；3D 不要隨便加點光源。
- 不要用 `alert`；需要提示用遊戲內對話框。

## 7. 主要系統速查（用 grep 找）

| 系統 | 關鍵字（函式／常數） |
|---|---|
| 地圖 | `MAPS`（`bank` 銀行、`consulate` 領事館、`clubhouse` 俱樂部會所、`kafe` 咖啡館）、`buildStatic`、`mapThumb`、`BANKP`／`bankProp`、`bombHid`（人質局不顯示 A/B 點） |
| 幹員資料 | `OPS`、`OPCARDS`／`OPC`、`<script id="opdata">`、`cardText`、頭像 `img/face/*.webp` |
| 技能／道具 | `useGadget`、`throwGadget`、`PLACE.*`、`autoMount246`、`timedBreach246`、`twUser`／`remoteDrone`（Twitch/Echo/Mozzie）、`guPoison`（Lesion）、`mavHole`、`mirAsk`（Mira）、`machineBurst`、`skApply`。v245 起技能控制集中在主 script 尾段 `v245: confirmed operator rules` |
| 回合／規則 | `newGame`、`startPhase`、`endPhase`、`setMode`、`curTargets`、`los`／`sees`／`protection`／`lineCells`（視線與掩護）、`thruWall`（隔牆射擊）、`revealCheck` |
| 射擊／擲骰 | `shootUnit`、`shotIntro`、`rollDice3D`、`shotFX`、`shotCam` |
| 電腦 AI | `ai`、`aiAttacker`、`aiDefender`、`aiGoal`、`aiBreach`、`aiDrone`、`autoDefSetup`；自動部署 `autoDeploy257` |
| 開局精靈 | `WZ`、`renderWiz`、`WZSTEPS`、`cfg`、`INV_CAP`；電腦版 `pve257.js` |
| 新手教學／訓練 | `TUT`、`tuStart`、`tuSeen`；訓練關卡 `TRN`、`trnHTML`（職前訓練／固若金湯／破門攻堅，v162–v167） |
| 培養自訂幹員 | `ECO.cop`、`openCop`、`renderCop`、`copArt`、`copDice`、職業（衝鋒／步槍／機槍／狙擊／盾…）、學長姐 `ECO.alum`、陣亡撤離（v195）、熟練度 `mxLvT`（Lv5=LvMax 送幹員技能） |
| 商店／經濟 | `SHOP`、`renderShop`、`ECO`、`ecoSave`、`gaPush` |
| 成就 | `ACH`／`ACHM`、`achApply`、`AS.got`、`openAch`、`renderAch`、`achTier`（`l` 傳說／`x` 刁鑽／`g` 長期／`c` 一般）、稱號 `ECO.title='ach:<id>'` |
| 獎盃／段位 | `trGame(win,mine,pvp)`、`trCalc`、`trN()`；段位 `RKS`（20 段）、`rkOf`、`rkIdx`、`rkTile`、`rkOpen`（v299–v300）。舊的 `TIERS`／`rating` 已停用 |
| 排行榜 | `lbPush`、`lbLoad`、`lbRows`、`lbMyRank`、`board/<uid>_<slot>` |
| 名片／設定 | `renderSettings`、`cardHTML289`、`myCard289`、`openCard289`、立繪調整 `adjBind295`、`PS289` |
| 好友／組隊 | `FRP`、`FRQ`、`PT`、`openTask250`、`lobSq` |
| 大廳 | `lobRender`、`lobMob`、`lobHTML`、`LOBI`（目前顯示的幹員）、`HSC`／`HX`／`HY`（個別立繪縮放／位移）、`LOBCFG`（編輯器設定） |
| 公告 | `NEWS`、`newsBadge` |
| 多語系 | `I18N`、`I18X`、`I18T`、`trKey`、`trText`、`tt`、`I18MISS`／`I18MISS2`、`LANGS`、`LX415`、`lxLoad415`、`i18n/*-v415.js` |
| 微縮模式 | `?mini=1` 開／`?mini=0` 關（存 localStorage `r6mini302`）。`<script id="mini302">`：`miniLook302`、`miniPlinth302`、`TILT302`、`miniGlow302`、`smoothWalls303`／`smoothMat303`。不開時畫面完全不變 |
| 手機直式容器 | `portrait.js`、`portrait.html`、`#r6PortraitFrame` |
| 編輯器 | `lobby-editor.html`、`data/lobby.json`、`data/ui.json`、`UICFG`、`cpPv281`（培養頁預覽） |

## 8. 最近版本（新的在上；細節見 docs/HISTORY.md）

- v500（2027-01-02）使用者：左側 `#plantBtn` 改用右側原本的拆彈器圖 `uiImg('act_plant')`，並加 1.6 秒橘色脈衝發亮（`@keyframes pl499`）。
- v499（2027-01-02）使用者：手機右側按鈕小字改短（`<script id="plant499">` 包 `actSub`：`+N 步`、`軟牆/路障`、`不能奔跑`…）；「安裝拆彈器」手機改左側大按鈕 `#plantBtn`（`plantBtnUpd499`，掛在 `escBtnUpd` 後，能裝才出現），`renderActs` 包一層把右側那顆拿掉（教學 G.tut/G.tut2 與電腦版不動）。左側按鈕堆疊清單（flowBtnUpd、evacBtnUpd、twBtnUpd、skill245 的 `all`）都加了 plantBtn。
- v498（2027-01-02）使用者：手機點 Lion 技能沒反應。`gTargets==="self"` 的技能（和被動式職業技能）要點兩下，第一下只把 `.arm` 加在 `.ocGB` 上；v491 的 `#h491Sk` 每點一下就重畫面板，`.arm` 跟著不見，永遠發不動。改存 `G._arm498`（幹員／輪／階段／行動點變了就作廢），技能格顯示「再點一下發動」。測試 tests/skill-tap-v498.cjs（所有點兩下技能都用技能格實點）。另：領事館 (8,8) 軟牆改成門（使用者指定，黃色樓梯↔後走廊，`MAPS.consulate.rows` 第 8 列）；佔領時橘隊到後走廊 13→9 步，跟藍隊到簽證樓梯的 9 步一樣。簡報預覽圖角度看不到這扇門，沒重拍。
- v497（2027-01-02）使用者：佔領改時間制、拿掉計分。`occPhase434` 轉滿一圈（4 個階段）→ `z.own` 換成該隊、地板整片變色（`occFloor491`：一張無縫網格＋擴散著色器，由佔領的幹員往外擴；高畫質的 SSAO normal pass 要跳過它，`R3.occS491`）；敵人同區＝暫停（`o.hold`，圈變淡），離開＝歸零，沒人在顏色保留。固定 5 分鐘 `OCCMS491`／`G.occ.left`（`occTick491`，電腦行動、擲骰時不扣；`G.clock` 一律 null），歸零後打完那一輪由 `occJudge491` 判定，同區數進延長（先多佔一區贏）。精靈跳過計時步驟。電腦 `occZoneFor434`：佔到的區留一人，其餘去最近的未佔區；17 場電腦對電腦 橘 11:6 藍。測試沿用 occupy-mission/flow/ai。
- v496（2027-01-02）使用者：(1) 手機訓練頁頂列跟大廳一樣：`laSync` 在訓練頁加 `html.laTop`，`<style id="trainTop490">` 是 `#lobbyA` 手機頂列的複本，兩邊要一起改；電腦版不變。(2) 對戰電腦三張任務卡說明重寫成兩行（`misText490`，`\n`＋pre-line，英日韓同步）。測試 tests/train-top-v490.cjs、mission-text-v490.cjs。
- v495（2027-01-01）使用者：技能格立繪再往右（`.bg` 寬 55%→40%、right:-6px），不再疊到文字。
- v494（2027-01-01）使用者：手機技能格 `#h491Sk` 拿掉左邊重複的 icon，改成幹員立繪 `portraitURL(u.op)` 當半透明背景（`.bg`，右半邊 55%、opacity .55、往左淡出）。
- v493（2027-01-01）使用者六項優化：「耐力」改「血量」、不能奔跑一律「—」（作戰檔案、商店、選角、對戰資訊）；佈防道具距離不再寫「佈防時」；技能商店被動／Sledge／Blackbeard 不顯示「1 行動點」；手機選角定位整詞換行、技能文字加深色底；電腦版技能按鈕小字用 v491 的 `usedRound491` 顯示「本回合已用」或「本局剩 N 次」。翻譯在 `polish492`。
- v492（2027-01-01）手機技能格的「本輪」改成「本回合」（跟 v488 技能說明一致）：`本回合已用`／`本回合剩 1 次`，英文 turn、日文ターン、韓文 턴（韓文在 render 時補進 `LX415.ko.x`）。
- v491（2027-01-01）使用者：手機對戰底部改成五格幹員面板 `#h491`（`<script id="hud491">` 包 `renderPanel`，只在 `PORTP()` 對戰中；`body.h491` 隱藏原本 `#panel>.box`，但 DOM 保留，技能格代點 `.ocGB`、結束鍵代點 `#endphase`）。每格方形頭像＋血條＋行動點（黃菱形），動過打勾、陣亡變暗；上方「本階段還能啟動」用隊伍色菱形（規則書啟動標記橙／藍）。頂端 `#opsBar` 拿掉 `.obActs`、我方血條，整排置中。測試 `tests/phone-hud-v491.cjs`。
- v490（2027-01-01）使用者：任務房間紅框（v474 `roomMark474`）破牆後會變大、開打後還看得到。`room474` 的 flood 不再穿過破掉的牆（`!c.breach`），`roomMark474` 只在 `G.phase==='setup'` 畫。測試 tests/room-mark-v490.cjs。
- v489（2027-01-01）Twitch 英文說明縮短（`twitch489`），電腦版英文 58 位都不用捲動。
- v488（2027-01-01）使用者挑出怪句：12 位技能說明再修（Castle「大門也只算一次」刪掉、Melusi、「輪」→「回合」、骰子傷害寫成「受到 1 顆黃骰的傷害」等），翻譯在 `skilltext488`；`skUse` 修正 Montagne/Amaru/Oryx 每回合 1 次、Sledge 不花行動點、被動。
- v487（2027-01-01）使用者：其他頁面的技能說明也用兩欄。`pvSkRows485(desc,tr)` 套到作戰檔案、商店幹員、技能商店（拿掉重複的「每場 N 次」標籤）、培養技能頁、對戰中幹員資訊（opCard）和電腦版資訊欄（deskInfo247，tr=tt）。全域樣式 `<style id="skrows487">`。
- v486（2027-01-01）使用者：技能「次數」寫出一局幾次、每回合幾次（canDo：special 每次啟動一次＝每回合一次；例外 Sledge 不花行動點、Maverick 最多 2 次、Lesion 最多丟 2 顆；佈防道具寫「佈防時放好」）。data/skills.csv＋`skillcount486` 的 en/ja/ko。
- v485（2027-01-01）使用者：技能說明排成兩欄。`pvSkRows485()`（pve257.js）把「次數／距離／效果：…」拆成 `.skRows485` 格線，標籤左欄、內容右欄（換行對齊右欄），行距 .35em；標籤本身在 I18X 與 SK484 有翻譯；韓文 keep-all 不斷字；數值格 nowrap。
- v484（2027-01-01）v483 的英文整段鍵對不到（畫面是「次數／距離／效果」一行一行翻），改成每行值與整行都有鍵；日文、韓文放 `window.SK484`，`trKey` 先查它。簡體由 OpenCC 自動轉。
- v483（2027-01-01）使用者：58 位幹員技能說明全部改寫成白話短句（次數／距離／效果，效果一句話），只改 `data/skills.csv` 的「技能說明」欄，規則不動；英文在 index.html `<script id="skilltext483">` 的 I18X。草稿在專案檔案 skill-text-v480/。
- v482（2027-01-01）v480/v481 的 occupy-v478、clock-v311/watch.png 被誤加到大廳預載器的 `if(!lobMob())` 裡（桌機才跑），移回 preload471。
- v481（2027-01-01）線上 allpages-v480 抓到計時頁 img/ui/clock-v311/* 沒預載，補上。
- v480（2027-01-01）使用者要每一頁都檢查：tests/allpages-v480.cjs 逐頁（大廳、作戰檔案＋規則／成就／幹員、商店＋幹員、培養、訓練、排行榜、任務、公告、段位、個人、好友、贊助、對戰電腦各步驟含雙方道具頁）在開頁第二個畫格檢查可見 img 與 CSS 背景是否都已載好。補進預先載入：img/ach、img/ui/mission-v329、img/cop/p、img/ui/menus-v251、img/face、img/face_s、img/av 全部檔案（清單寫死在 preload471 裡，加新圖要更新）、map-v361 選圖、lobby-bank-v249。注意：PR 335（贊助頁 Ko-fi）也標 v477 但沒加 news，不衝突。
- v479（2027-01-01）使用者：手機選角的數值回到 v471 之前卡片內的樣子（血量／移動步數／奔跑三格＋分隔線＋近中遠骰子），放在卡片右側底部（原本「加入小隊」的位置）；拿掉卡片下方 `.pkStats471` 滿版條。卡片高度改 `minmax(250px,auto)`，技能說明不捲動、完整顯示（Mira 最長，卡片自動長高）。
- v478（2027-01-01）：佔領任務卡改用 img/ui/occupy-v478.webp 與金框白旗、菱形地標 SVG。occWiz434 移除人質卡的背景層，沿用原任務說明、領事館及計分。

- v477（2027-01-01）使用者：每一頁都不要有讀取感（v471 沒修好作戰檔案）。原因：opArt() 每次回傳新的 base64 data: URL，作戰檔案 58 張、商店 90 張，iPhone 每次開頁都重新解碼，預先載入檔案沒用。修法：preload471 腳本裡 blob477() 把 data: 轉成快取的 blob URL，包住 opArt、opFace；opIcon 改成每個 icon 快取一個字串（不可改 blob：SVG blob 會讓 getImageData 的 canvas 被污染，cam-buck-v470 會失敗）。預先載入改在 DOMContentLoaded+300ms 開始（不等 load），加入排名徽章、選單圖、頁面上現有圖片、pvFace257；拿掉 shop 與 pve257.js 的 loading=lazy（pve257.js?v=477）。測試 tests/preload-v477.cjs（開頁第二個畫格時可見圖片全部已完成）。
- v476（2027-01-01）使用者：任務房間流動光都用紅色（人質房也改紅 #ff1e1e）。
- v475（2026-12-31）使用者嫌 v474 擋視線又醜：roomMark474 只畫 flowMesh475（房間邊界串成環，沿外牆一條帶子，CanvasTexture 漸層＋白色光頭，rAF 迴圈 flow475 移動 map.offset.x），不再上色、不放標籤。部署時不透明度 1，開打 .45。
- v474（2026-12-31）使用者：部署時任務房間標示 `roommark474`：update3D 在 zones3D 後呼叫 roomMark474(dg)。房間用 room474()（不穿過門、窗、天窗的 flood，roomOf 會穿過開著的門），炸彈點紅、人質房黃；cellsMesh 地板上色＋edgeMesh474 兩層邊框＋sizeAttenuation:false 的 Sprite 標籤（螢幕高 4%）。部署時強、開打後淡且無標籤；進攻方照 bombHid/hostSeen。群組快取在 R3._rmG474。測試 tests/room-mark-v474.cjs。
- v473（2026-12-31）使用者：手機排行榜整頁（`<style id="lbfull473">`，max-width 760px：#tmenu 從頂端蓋到底部選單，第一名 74px 橫幅、列高 46px，iPhone 13 一次 11 列，原本 5 列）。
- v472（2026-12-31）使用者：步槍兵職業技能「精準射擊」改花 1 行動點（CSK.rf.ap='1 行動'，發動時 useAct(u,'cls')）。
- v471（2026-12-31）使用者一批：(1) 手機選角 `pick471`：數值＋射程做成卡片下方 6 格滿版條 `.pkStats471`，「加入小隊」代理按鈕 `.pkAdd471` 放在「只看已解鎖」那排（點隱藏的 #mfAdd）。(2) `preload471`：開遊戲 1.2 秒後分批解碼道具頁、作戰檔案、幹員圖片，存在 PRE471。(3) `diff400()` 固定 hard、`diffUI400`/`len426` 不再顯示，`cfg.short426` 永遠 false。(4) 部署換步驟不再重新對焦：depFit399 的 render 包裝只在部署開始 2.5 秒內生效（`R3._dep399t`）。(5) `shcam471`：shdir/pdir/cdir 選方向時鏡頭飛到該格上方 7.5 高特寫，結束後飛回原位。(6) `lesion471`：蠱毒地雷對戰中投擲 6 格（thrown(u,6)），一次行動可丟 2 顆（第一顆後從 u.used 移除 special，`u.gu471` 計數），skills.csv 文字同步。測試：tests/pick-pre-v471.cjs、lesion-v471.cjs、shield-cam-v471.cjs。ai-difficulty-v400 已不適用。
- v470（2026-12-31）使用者三件事：(1) Buck 說明：v462 只改了 GDX，`data/skills.csv` 還寫「次數：3」、最後一欄 3，載入後蓋掉說明；改成「次數：不限」／無限。選角資料卡 `wzOpDetail` 與 `mfDG` 的次數改用 `chN470`（OPS.ch≥99 顯示 ∞），`cardText` 對 buck 用遊戲規則文字（卡片原文是天花板破洞）。(2) `<script id="occfit470">`：佔領沒有部署階段，開局在手機直式用 v399 的 `depFit399` 轉 90° 置中一次（`G.fit470` 暫時放行，頂端多量 `#occHud434`）。(3) `<script id="nextcam470">`：`playerAfterAct` 之後若仍是我方階段，自動選離上一位最近、還沒行動的幹員並 `followCam`（所有模式）。測試 `tests/cam-buck-v470.cjs`。
- v469（2026-12-31）使用者：佔領選單有用不到的選項、玩起來不順。`<script id="occflow469">`：(1) 從精靈開打的離線對戰 `SCREEN` 一直停在 'setup'，所有 `SCREEN==='game'` 擋住的功能（快轉 `ffBtn420`、佔領分數列 `occHud434`、wake lock、邊緣提示、長按、受傷回饋、環境音）在正式對戰都沒作用；測試都手動設 `SCREEN='game'` 所以沒抓到。`newGame` 包裝後改成 'game'；`occHud434` 改看 `body[data-scr]`。(2) 佔領精靈跳過地圖步驟（`WZ._occLast` 判斷方向）、拿掉 `.len426` 對戰長度、陣營卡說明改佔領版。(3) 佔領沒存過快轉設定時電腦預設 2×。另外佔領不顯示「安裝拆彈器」，狀態列寫橘隊／藍隊。既有失敗（與本版無關）：`pve-v257`、`phone311` 在 main 上也失敗。
- v468（2026-12-31）雷射門可被技能摧毀（使用者：任何房間都能放、可以被技能破壞、沒有「多花行動無視」）。`<script id="gatehit468">` 包 `useGadget`：IQ、Kali 清房間道具時，門窗格貼著那個房間的雷射門也算（`gateNear468`），Buck 打那道門窗也會拆；Kali 被 Wamai／Jäger 攔下時不算（包 `catchThrow` 記 `CT468`）。原本就會的：Thatcher EMP、爆炸類（Ash、Hibana、Ace、Fuze、破片）、Twitch 電擊（`GSTR.gate`）。測試 `tests/gate-skills-v468.cjs`。
- v467（2026-12-31）Aruni 雷射門改成佈防時自己選 2 道門窗（使用者指定，取代 v246 的「目標房間每個入口自動畫」）。`<script id="aruni467">`：`GT.aruni`／`PLACE.aruni`／`SAI.aruni`，道具 `{type:'gate',x,y,hz,sp,owner}`（雙格門存在錨點格），每道 1 次數；`stepHooks` 進攻方踩上雷射門格才觸發（`gateAt467`），觸發後該道失效。`gateOpenings246` 只回傳場上的 gate；`depScore389` 和 Kapkan 同評分；Castle 不能封有雷射門的門窗。部署按鈕圖 `img/ui/gadget-v395/aruni.webp`。測試 `tests/aruni-gates-v467.cjs`，`skill-hint-v393` 改成先放門。

- v465（2026-12-31）Glaz 被動「熱成像瞄準鏡」：煙霧擋不住他（`thermSmk(u)`，`inSight`／`seenBy`／`shootables0`／`visRays`／`twCanHit`／`gadgetVisibleTo` 都看它；2D/3D 畫敵人改成只看 `vis`）。卡片本來就寫可穿透，之前沒做。使用者確認。測試 glaz-smoke-v465。
- v463（2026-12-31）開槍後射手位置暴露到他移動為止（`shootUnit` 設 `sh.exp`），幹員被打死也不會失去對射手的視野。測試 shooter-exposed-v463。
- v466（2026-12-31）手機選角三格數值改成標籤在上、數字在下，「移動步數」不再斷行（desk311.css phone311 區塊）。
- v464（2026-12-31）選角資料卡（`pvDossier257`）的 `.pvVitals` 從兩格改三格：血量、移動步數、奔跑（`unit.run`，0 顯示「—」）。
- v462（2026-12-31）Buck 萬能鑰匙改成無限次數（GDX.buck 次數 3→99；99 以上一律顯示 ∞，和 Sledge 同規則）。使用者指定。

- v461（2026-12-30）四款收藏底座與縮圖改用 img/rim20261230/，COSH445=.065，圖示維持半徑 .355。保留原商品、價格與骰子。回歸測試 tests/cosmetics-v431.cjs。

- v460：四款收藏底座重做（使用者：icon 維持原本大大的，造型只做外圈、可以往上延伸）。`tools/cos460/build_rims.py`（bpy，讀使用者的 Set0–3.blend，保留色帶和材質、清空中間、外圈長出造型，烘焙沿用 `tools/cos445/bake_bases.py`）→ `img/cos460/b_<set>.glb`，縮圖 `tools/cos460/thumbs.cjs`。`COSH445`=.13 是中間平面高度，icon 半徑 .355 不縮小；模型不能伸進 icon 圓內。金屬欄杆不要做成圓管（使用者嫌像水管）。舊 `img/cos445` 已刪。
- v459：翡翠王庭骰子整組退回 v457（使用者：v458 的立體金條「像水管」，直接用上一版）。素材、`make_sets.py`、`index.html` 都是 v457 的內容，下一條 v458 的 `goldwork` 已不存在；四款骰子全部定案，不要再改。
- v458：翡翠王庭的金邊改成真的立體零件（`make_sets.py` 的 `goldwork`，GLB 材質名 `gold`）：回紋窗花一條一條分開、鏤空透出玉，四邊圓金條；取代 v457 貼圖版的金角。玉面往下刻、雲紋更凸；子彈會落到的中間區要保持平，不然子彈會彎。
- v457：翡翠王庭角上的白大理石拿掉（使用者指定只要金邊）：`make_sets.py` 的 `goldcorners` 把正面右上角的全金回紋套到每面四角，四邊金條也統一。戰場遺物已定案。
- v456：戰場遺物八個角改成真的斜切平面（`make_sets.py` 的 `solid`／`corners`），每角一塊角片、正中一顆凹星（取自概念圖正面那個角，跨三面連續）；概念圖頂面兩個圓鉚釘因此拿掉。翡翠子彈重雕：和玉身走同一組明暗兩色，圓弧、透光邊、高光；玉身暗部加深。`d_<set>_mask.jpg` 紅＝重上色範圍、綠＝細浮雕高度（`bump`）。
- v455：翡翠王庭子彈改成和玉身同材質的玉雕（較亮的玉色，不再是金色）；戰場遺物黑鐵子彈不要白邊（使用者指定，別再加描邊），改用稍亮的鐵灰讓它看得見。
- v454：使用者指定配色（黃／橘／紅骰，取代 v453）：戰場遺物＝黑鐵／銀／金（子彈＋金屬框；黑鐵子彈有亮鋼邊才看得見），翡翠王庭＝白玉／碧玉／祖母綠（整顆玉身換色，子彈一律金色）；封鎖工區黃／橘／紅已定案。`tint` 三個數是乘色，六個數是亮部＋暗部兩色漸層。
- v453：使用者說那三款不適合紫色，改用各自材質的顏色（取代 v452 的「紅骰一律紫」；冰封前線的紫不變）。黃／橘／紅骰：戰場遺物＝金／銀／紅銅（子彈＋金屬框），封鎖工區＝黃／橘／紅（子彈＋警示條），翡翠王庭＝金／白玉／硃砂紅（子彈）。框和警示條用 `COSDS443` 的 `tint` 在著色器裡重上色，範圍是 `d_<set>_mask.jpg`。
- v452：戰場遺物、封鎖工區、翡翠王庭骰子重做（冰封前線已定案）。`tools/cos447/make_sets.py` 把概念圖三個骰面用透視拉正直接當材質（子彈挖掉補底、再用原圖子彈拉直另貼一層），網格帶同一面的浮雕；`d_<set>_ice0.jpg` 是 3×2 圖集，依骰面屬性 `cell452` 取圖（擲骰會對調材質，不能照材質編號）。骰色只看子彈：紅骰一律紫；橘骰＝銀／橘／白；黃骰＝概念圖原色。`COSDS443` 的 `lit` 是自帶明暗。v446 舊素材已刪，`img/cos446` 只剩標準骰縮圖。
- v451：冰封前線子彈三色拉開（取代 v450 的三階藍）：青藍＝黃骰、深藍＝橘骰、紫＝紅骰（使用者指定最強骰用紫色）。
- v450：冰封前線子彈改藍色系分色（使用者嫌紅色系太跳）：淺藍＝黃骰、藍＝橘骰、深藍＝紅骰。只重做子彈圖用 `make_polar.py <概念圖> <輸出> bullets`。
- v449：冰封前線骰子材質照概念圖。`tools/cos447/make_polar.py <概念圖> <輸出> [ice|mesh]`：把概念圖三個面的冰原樣攤平（不加自己的紋路），原子彈用旁邊的冰補掉，並預先反算 ACES，所以 `glow` 1.9 的自發光在畫面上就是概念圖原色；`cosDepth449` 讓冰面比表面深一點、隨視角位移；銀框是六圈融成一體的網格＋頂點色，反射用 `cosEnv449`。使用者指示：骰子上不要畫框線，黃橘紅用子彈顏色分（`d_polar_b<點數><Y|O|R>.png`）。骰子正面比對用 `tools/cos447/closeup.cjs`。
- v448：冰封前線骰子六面冰紋都不同：`d_polar_ice0–5.jpg` 是冰面、`d_polar_b1–3.png` 是子彈層，`cosFace443` 用 `COSDS443.d_polar.sheets` 依面號疊圖（三種骰色錯開）。
- v447：冰封前線骰子重做（使用者說 v446 不像概念圖，要求「先做一個」給他看）。`tools/cos447/make_dice.py <概念圖> <輸出> polar`：冰面直接取自概念圖並清掉原子彈，畫高度圖＋顏色／法線／粗糙金屬圖；`dd_polar.glb`＝不規則冰塊 `core`＋掃出來的銀骨架。素材在 `img/cos447/`，`COSDS443.d_polar.maps` 開啟 `_m` 圖與骰色線 `d_polar_line.png`，`glow` 是冰的內光。同一支工具裡 relic／sector／jade 是草稿，還沒上線，等使用者看過冰封前線再做。
- v446：四款骰子照使用者概念圖做成真的立體骰（不只是方塊貼圖）。`tools/cos446/build_dice.py`（Blender）輸出 `img/cos446/dd_<set>.glb`：`core`＝六片骰面（材質 F0..F5＝+x,-x,+y,-y,+z,-z，UV 在遊戲裡翻 v），其他網格是框、角、螺栓、銅管、冰骨架、回紋等。`cosDD446` 載入並合併成有 groups 的幾何，`cosDress446(m,mats)` 換掉圓角方塊並掛上零件（擲骰 `rollDice3D` 與商店預覽都用；`cosDie431` 回傳的陣列帶 `set446`）。骰面圖 `tools/cos446/make_panels.py` → `img/cos446/d_<set>_<v>.jpg`＋`_n`；骰色琺瑯線位置在 `COSDS443[..].ring`。骰子縮圖改在 `img/cos446/th_d_*.png`（底座仍在 cos445）。
- v445：使用者自己在 GPT 做的四套（relic／polar／sector／jade）換掉 v444。底座：使用者的 Set0–3.blend 用 `tools/cos445/bake_bases.py` 烘焙成 `img/cos445/b_<set>.glb`（半徑 .44，插槽頂 `COSH445`=.172）；套上時 `cosLift445` 把 f.body 抬高（主更新迴圈 body.y 目標加了 `f.cosLift445`），隱藏標準頂盤與隊伍環，`chip315` 包裝把頭像縮成 .42 放在朝鏡頭的邊緣。骰子：概念圖正面做透視校正、擦掉子彈、重畫筆直子彈（`tools/cos445/make_dice_faces.py`），`img/cos445/d_<set>_<0-3>.jpg`＋`_n` 法線；遊戲內 `cosFace443` 畫骰色琺瑯線。`cosMig445` 退還 v443/v444 款。
- v444：使用者：要很酷的真實材質，用 Blender 做。底座改成 `img/cos443/<id>.glb`（Blender 5.3 `pip install bpy`，腳本 `tools/cos444/build_bases.py`），`cosGlb443` 載入、`cosBase443` 回傳群組＋`g.ready`，載好才隱藏原底座。烈焰、全息另加 `cosFx443` 著色器圓筒（GLSL fbm，左右接縫用 `wf` 混合）。新增 `b_marb2`（大理石金邊，不能用 b_marble，那是 v431 已退款的舊 id）。骰子 `COSDS443` 用貼圖照片＋法線／粗糙度（`cosImg443` 非同步載入後重畫），外框細到 28px。卡片圖是事先算好的 `th_<id>.png`（重算見 HISTORY）。
- v443：使用者：外觀太無聊，底座要換材質連形狀都變、人物塗裝拿掉、骰子換材質。`COS431` 只剩 base／dice。底座 `cosBase443(id)` 建模型群組（快取後 clone，火焰／全息動畫用 onBeforeRender），`cosApplyCfg431` 把 `f.base` 隱藏、掛 `f.cosB443`（`f.cos443`=id）。骰子 `cosTex443` 材質底圖＋`cosFace443` 畫骰色外框與子彈，`COSDP443` 材質參數；手榴彈等特殊骰面不換。卡片圖 `cosThumb443` 用臨時 renderer 算成 dataURL。`cosMig443` 一次性退還舊款（`COSOLD443` 價目）並清掉 tint，`c.m443` 旗標，頁面顯示退還金額。
- v442：使用者：外觀按鈕位置怪、點了就買。外觀改成商店第四個分頁（`renderShop` 包裝加 `.cosTab` 到 `.shTabs`，加 `.four` 四欄等寬），標題列按鈕拿掉。`#cos431` 頂端黏著預覽區：自己的 three.js renderer（`cosPv3D431`，Ash 紙板＋底座＋三顆骰，關頁時 `cosPvEnd431` 釋放），`COSP431.sel={k,id}` 是預覽中的項目，`cosCfg431()` 合成預覽設定；`cosApplyCfg431` 從 `cosApply431` 拆出（可還原標準底座），骰子換皮拆成 `cosDie431`。點卡片只預覽，按鈕「換上」或「購買」→ `cosAsk431` 確認框。測試 `tests/cosmetics-preview-v442.cjs`，v431 測試改走新流程。
- v441：使用者：幹員圖鑑不需要搜尋。`libHTML` 的 `.ixSearch` 拿掉文字輸入框，只留類型下拉；`intelBind` 不再用 `input`／`term` 篩選。公告 `news441`。
- v440：使用者：Twitch 的頭還是太大。`HEAD340.twitch` 原本 [180,65,100] 只量到頭頂到鼻子（頭套遮住下半臉），重量成頭頂 1、下巴 147 → [188,74,146]；`IX_HEAD` 清空，作戰檔案和商店共用同一個值。
- v439：使用者：大廳拿盾的四張和男衝鋒兵太低、培養頁新兵太高、培養頁底部不要淡出。大廳手機頭盔頂對到 140px（`ops[k].m.y`），電腦三張盾兵對到 115px（`.d.y`）；培養頁新兵 `ui.json` 規則 y 手機 +32、電腦 +25；`<style id="nofade438">` 拿掉 `#cop .cpArt` 的 mask。
- v438：使用者：大廳和培養頁的幹員圖有些太偏旁邊。16 張培養幹員圖統一對齊：錨點＝頭盔中心 3/4＋不透明像素重心 1/4（盾兵只看頭盔），手機大廳放在畫面寬 60%、電腦大廳 71.5%、手機培養頁 55%、電腦培養頁 30%。只改資料檔：大廳在 `data/lobby.json` 的 `ops[k].m.x`／`.d.x`，培養頁在 `data/ui.json` 加 `#cop .cpArt` 規則（依 `w`＝`f_hs` 等、`dev` m/d）。電腦版女新兵用的是 `lobby-operator-v249-hd`，沒動。注意手機大廳 `--hx` 在 0～14.8vw 之間沒有效果（line 882 的 transform 公式），測試 `tests/art-center-v438.cjs`。
- v437：使用者：佔領裡所有道具和技能在對戰中都能用，但只在幹員附近。`<script id="occgear437">`：`OCCR437=3`，`occNear437` 只留 3 格內看得到的格子（牆格看它的空側）。原本只能部署時放的 `OCCSK437`（castle、maestro、kaid、goyo、wamai、melusi、jager）用 `GT[op](u,true)` 再過濾，並在 `G.occ` 時不受 `NOBTN` 擋；防守方面板多了鐵絲網／可部署盾牌／防彈攝影機（`occDep437`，`curTargets` 包裝）。本來就有對戰距離的照舊。電腦：兩隊在佔領中全程用 `occMarch434`（區域內也是，錨點 `occAnchor434` 兩隊都給），`occFight437` 丟閃光／破片／C4／衝擊與 `AIG` 技能，`occKit437` 在區域內沒看到敵人時每次啟動擺一次（技能道具、盾牌朝對方出生點、鐵絲網在區域邊緣、攝影機、闊刀），進攻方會派無人機看區域。測試：`tests/occupy-gear-v437.cjs`；36 場電腦對電腦 22:14（橘：12 場殲滅、10 場拿分）。
- v436：使用者：佔領拿掉 run=2 的衝刺加成；門窗開局全開，但兩隊都能封。`barTargets` 在 `G.occ` 時不限防守方（v104 的封路障按鈕 `#barBtn`／`rebar`，1 行動），紀錄顏色依陣營。電腦對電腦 36 場 23:13，多數橘隊勝場是全滅藍隊（打架強弱，不是走位）。
- v435：佔領改規則（使用者）＋平衡。得分改成幹員腳下轉圈：`occPhase434()` 在 `endPhase` 每個階段結束跑（`G.phaseIdx++` 之後），`G.occ.pr[區域][A|D]` 在區域內就 +1、離開歸零，滿 4（一輪）得分、`G.occ.lit` 發亮 1.5 秒；兩隊都在各自轉、都能得分。`occRing434` 在區域內每名看得到的幹員底座外畫進度弧（.62–.76，DoubleSide，負 thetaLength）。沒有回合上限（`OCCRND434=99`，`occRound434` 不再結束比賽；`maxRounds>=90` 時上方輪數、結算、輪次提示不顯示「/N」）。區域：大廳 [15,22,15,19]、東邊簽證樓梯＋儲藏室合一 [24,28,18,20]。平衡：門和窗的路障全開（v435 曾讓 run=0 的幹員 run=2，v436 使用者要求拿掉）、雙方電腦離開區域時都走 `occMarch434`（被隊友擋住會用 reach 繞過），`runAI` 選人在佔領裡兩邊都用路徑成本。電腦對電腦 60 場 36:24（原本 6:0）。
- v434：佔領任務（`occjs434`，只在對戰電腦、只開領事館；精靈選了就鎖地圖，組隊改回炸彈）。`G.mission==='occupy'`、`G.occ={z:[{n,v,cells,set}],sc,plan,win:5,ot}`、`G.maxRounds=8`。區域定義在 `OCC434.consulate`：後走廊 1（西上）、大廳 2、簽證樓梯 1（東下），兩個 1 分區離自己出生點都 9 步。`newGame` 內：不放固定攝影機、不跑 `autoDefSetup`/`placeAttackers`，改 `occSetup434()`（所有門的路障打開、窗戶保留，雙方放在西側黃門／東側簽證門、`hidden=false`），包裝 `newGame` 直接 `startPlay()` 跳過部署。`endPhase` 每輪結束 `occRound434()`（只有一方在區域內才得分；先到 5 分且領先就贏；第 8 輪後分高者贏，同分最多加 3 輪）。AI：`aiGoal` 包裝讓電腦進攻方去 `occZoneFor434`；電腦防守方沒看到敵人又不在區域時走 `occMarch434`（衝刺、移動、射擊），到了再用原本 aiDefender 守 anchor。3D `occ3D434`（地板色塊＋邊框＋標籤），HUD `#occHud434`。電腦對電腦測試進攻方（橘）明顯較強（6 場 6 勝，分數 5:3～7:4）。測試 `tests/occupy-mission-v434.cjs`、`tests/occupy-ai-v434.cjs`。
- v433：使用者要求拿掉 v427 控制任務。`ctlWiz427` 開頭把 `cfg.mission==='control'` 改回炸彈並直接 return（不再加任務卡），`newGame` 包一層同樣改回炸彈；`ctljs427` 其餘程式留著給佔領玩法沿用。
- v432：排行榜、好友代碼上 Firestore（`fsjs432`）。包裝 lbPush/lbLoad/profPush/profGet：Google 登入者寫 `lb432/g<uid>_<slot>`、`prof432/<代碼>`（欄位 u=Firebase uid，prof 內容是 JSON 字串 j）；讀取 Firestore 優先再合併 MQTT。**需要在 Firebase 主控台貼上 docs/firestore-rules-v432.txt 的規則**，否則寫入被拒、自動退回 MQTT。好友申請、上線狀態仍走 MQTT。測試 tests/firestore-board-v432.cjs（假資料庫）。
- v431：聲望外觀（`cosjs431`）。商店標題列「外觀」→ `#cos431`；ECO.cos431={own,base,tint,dice}。unit3D 包裝只改自己棋子的底座材質與塗裝（paperReady 後再套一次）；dieMats 包裝在自己行動時回傳換皮材質（保留黃橘紅色相）。測試 tests/cosmetics-v431.cjs。
- v430：音效補齊（`sndjs430`）。SFX 多一個 `SFX.raw430()` 回傳 `{ac,bus,noise,tone,nb}`（音效開關與音量都在 bus 上）。包 `startPhase`（輪到玩家時提示音）、`step`（看不到的敵人在我方 4 格內移動 → 低通腳步聲）、`droneStep`（馬達聲）；每 1.5 秒檢查一次，在對戰中依 `cfg.map` 放環境音（clubhouse 雨、kafe 壁爐、bank 遠處警報、consulate 風、其他室內底噪），結束或切到背景就停。測試 `tests/sounds-v430.cjs`。
- v429：黃金以上排位三戰兩勝＋禁用（`serjs429`），目前只套用在配對逾時改派的電腦對手（`rankBot`）；真人線上仍是單局，因為測試環境連不到即時連線伺服器。`SER429` 存系列賽狀態；第 1 局選角時蓋上 `#ban429`（15 秒），雙方各禁一名、兩隊整個系列都不能用（`rankBotGo` 包裝會替換玩家選到的禁用幹員，並暫時從 `SCRIPTED` 拿掉讓電腦不選）；`trGame` 包裝讓非決勝局不算獎盃；結算多「下一局（換邊）」，回大廳改成放棄系列賽＝算輸。注意 v398 閒置規則：自己啟動少於 3 次的勝利不給獎盃。測試 `tests/bo3-ban-v429.cjs`。
- v428：線上快捷訊息（`qmjs428`）。`G.net`（有 `NET.code`）或 `G.bot` 時左上 `#qmBtn428`（桌機在規則按鈕左邊）；8 句固定訊息只傳編號，走獨立的 `qm/<code>` 文件（不碰 games/ 狀態），收到時檢查 by、編號是整數、30 秒內；機器人局有時回話；可關閉對方訊息（localStorage `r6qmMute428`）。測試 `tests/quick-chat-v428.cjs`（假的 db）。
- v427：控制任務（`ctljs427`，只在對戰電腦；組隊精靈會把它改回炸彈）。`G.mission==="control"`、`G.ctl={tok:[{v,x,y,done}],sc}`、`G.maxRounds=5`、不放炸彈（`G.bombC={}`，`bombHid` 視為隱藏，`plantOK` 回 false），但 `c.site` 留著給防守 AI 佈陣。`newGame` 呼叫 `ctlSetup427`/`ctlPost427`；`endPhase` 每輪結束先跑 `ctlRound427()`（計分、提前結束、第 5 輪比分）；`aiGoal` 讓進攻 AI 去 `ctlTarget427`；3D 用 `ctl3D427` 畫六角片＋數字，HUD `#ctlHud427`。測試 `tests/control-mission-v427.cjs`。
- v426：短局選項（`short426`）。對戰電腦精靈的計時步驟（WZ.step 5）多「對戰長度」兩顆按鈕；`cfg.short426`（localStorage `r6short426`）為真時，包 `startPlay` 在第 1 輪把 `G.maxRounds` 6→4（排除關卡、線上、機器人、組隊、教學）。另：試過讓電腦更主動找射擊位置，32 場電腦對電腦射擊數沒變（17→17）、進攻勝率 53%→66%，所以沒上。測試 `tests/short-match-v426.cjs`。
- v425：升段／傳說成就演出（`cerjs425`，畫面元素 `#cerFx425`；別用 script 的 id 當元素 id）。包 `showAnalysis`（`G._trd` 段位上升 → 排第一；跨大段用 `k-tier`「晉升 X」）與 `achGive`（`achTier==="l"` 才演）。佇列 `CER425.q`，點一下或 5.2 秒關閉。測試 `tests/ceremony-v425.cjs`。
- v424：結算 MVP 卡（`mvp424`）：包 `showAnalysis`，在 `.anScroll` 最上面插入 `.mvp424`（`opArtU` 立繪、名字、陣營、擊殺/傷害/道具）；MVP 算法與原表相同（dmg+k*3+gad），分數 0 不顯示。測試 `tests/mvp-card-v424.cjs`。
- v423：長按說明（`lp423`）。長按棋盤格 0.5 秒顯示格子/幹員/道具資訊（`lpCell423`，只顯示你看得到的），長按有 aria-label/title 的按鈕顯示說明；之後那一下點擊被吞掉。`R3.pick` 對外開放。測試 `tests/long-press-v423.cjs`。
- v422：被打的感覺（`<script id="hit422">`）：包 `damage`，自己陣營（`G.player`）掉血 → `hitFx422(dead)`：全螢幕紅色邊框 `#hitV422`（陣亡加 `.kill` 更重）＋3D canvas 加 `.shake422`；任何幹員陣亡 → `SLOW422.t=Date.now()+700`，ff420 的時間扭曲以 .35 倍走（setTimeout 也拉長，但不超過慢動作結束），快轉中不放慢。測試 `tests/hit-feel-v422.cjs`。
- v421：電腦進攻方搶任務。`aiSpawn421()`（newGame 玩家當防守方時）挑離目標最近的出生區（70%，否則第二近）；`aiAttacker` 內：沒看到敵人、路線不用破牆、還剩 2 行動點時先 `sprint`（帶人質者不限行動點）；下一格被隊友佔住先重算一次路線（`u._rr421`）；帶人質者（`carry421`）還能移動時不射擊；拆彈器裝好後結束前面向拆彈器再 overwatch。電腦對打工具 `tests/ai-vs-ai-v421.cjs`（關掉繪圖、4× 快轉、固定亂數，一局約 10 秒）。改前 80 局／改後 60 局：進攻勝率 39%→53%、裝拆彈器 37%→63%、帶走人質 20%→43%、救出人質 0→3、時間耗盡 31%→22%。
- v420：對戰中螢幕常亮（`wake420`，`navigator.wakeLock`，每 0.7 秒檢查 SCREEN==='game' 且未結束）＋電腦行動快轉（`<script id="ff420">`）：按鈕 `#ffBtn420`（div role=button；**不要用 id `ff420`，那是 script 本身的 id**）只在離線對戰電腦、`G.ai` 時出現，1×→2×→4× 存 localStorage `r6ff420`。快轉時 `performance.now()` 以倍率前進、新的 `setTimeout` 延遲除以倍率（`ffOn420()`），`Date.now()`（計時器）不動；2× 以上 `shotCam` 直接回 false。注意：無頭瀏覽器沒有顯示卡，電腦回合的牆鐘時間主要花在軟體繪圖，量節奏要把 `R3.renderer.render` 換成空函式再比（v420 實測 4× 約快 2.4 倍）。測試 `tests/fast-forward-v420.cjs`。
- v419：使用者確認：一名幹員貼上的炸藥引爆前不能再貼第二片（放熱炸藥、爆破炸藥都算）。`chargeTargets`、gTargets thermite 與 `useGadget`／`doCharge` 包裝都檢查 `g.by===u.id`；爆破炸藥灰鈕原因寫「已經貼了一片，先引爆才能再貼」。
- v418：v417 引爆功能的按鈕、提示、紀錄和公告補日文、韓文，寫進 `i18n/ja-v416.js`、`ko-v416.js`（只加新句子不必改檔名，快取最多十分鐘）。简中「貼上牆」不再轉成「粘贴墙」。
- v417：Thermite 放熱炸藥與爆破炸藥改成「先貼、再引爆」（使用者指定）：玩家自己操作時（`plantMode417`：play、己方、非 `G.ai`、非教學）`useGadget`（skillOp thermite）／`doCharge` 只放一個 `{type:'bch',k:'thermite'|'charge',by,ux,uy,dx,dy,off}`，不扣次數、不花行動點；同一面牆只能一個，數量不超過剩餘次數（`chargeTargets`、gTargets thermite 已加條件）。`skillButtons` 加 `det413` 紅色「引爆」鈕（只有 `by===u.id` 的幹員看得到，電腦版經 `DESK_NATIVE247` 代理），一個就直接炸，多個進 `G.mode='det417'` 點牆選；`bchBoom417` 才 `useAct`（thermite 'special'／charge 'tactical'）並扣次數（charge 走 `giBorrow`+`gdec`），之後跑原本的特效與破牆。被干擾、通電（thermite）或牆已不在時不能炸；牆被別的方式拆掉，炸藥跟著消失（render 包裝）。3D 在 `gadget3D` 包裝：thermite 用 `thermiteCharge246` 模型＋閃爍紅燈（`userData.blink`），爆破炸藥是貼圖不閃。電腦 AI 仍立刻破牆。測試 `tests/detonate-v417.cjs`。
- v416：日文、韓文全部翻完。規則書全文（`RBX416`、`rbLoad416`，標題與行序跟 `#rulesmd` 相同）、每張幹員卡規則（`LX415.<lang>.c`，`cardText` 先查它）、183 則舊公告、介面零星字句；補英日韓的熟練度下一級獎勵句型。測試 `tests/i18n-full-v416.cjs`。
- v415：語言。新增简体中文（`zhs`，`i18n/zhs-v415.js`＝opencc-js 1.4.2 t2cn，Apache-2.0，授權檔 `i18n/LICENSE-opencc-js.txt`）與韓文（`ko`），日文補齊並拿掉「翻訳中」。日韓表在 `i18n/ja-v415.js`／`ko-v415.js`（`LX415`），`setLang` 遇到還沒載入的語言先 `lxLoad415` 再套用。英文補 530 句＋16 種句型（`<script id="i18n415">`）。修了三個舊問題：`I18T` 原本開機時編譯一次，之後 `I18T.push` 的句型都沒作用（改 `i18tc()` 用到時才編譯）；多行文字（技能說明 `\n`）整句永遠對不到（`trText` 先試整句再逐行）；含全形空白的 key（`收合　⌄`）被空白正規化後對不到（先試原文）。測試 `tests/i18n-v415.cjs`。
- v414：Thermite 技能說明（`data/skills.csv` 與程式內預設／英文）改成「爆點相鄰格的其他幹員各受 1 點傷害，Thermite 自己不受傷」，配合 v413 的規則。
- v413：逐一檢查 58 名幹員技能（對戰中與佈防中各發動一次，`tests/operator-check-v413.cjs`，`R6_ALL=1` 跑全部）。修正：Thatcher EMP 只打電子道具與陷阱（`emp` 篩選排除 wire、一般 shield、mirror；以前會拆鐵絲網和黑鏡，黑鏡的牆格還留著 `c.mirror`）；`GT.alibi` 要 `losTo`、佈防時限室內（以前可隔牆丟到屋外）；Thermite 不再被自己的炸藥炸傷（貼牆一定相鄰，每次都扣自己 1 血）；Blitz、Pulse 補對戰紀錄；Finka 補自己時寫「替自己」。卡片第二版本（`*_alt`）技能沒做的不能選：`varOK413`（SCRIPTED 或培養槽），`wzOpDetail`／`renderOpSelect` 只列可用版本，`mkUnit` 包 `opFix413` 把舊選擇換回原版。修好過時的舊測試樁（operator-skills-v245、class-skill-slots、borrowed-skill-progress、skill-status-v387 的 ADS 被干擾器蓋住）。
- v412：介面與標示統一。技能名稱：`skName` 讀 `OPC[id].zh.g`（卡片舊譯名），對戰面板讀 `OPS.g`／`data/skills.csv`，電腦版小隊列表、作戰檔案、選角顯示的名字跟對戰中不一樣（Ash 破門彈／破牆彈、Sledge、IQ、Fuze、Bandit、Kapkan、Tachanka、Rook、Lion）；`skPut` 一律同步 `c.zh.g`，載入時先用 `skGet` 對齊一次。**技能名稱以 `data/skills.csv` 為準，不要再直接改 `OPCARDS` 的 zh.g。** 名詞統一（規則書翻譯 `rulesmd` 除外）：攝影機（不用監視器）、加固牆（不用鐵牆）、闊刀地雷（不用闊劍）、可部署盾牌（不用防彈盾／機動護盾）、監視（對戰中不用掩護射擊）。教學移動改寫「點兩下」（v405 起要點兩次）；規則頁掩護表補路障 −2、破洞 −1，監視方向說明改成 v397 後的行為；讀取提示 `DQTIP` 六條改成跟程式一致（鐵絲網是扣血＋少 1 移動點、不結束啟動）；無人機提示電腦版寫「按 Z」。`<script id="sync412">` 放新句子的英文。測試 `tests/ui-sync-v412.cjs`。
- v411：路線重查（用遊戲本身的 `reach`，`tests/map-routes-v411.cjs`）：全部地板從出生區走得到、隨機炸彈點、護送人質 3 步也能穿過每扇門窗都沒問題；但有 25 個門窗正後方的格子被可站上的家具（`stand`）占住，進來要爬上去多花一步。挪開或縮短：領事館長椅（改成兩張 1 格寬，放在兩扇窗中間）、廁所櫃檯（縮成 0.9）、辦公桌×2；俱樂部窗下沙發、櫃檯、辦公桌；銀行辦公桌×3、隔間×2、櫃檯（上面的 `dishes` 一起移）、1 格寬走道裡的 3 台影印機刪掉；咖啡館窗邊桌×3、流理台×3（廚房窗下那座縮成 1 格）；門口盆栽、櫃子挪開。**以後擺家具：門窗正前／正後那一格不能被 `markObst` 標到（注意 pad .3，家具邊緣離格子中心要 > 寬/2+.3）。** 地圖簡報預覽圖（`img/ui/map-v361/`）沒重拍，家具位移很小。
- v410：效能。對戰每幀原本 7,000–10,600 次 draw call（牆是 6 材質 box，每面一次，再加陰影），手機卡頓。`<script id="perf410">`：`buildStatic` 包一層呼叫 `merge410()`，把 `R3.staticG` 裡不透明、無 renderOrder 的 mesh 依 8×8 格區塊＋材質合併成大 mesh（`M410.ms`，`userData.m410`，raycast 關掉），原件留著但移到 layer 1（不畫、不投影）；點擊 raycaster 已 `layers.enableAll()` 仍點得到牆格。`cineClear` 跳過合併 mesh，淡化到哪個原件就 `open410` 那個區塊（改畫原件），`shotCamEnd` 時 `close410`。四張地圖降到 520–850 次，畫面逐像素比對差異 <0.01%。**在 staticG 新增會動或要單獨改材質的物件時，給它 renderOrder 或透明材質，或在 merge 後再加，否則會被合併。** 另外手機（短邊 <700）用 `cpx410()` 改讀 `img/cop/p/`（1600px 高，原 3072px），`copArt`／`COPART`／`lvArt`／組隊邀請都經過它；電腦仍用高清。新增培養幹員立繪時兩個尺寸都要放。測試 `tests/perf-v410.cjs`。
- v409：資安。所有從別的玩家來的資料（MQTT `parse`、WebRTC `dc.onmessage`）先過 `r6Clean409`：一般字串把 `< > " ' `` 換成長得像的字，`msg`（對戰紀錄）只留 b/i/span 等簡單標籤和 class；`nm()` 會跳脫自訂幹員名字。three.js 改成本站 `vendor/`。編輯器改教 fine-grained 金鑰（只限本 repo、Contents 寫入、90 天）。**新增顯示其他玩家文字的地方，一律用 `esc()`；不要繞過 `parse` 直接 `JSON.parse` 網路資料。** 測試 `tests/net-safety-v409.cjs`。
- v408：無人機掃描（v406 `sweepFX406`）改成龍珠雷達樣式：圓形雷達面（深綠底、每格格線、十字線、1/3 與 2/3 距離圈、外圈），紅色掃描線後面拖著漸淡的紅色扇形殘影；掃描範圍內全亮，範圍外只剩兩成（遮罩 DataTexture，W×H 每格一個像素）。掃到的敵人跳黃色雷達光點（閃爍圓點＋擴散圈）。著色器和遮罩共用一份 `radarMat408`，`droneDeploy` 時 `radarWarm408` 先用 `renderer.compile` 編譯好，掃描當下不會因為編譯著色器卡一下。
- v407：路線預覽改細：0.03 寬細線、每步一個小箭頭（`mvChev407`）、終點細圓圈＋小點、字卡縮小。使用者嫌 v405 的線太粗太醜。
- v406：無人機掃描改成紅線雷達 `sweepFX406`（fxEv `sweep406`，連線雙方都播）：紅線從北邊開始順時針轉一圈（玩家 1.9 秒、電腦 1.1 秒），長度用 `w2c` 一步步往外走到不屬於掃描範圍（`roomOf`／室外 2 格）為止，掃過的格子亮紅再淡掉。`droneScanNow` 先記下掃描前看不到的防守方，規則照舊立刻標記，但 `R3.swH` 裡的人在 3D 人物、標記圖釘 `pin3D`、2D 圖上都先藏起來，紅線掃到那一刻才跳出（紅圈＋`SFX.alert`）。`droneFinish` 等動畫播完才 `afterAct`；`sweepCam406` 用 evCam 同一套 `R3.evc` 把鏡頭留在無人機房間，掃完回原本要去的地方。動畫計時用 `performance.now()`，不要改回累加 dt（無頭瀏覽器 4 fps 會慢一倍）。測試 `tests/drone-sweep-v406.cjs`。
- v405：移動先看路線。`onCell` 的移動分支：第一下只存 `G.mvPv`（幹員 id、目的地、mp、路徑）並畫路線，再點同一格才 `walk384`；任何一下都會先清掉 `G.mvPv`（點別格就換新路線）。`mvPv405()` 在選取／模式／mp 變了就作廢。3D 路線畫在 `update3D` 包裝（綠色扁帶＋終點圓圈＋「再點一下移動」字卡，depthTest 關掉），沒 3D 時 `render` 包裝畫 2D。鍵盤 WASD 一步走不受影響。測試 `tests/move-preview-v405.cjs`。
- v404：進攻方部署也走 `step388()`（永遠回 1，只有放幹員一頁，沒有 `#depTop394` 分頁）；`curTargets` 在進攻方部署時回傳空的出生格，`atkFill404` 是進攻方的「幫我擺好」。用到 `step388()` 的新程式要記得兩邊都會進來，只給防守方的要加 `G.player==='D'`。測試 `tests/deploy-attack-v404.cjs`。
- v403：用 v402 的地圖重拍 `img/ui/map-v361/` 八張簡報預覽圖（`pvShot361` 加 `?v=402`、`pve257.js?v=402`）。拍法：把 `PV_SHOT361` 改成空陣列讓 `pvDrawMap257` 即時畫，手機 390×844@2、電腦 1400×900@1.5，選地圖後清 `pvMapShots314` 再點一次（吧台燈籠和酒瓶是非同步載入，第一次畫不到），取 canvas 後置中裁成 780×831／1600×1024，webp 品質 82。
- v402：地圖路線檢查 `tests/map-routes-v402.cjs`（每扇門窗兩側都要有能停的空格、所有地板從出生區走得到、建築外圍要有 2×2 空地連成一圈且每個出生區都在上面）。移走門窗旁的家具（領事館大廳沙發、俱樂部撞球桌與吧台架子、銀行貸款室沙發、咖啡館 VIP 沙發／聖誕樹、冷凍庫箱子／架子、車庫門口木箱）和外圍窄巷的汽車、盆栽。**銀行整張座標 +1,+1（四周各加一格），領事館 y +1（上下各加一列）**，新手教學 `TU_GAME`／`tuGame`、舊教學 `TUT`／`startTutorial`、訓練 smg1／smg2 的座標一起改；以後寫銀行、領事館的測試或固定座標要用新座標。簡報預覽圖在 v403 重拍。
- v401：使用者說「照目前朝向結束」字要置中。原本 `#endphase` 的字和 `»` 一起置中，字本身偏左約 13px、偏下 3px。`<style id="endc401">`（非 desktop247）改 flex 置中，`.chev` 絕對定位在右邊，左右 padding 34px。電腦寬版（≥1000）的左字右快捷鍵版型不動。
- v400：電腦的破片（`aiAttacker`）、Fuze 集束、防守方 nitro 選目標時加 `hostSafe400(x,y,r)`，爆炸範圍碰到人質就不丟；`aiAttacker`／`aiDefender`／`botDefender` 射擊目標排除 `crosses317`（射線經過人質），`riposte` 掩護射擊也不對經過人質的射線自動開火（雙方、含玩家）。之前電腦常自己炸死或誤擊人質，防守方白贏。對戰電腦難度 `diff400()`（localStorage `r6diff400`，easy/normal/hard），開局 `startPlay` 包一層存到 `G.diff400`（連線、教學、訓練不套用）：easy 時 `runAI` 每階段少動 1 名、`aiEasy400()` 不丟破片／nitro；hard 時電腦方每人 `max++`、`hp++`。確認頁 `.pvRecap` 用 MutationObserver 補一格 `.pvDiff400`（點一下循環），格子改 3 欄。測試 `tests/ai-difficulty-v400.cjs`。
- v399：手機直式部署（`G.phase==='setup'`）時 `setView('top')` 改走 `depFit399()`：量出上方分頁（`#depTop394`）底和下方 `.panel` 頂之間的空間，比較橫放／轉 90°（相機稍偏 +x，畫面上方＝-x）哪個格子大，置中到那塊空間。`render` 包一層：面板高度變了（`depKey399`）就重新對位。地圖文字會跟著轉向。銀行格子 13.5→19 像素、俱樂部 9→11.6、領事館 10→13.4、咖啡館 10.3→12.8。測試 `tests/deploy-fit-v399.cjs`。
- v398：掛機判定 `idle398()`＝本局自己啟動幹員（`beginAct` 計 `G._myAct398`）少於 `IDLE398`=3 次：`ecoGame` 包一層，基本獎勵 ×0.3、加成歸零、還原 `ECO.mx`、贏了先放一個 d=0 的 `G._trd` 讓 `trGame` 不加獎盃；`achGive` 在結算時只放行 `IDLEOK398`。結算時（`G.over`／`_eco`／`_achDone`）不再跳 `achToastMsg`，`showAnalysis` 的成就列下面加 `.anN398` 名稱。已拿到的不收回。測試 `tests/idle-reward-v398.cjs`。
- v397：「結束階段」後選監視方向（`G.mode==='owq'`）時，手機面板 `.status` 寫「選監視方向：幹員名」，`#endphase` 變「照目前朝向結束」→ `owqAll397()` 用每人目前 `fd` 依序 `owqTap`。電腦版不動（已有完成鍵）。測試 `tests/owq-hint-v397.cjs`。
- v396：部署某一步「從沒擺完變成擺完」的當下自動跳下一步（`depGoOn396`，在 `depSync388` 偵測）；切回已擺完的步驟不會被跳走。最後一步擺完 `#go` 顯示「完成部署」，按了就開始。
- v395：部署的「幫我擺好」與「下一步」是同一顆 `#go`（`data-do`＝fill／next／start／back）；道具按鈕圖片用 `gadPic395(op)`，放在 `img/ui/gadget-v395/`，新增可部署道具的防守幹員時要補一張。
- v394：部署的三個分類（幹員／道具／場地）在畫面最上方 `#depTop394`，下方面板只留能點的東西和一排按鈕。看圖就懂的不要再加文字說明；道具是圖示＋數量，名稱只在選中時出現在 `.cap394`。
- v393：陷阱觸發要看得出是誰的（`TRAP393`：Ela、Maestro、Zero、Aruni，走 `fx392`），被動生效用 `hint393(us,文字,own)` 在幹員頭上跳標籤；`own=true` 表示只有己方看得到（例如「攝影機拍不到」，不能讓對手知道漏看了人）。新增陷阱或被動時照這兩個做。
- v392：11 個發動後看不出來的技能補上畫面，全部走 `fxEv` 的 `skill392`（`fx392`／`skillFX392`），規則會等命中才生效；敵方看不到的治療與電擊不播放，避免洩漏位置。
- v391：防守部署加「返回」（`depUndo391`），開始前每個動作都能一步一步退；`depTrack391` 在每次 `render` 比對差異記成一個動作，取代 v389 的 `depUndo389`。新增部署動作不用另外掛鉤，但改到新的格子／道具欄位要加進 `depCellKey391`／`depGadKey391`。
- v390：「幫我擺好」的攝影機沒有新區域可看時也會放完，不再留一台。
- v389：部署三步驟每一步都有「幫我擺好」（`depFill388(s)`），只補該步剩下的，已放的不動。選位在 `depPlan389`（進攻路線熱度、入口權重）＋`depScore389`（各道具評分）；全部讀現場棋盤，不存候選表。電腦防守方仍用 `autoDefSetup`。幹員專屬道具按鈕一律用幹員圖示。
- v388：防守方部署改三步驟（放幹員／放道具／加固牆面）：`step388()` 由 `G.mode` 推出目前步驟（進攻方、教學、等待對方時回 0，維持舊版），面板在 `renderDeploy` 外包一層重排，地圖亮格 `depMap388`（金色建議房間 `depRooms388`、藍框道具、綠／藍／橘框牆／門窗／攝影機）。測試 `tests/deploy-steps-v388.cjs`。
- v387：技能狀態看不出來的補上：`status387(u)` 列出持續中的狀態（Montagne 磐石盾 `u.rnd===G.round`、Glaz `u.flip`、蠱毒 `guPoison` 雙方都看得到；Caveira `cavActive` 剩幾步、精準射擊 `u.aim` 只有己方看得到），`statusFx387` 在 3D 迴圈（stunFx 旁）畫頭上標籤 sprite＋腳下同色光圈。點區域道具時 `area387(g)` 包 `inspCells369`：干擾器／Ela 震盪地雷半徑 2、ADS 半徑 3、Mag-NET／Kóna／Banshee／邪眼／Argus 用 `inRoomOf` 算房間。測試 `tests/skill-status-v387.cjs`。
- v386：放／開無人機（`drone`/`dronemove`）與 Twitch 電擊無人機（`twdeploy`/`twmove`）的可走格不再用 tgtIM 淡黃／淡綠方塊，改 `droneCells386`：發光框線＋中間無人機徽章（一般綠、電擊紫加閃電），`droneMode386` 判斷，格子加進 `R3.hl`，回歸 `tests/drone-cells-v386.cjs`。
- v385：爆炸統一走 `blastGadgets385(area,ox,oy,why,{near,d})`，地上與牆上的道具都壞、不分敵我；`blastBehindShield385` 用爆心到道具的線段判斷有沒有被可部署盾牌的面板擋住。破片仍只破強度 1。火焰、毒氣走 `droneHit`，不碰牆上道具。測試 `tests/blast-gadgets-v385.cjs`。
- v384：Nomad 氣震錘：`walk384` 走規劃路線，途中被震飛就停在落地處、未走步數作廢、其餘移動點保留（以前會跳回原路）；`gadgetVisibleTo` 對敵方一律隱形、我方半透明；`jab384` 發射動畫只播給我方，固定黏地板不再貼牆。測試 `tests/airjab-stop-v384.cjs`。
- v383：防守方裝備頁改成軍火庫場景（`pvGearBody257` 的 `.pvArm383`，素材 `img/ui/pve-v257/gear-v383/`：空景 `bg`、各道具、凹槽前緣 `lip-*`、盾牌三節 `shield-0/1/2`＋影子）。進出場與音效在 `pvProp383`／`pvSound383`，隨機用 `pvRandom383`；4v4／線上選裝備共用。進攻方不變。測試 `tests/defender-armory-v383.cjs`（取代 `defender-case-v314`）。
- v382：閃光彈與 Blitz 閃光盾發動時，作用範圍內每一格瞬間爆出白光（`flashFX382`，`fxEv` 事件 `flash382` 帶 `cells`，地板 InstancedMesh＋半透明光柱＋中心光球＋`fxLight`，約 0.95 秒），畫面 `.flash382` 白閃，自己幹員在範圍內時 `.hit` 更亮更久。閃光彈範圍 `blastArea` 去掉牆；Blitz 範圍 `flashCells382(u)`＝視野扇形內有視線的格（同 `UG.blitz` 的 `inSight` 判定）。測試 `tests/flash-burst-v382.cjs`。
- v381：操作 Dokkaebi（`G.sel`、己方、尚未駭入）時，敵方屍體地上圖示 `grave315` 外圈加紫色光環＋繞行光點（`hackCue381`／`hackRing381`，包 `fade315`），對手看不到，回歸 `tests/dokkaebi-cue-v381.cjs`。
- v380：幹員移動不再平移，每格用跳的（`hop380(f,dash)`，在 3D 迴圈取代原本 `grp.position.lerp`）：新格子排進 `f.hq380` 佇列，每格一個弧線跳（高 .2），連續步伐左右交替側移 .07＋身體側傾（`f.sway380` 疊在 `body.rotation.z`，vault 的基準改存 `f.rz380`）；佇列長時跳得較快；盾牌衝刺、死亡、距離 ≥4.5 的瞬移照舊。測試 `tests/hop-move-v380.cjs`。
- v379：可發動的技能按鈕每 3.6 秒有一道閃光劃過（`<style id="sheen379">`，`::after` 漸層掃過，`.ocGB`、`.skill245`、`#twBtn`、電腦 `#dsSkill247`／`#dsSpecial247` 技能代理鍵；disabled、`aria-disabled`、`.on`、`.arm` 不閃），回歸 `tests/skill-sheen-v379.cjs`。
- v378：Dokkaebi 駭入攝影機時所有玩家跳出 2 秒全螢幕畫面（`hackFX378`，`fxEv` 事件 `hack378`；圖 `img/ui/dokkaebi-hack-v378.webp` 由使用者 GIF 去背），雜訊進出場。測試 `tests/dokkaebi-hack-v378.cjs`。
- v377：使用者說的「椅子擋門」其實是領事館前廳的 `sofa`（9.15,17.x）擋住 x8,y18 的路障門；改成 0.9 長只佔 y17。v376 誤刪的鋼琴旁 `chair` 放回。
- v376：移除領事館鋼琴室擋門的 `chair`，並刪掉所有地圖的直樓梯 `stairs` prop（領事館 2、俱樂部 4、咖啡館 7；螺旋 `cstairs` 保留）。
- v375：4v4 同時部署（隊友 `PT.mate.sd` 才開，`G.simDep`）：各自只放自己的 2 名，差異（自己的單位、改過的格子、新放／改過的道具、用掉的裝備數）經 `dep/<code>/<h|g>`＋直連送出，`depPack374`/`depGot374` 疊在開局盤面 `NET.dbase` 上；`depLock374` 鎖定，隊長 `depTry374` 兩人都鎖就 `startPlay`；`DEPT374`=90 秒倒數，到時 `depAuto374` 自動放。面板 `renderDeploy374`。選角送 `cur`，隊友正在看的格 `.mc374` 藍框；4v4／線上選角列出全部幹員（未解鎖 `.locked` 不能選）。測試 `tests/coop-deploy-v375.cjs`。
- v374：使用者說電腦行動不要把時間耗光。對戰電腦有計時時，每輪碼錶（`G.clock`，兩個啟動階段共用）在電腦自己的階段也在扣，動畫／鏡頭一多電腦就把時間用完，下個階段 `startPhase` 看到 0 直接跳過。碼錶 setInterval 在 `G.ai&&s!==G.player&&!G.coop` 時不扣。測試 `tests/ai-clock-v374.cjs`。
- v373：名片名字最右邊的字被切掉一角。`.a2 .pcNm b` 是斜體，又有 `overflow:hidden`（省略號用），斜體最後一個字的斜出部分超出盒子被裁掉（線上 Saira Condensed 才看得出來）。`.pc289 .pcNm b{padding-right:.28em;margin-right:-.28em}`。
- v372：好友代碼永遠「找不到」。`broker.emqx.io` 已不再保存 retained 訊息（實測發佈後重新訂閱收不到；HiveMQ 正常），`prof/<代碼>`、排行榜等 MQTT 文件全部讀不到。`BROKERS` 改成 HiveMQ 優先。另外手機申請好友輸入框 `.frAddC input` 字級 15px 讓 iOS 聚焦時放大頁面、v349 又擋了縮放手勢所以縮不回來，改 16px。**手機上所有輸入框字級要 ≥16px。**
- v371：v370 後使用者手機和電腦仍不同名字。`ign()=ME.nick||ME.guest`，沒取名時顯示每台隨機的 `ME.guest`；現在 `prof.guest` 也上雲，`profMerge370` 一律採用雲端 guest。兩邊都沒 nts 時改成雲端 nick（非空）直接勝出，不再看 ECO.ts。
- v370：玩家名字／頭像跨裝置同步。`gaPack().prof` 一直有推上雲端但 `gaMerge` 從不讀回。新增 `ME.nts`（`saveMe` 發現 nick/avatar/usePhoto 和 localStorage 不同時蓋時間戳）、`profMerge370(prof,first,newer)`：雲端 nts 較新就採用；兩邊都沒 nts（v370 前存檔）時首次綁定或雲端較新才採用，空名字不覆蓋本機。回到前景（visibilitychange）會重讀雲端名字。測試 `tests/name-sync-v370.cjs`。
- v369：套用 Drive 更新包「R6-Board-UI」棋盤光條：`installReachFlow`（reachIM 換 ShaderMaterial 流光框，tick3D 繪製前 `R3.tickFlow`，舊 reachEdge 隱藏）；裝置選方向（shdir／cdir／pdir／Mira）改地面光條 `dirRails369`＋盾牌半圓 `shieldFan369`，點方向只改預覽，`#acts .conf369`「確認朝向」才交回原流程（`dirConfirm369`），佈防盾牌可「取消」退還（`dirCancel369`）；開戰後移動模式點可見裝置唯讀查看 `INSP369`／`insp369`（`R3.insIM`，攝影機用 `camCells369`），佈防剛放的裝置自動顯示；闊刀紅線只在瞄準／查看時畫（`clayShow369`，寬約四成、透明度 .32）。測試 `tests/board-lights-v369.cjs`。
- v368：作戰檔案詳情的技能說明，有次數標籤時刪掉「次數：」那一行（只影響顯示）。
- v367：作戰檔案：`IX_HEAD` 只在圖鑑覆寫 Twitch 裁切（HEAD340 不動）；`#online` 在 lib 頁隱藏；技能標籤改由 `ixCost(desc,cnt)` 從「次數：」行解析（本局 N 次／台、每輪 N 次、被動、∞＋行動點）。
- v366：作戰檔案頁隱藏 `#tplayer`、`#tside`（手機）與 `#menuIdentity251`、`#menuBack250`（電腦），規則寫在 ixStyle2 開頭；詳情技能說明把 `<br>` 轉成換行。
- v365：套用更新包「Archive2」作戰檔案改版：`libHTML()` 換成 `#intelX`，入口綁定改 `intelBind(el)`（不呼叫 openOpSelect、不寫 cfg.picks），樣式 `<style id="ixStyle2">`（舊 ixStyle 移除）。詳情為 `<dialog class="ixSheet">`。
- v364：套用使用者雲端硬碟更新包「Glow」（含 Slide 基底 base.py）：培養幹員配點 `#cop` 介面（`<style id="trainingUI">`、`<style id="glowPoints">`），手機為 `#pointDrawer` 抽屜；裝甲半格 `CP.half`（只預留、不寫存檔，半格時確認鈕停用）。
- v363：使用者說隊友選走的不用變灰：灰階規則拿掉 `.mt`，只剩 `.locked`、`.off`。`pve257.css?v=363`。
- v362：選角格不能選的幹員（`.locked` 未解鎖、`.off`／`.mt` 4v4 衝突或隊友已選）圖示改全灰階 `grayscale(1) brightness(.6)!important`（`pve257.css` 末尾；原本 v315 的灰階被 desk311.css 的 drop-shadow 蓋掉）。`pve257.css?v=362`。
- v361：使用者說選地圖還是卡頓、要改成圖片。對戰電腦簡報地圖步驟改用預先渲染圖 `img/ui/map-v361/<map>-p|d.webp`（`pvShot361`，手機 p／電腦 d，由舊 `pvDrawMap257` 的畫面裁成面板比例），進第 3 步時預載四張；沒有圖的新地圖仍走 `pvDrawMap257`。新增或改地圖 3D 要重拍這些圖。簡報頂列拿掉「規則」按鈕（`#wzRules`，舊原生精靈仍有），選角拿掉搜尋格（只留「只看已解鎖」）。`pve257.js?v=361`。
- v360：`#gnav` 底部 safe-area 留白改成 `max(2px, env(safe-area-inset-bottom) - 20px)`（iPhone 主畫面 App 原本空 34px）。
- v359：`artSrc289(k,m,ph)` 依頭像種類回傳名片大圖（icon→opIcon、art:→opArtU、pic:→img/face、__photo→帳號照片），`.pcArt` 加 `k-ic/k-ph` class；`cax295` 的 key 經 `axK358` 把長 data/blob 網址縮成雜湊；帳號照片的 img 加 `referrerpolicy=no-referrer`。
- v358：`ecoTag()` 不再帶稱號（大廳左上）；`myProf()` 加 `t/tk`（主稱號與 ach 等級），`mfCard` 在名字下畫 `.mfTt358`（esc、截 24 字、atCls 驗證）。
- v357：A2 名片頭像列：不再把已選的排第一、只取 5 個；改成全部依固定分組（cop→幹員 icon→art→pic→__photo）排序、`.avRow357` 橫向捲動。收藏 sheet 分頁改名「培養幹員／icon／半身像／攻擊姿態／自訂頭像」，點選直接 `pickAv`（原本呼叫被移除節點的 onclick，所以沒反應），不再附說明文字。大廳 `html.laOn #gnav` 高度 9dvh 覆蓋回跟其他頁一樣（`#nav357`）。
- v356：名片三稱號。`ECO.title` 仍是主稱號（大廳、排行榜等只用它），新增 `ECO.title2`（第 2、3 個 key）。`ttlName356/ttlKind356/ttlList356/ttlPick356/ttlSync356`。`myCard289().tx=[[名稱,稀有度]…]`，`cardHTML289` 以 `.pcTts356` 一行顯示（好友收到的 tx 會檢查型別、截 24 字、只取 2 個）。設定頁與手機稱號 sheet 都能多選，角落 `data-n` 標順序，標題顯示「已選 n／3」；sheet 不再點一下就關。
- v355：使用者 Drive 包 HUD3（apply.py）：手機底部幹員卡 `hudReadout(u,o,own)` 取代技能說明，只顯示技能名＋剩餘次數（本輪／本局／∞／已用完／被動／護送中）＋「不消耗行動點」；移除 `.ocI`、`.ocG` 點擊展開（OCF）。`<style id="hudCompact3">`。已核對 Sledge 免行動點、重盾本局 ∞、步槍精準射擊 CSK ap 免費。新字串補 I18X 與 `本局剩 N 次` 的 I18R。
- v354：使用者說首頁可以拖動整個畫面。桌面模擬沒有溢出，推測是 iOS Safari 100vh 與工具列差高時 body overflow:hidden 仍可捲動。`body{position:fixed;inset:0}` 把頁面釘住；內部可捲的清單照常。
- v353：使用者說底座圖示還是被切、顏色不對。底色改用該色方塊中「出現最多次的精確像素色」（不再用量化平均）；整張圖照方塊比例畫上，只把 alpha<235 的半透明深色外框去掉，超出方塊的圖案保留。
- v352：`trResHTML`：明細含「黃金前不扣」時整排 `.trL` 不顯示（規則不變，只是不解釋）。
- v351：使用者要「補滿不是裁切」：只取彩色方塊範圍，整塊縮到 178px（圓內接正方形）置中，圓的其餘部分用同色填滿。
- v350：底座圖示 `token315(u,true)`：多數 SVG 圖示是「深色外框＋彩色方塊」，方形塞進圓形會露出四個黑角。改為統計最多的非深色、非白色量化色（佔 >12%），整圓先填該平均色，並把該色方塊的外框縮放到 250px 對齊圓（圓內切於方塊）；找不到時沿用舊畫法。
- v349：iPhone 兩指會縮放整頁。viewport 加 `maximum-scale=1,user-scalable=no`、`html{touch-action:pan-x pan-y}`，`<head>` 內小腳本擋 `gesturestart/change/end`、非 canvas 上的多指 touchmove（雙擊放大由 touch-action 擋）。3D 地圖 canvas 自己的兩指縮放不受影響。
- v348：使用者 Drive 包「角色高清版」（hd/apply.mjs）：`img/cop/*.webp` 16 張改 3072px 高、`img/av/cop_*.webp` 16 張改 512px、桌機女新兵改 `img/ui/lobby-operator-v249-hd.webp`（`lobKey280` 仍認得 v249）。比例與舊圖一致。開機預熱 `__warm` 改成只載自己的兩名幹員立繪，不再預載全部 32 張高清圖。
- v347：`markCine286`（Jackal／Dokkaebi 標記）鏡頭改三段：被標記敵人斜角特寫 1.5 秒 → `topGoal326` 全圖 2 秒 → 把 `R3.cineSave` 換成施放者的斜角近景後 `shotCamEnd`。`fxEv mark286` 多帶 `src`。
- v346：訓練任務開場 `lvIntroCam` 改為兩段：先跟其他模式一樣繞場拉遠（`setView('top')` 為終點），再接 `R3.intro.next` 拉近到我方幹員，仰角 .4、方位取立牌正面（`face±π/2±.5` 中牆最少的一側），`keep` 結束時清掉 `turnPend` 不再轉走。單位頭上 `f.badge` 一律隱藏。`#lvGoal` 依 `#opsBar` 底部定位。銀行 hedge 拆成 3 段避開窗戶。破片命中有人時略過棋盤 `fxEv throw`。`throwTargets` 允許經 2 格內可見空格轉折（總距離 6）。結算領點改 `.lvAsk346`。手機訓練資訊 `.trnMeta` 改兩欄 grid。pve257/pick330 確認頁移除「修改」。
- v345：`img.hd340` 加 `pointer-events:none`（v344 放大後的詳情立繪蓋住「骰子說明」按鈕，點不到）。
- v344：`HEAD340` 重新量測，改成 [臉中心 x, 頭中心 y, 頭頂到下巴高度]，依頭高縮放（v340 用估計頭寬不準，使用者反映仍大小不一）。
- v343：成就頁進度數字太大互撞：解鎖幹員彈窗的 `.bdP{font:800 22px}` 沒限定範圍，也套到成就卡的 `.bdP`；改成 `.bdBox .bdP`。
- v342：陣營徽記定稿：`UIA.emblem_attack`（A1 橘色雙箭頭）／`emblem_defense`（A4 藍盾）改為 SVG（`uiImg` 對這兩個 key 用 image/svg+xml），全站經 `emblem()`。登入頁 `<style id="login342">` 改用讀取畫面主視覺 `img/ui/boot-v336/`，按鈕在下、語言選單在最下。
- v341：玩家資料 A2（`a2Profile` 重排 `openSettings` 的 DOM 成三頁籤＋底部 sheet，`a2Public` 包好友名片；樣式 `<style id="profileA2">`）＋手機商店微調 `<style id="d9-mobile-fix">`（使用者給的 A2-D9 包 apply.py）。手機玩家資料改滿版高度。
- v340：商店立繪統一取景：`HEAD340`（每張 360 寬原圖的臉中心 x、眼睛 y、頭寬，人工標的）＋`hd340()`，依頭寬縮放、眼睛對齊同一高度；CSS 變數 `--tw/--tx/--ty` 在 `<style id="hd340">`。電腦版詳情購買列 sticky 在底部、立繪在立繪區底部淡出。新幹員立繪要補一列 `HEAD340`。
- v339：商店 D9 改版（使用者給的更新包 `Claude-Shop-D9.zip` 的 apply.py）：手機每排 3 張、詳情改底部抽屜、射程與骰子卡（`d9Range`）、骰子說明（`d9Guide`）、上一位／下一位、購買前 `confirm`。樣式在 `<style id="d9shop">`。回歸 `tests/shop-d9-v339.cjs`。
- v338：每日上線獎勵：每天第一次在大廳閒置時跳出領取卡（`#dl338`），按「領取」+500 聲望，`ECO.dlDay` 記錄當天已領（隨雲端存檔）。不佔每日任務三條。自動化瀏覽器（`navigator.webdriver`）預設不跳，舊測試不受影響；`tests/daily-login-v338.cjs` 設 `R6_DL338` 開啟。
- **v335**：大廳手機版稱號獨立一行；大螢幕圖示跟著 `--k` 放大；手機角色右移量扣掉後台已設定的 x。
- **v334**：大廳改為「A 版黑金戰術」。結構在 `lobHTML`／`lobbyDesktop248`／`laOper`／`lobbyBoard249`，樣式全在 `<style id="lobbyA">`，只作用於 `.la` 與 `html.laOn`（`laSync` 判斷大廳在最前面才開）。電腦版大廳也有小隊框（`#lobSq`，沿用 `ptSq266`）。底部榜單人物以 `COPHEAD` 頭盔座標對齊（新立繪要補一列）。回歸 tests/lobby-a-v334.cjs。
- **v333**：排行榜換成使用者提供的 A 版「冠軍殿堂」（`boardHTML`、`<style id="champAstyle">`，排名與資料讀寫沒改）。測試 `tests/champ-board-v333.cjs`。
- **v332**：版本公告只列最近 15 天（`newsRecent`），舊條目仍留在 `NEWS`。測試 `tests/news-v332.cjs`。
- **v331**：電腦版簡報頂列統一成金屬標題列＋金色箭頭步驟（對戰電腦七步、4v4、線上都一樣大小位置）。測試 `tests/topbar-v331.cjs`。
- **v330**：4v4 與線上對戰的選角改用對戰電腦的介面（`pick330.js`，元素 `#pk330`；狀態仍在 `MF`／`PT`）。流程：揭曉 `pkReveal330` → 幹員 → 裝備 → 確認 `pkDraw330`，確認前可來回。4v4 陣營／任務／地圖隨機（`cpHostGo`），可帶自訂幹員（每人一名、同性別全隊只能一名，`cpKey`）。761–999px 寬或矮視窗仍走舊版 `mfDraw`／`cpRender`。測試 `tests/pick-v330.cjs`。
- **v329**：炸彈／人質任務圖示（對戰電腦、組隊、配對過場）換成使用者提供的圖（`WZI.bombIc`／`WZI.hostageIc`，`img/ui/mission-v329/`）。
- **v328**：對戰電腦簡報頁不顯示在線人數（`placeOnline`）；選角格與小隊槽只留放大的 icon、不顯示名字（名字在 aria-label）；`wj` 把拆掉路障的窗戶（`unbar`）也算進牆的連接，窗框不再和兩旁牆斷開。測試 `tests/briefing-window-v328.cjs`。
- **v327**：Jackal／Dokkaebi 標記到敵人時，鏡頭從臉部特寫改成飛到整張地圖上空俯視（`markCine286` 內 `topGoal326`），被標記的敵人都畫出人形，約 2.3 秒後飛回。
- **v326**：Iana 的 Gemini 分身畫成 Iana 本人的人形（`gemini326`／`gemU`，仿 Alibi 投影 `prisma3D`：自己陣營 `figAlpha(.55)`、敵方實體；結束時 `prismaVanish` 閃爍消失；2D 用 `drawToken`）。分身仍是 `type:'drone',own:'iana'` 的 gadget（規則不變），只是 3D/2D 不再畫成無人機。測試 `tests/iana-gemini-v326.cjs`。
- **v325**：煙霧中的我方幹員半透明可見（`smokeA325`：先複製材質再 `figAlpha(.45)`，alphaTest 壓到 ≤.12；2D 也 .45）。黃金（`RKGOLD`=600）以前 `rkFloor` = 目前獎盃，輸了不扣，結算列加「黃金前不扣」。破片手榴彈改用 duel308 肩後特寫（`fragShow` 第 9 參數 `hit` 回呼、`nade308` 3D 拋物線＋爆炸、`roll308`/`die308` 支援 `faces` 手榴彈骰）；Fuze 仍走舊畫面。測試 `tests/smoke-gold-nade-v325.cjs`。
- **v324**：高畫質（R3.comp）最後加 FXAA pass（R3.fxaa，size3D 更新 resolution）。SSAOPass 輸出用自己的無 MSAA beauty target，原本 renderer antialias 被吃掉；改 beauty samples=4 在軟體 GL 會讓地毯條紋復發，故不用。
- **v323**：領事館鋼琴材質改 MeshPhysicalMaterial 亮面烤漆（clearcoat 1、clearcoatRoughness .06、envMapIntensity 1.6），不再是全黑一塊。
- **v322**：高畫質 SSAOPass beauty target 改 24-bit 深度，修正領事館地毯等薄地面物件的紅色條紋（z-fighting）。
- **v321**：金幣只顯示「角色 射擊」（名字陣營色、射擊金色），擲完播射擊，人質面時人質倒下後才 finish。電腦版簡報 header 為 display:contents，#wzOnline 改絕對定位，修正在線時內容區空白。
- **v320**：人質 V3 跪姿及八方向紙牌、護送移動減半、射線翻金幣、防守方四格裝備箱。
- **v319**：陣亡倒下改為 0.45 秒定時動畫，低幀率也會完整倒下再淡出。
- **v318**：底座 icon 預設開啟，`?baseicon=0` 或 localStorage `r6bg.baseicon=0` 關閉。
- **v317**：底座 icon 圖案裁掉留白後填滿整個底座（仍 `?baseicon=1`）。
- **v316**：`?baseicon=1` 的底座 icon 放大成整個底座頂面大小（仍預設關）。
- **v315**：選角按鈕改 icon；陣亡倒下→淡出→地上留 icon。`?baseicon=1` 試看底座 icon（預設關）。
- **v314**：單人簡報期間不重畫背後 3D 棋盤；地圖預覽延後 140ms 並依尺寸快取。
- **v313**：手機與電腦單人對戰七步簡報、選角、裝備箱、計時器及電腦對局小隊與敵方血量。
- **v312**：大跨步紙牌以兩腳外緣中點置中，腳距過寬時縮小（最少 88%）。
- **v311**：紙牌依雙腳位置置中在底座上。
- **v310**：棋盤與對局特寫套用 74 張新版紙牌，大廳和選角維持原圖。
- **v309**：紙板減薄，手機頂列單行排列。
- **v308**：預設肩後射擊特寫改用厚紙板棋子。四骰同排、鎖骰靜止灰鎖、選骰發光、顯示減傷來源和實際扣血。
- **v307**：依使用者紅線，俱樂部會所 D21:F23 改為向屋內凹的三側軟牆，D22/E22 為屋外凹口；打叉的原 D22 直牆移除。P14 通道與所有家具保留。

- **v306**：依使用者澄清撤除 v305 牆體補塊。俱樂部會所 D21:D23 為一道可炸軟牆，E21:F23 清為通道；P14 開口可走。保留其他家具與領事館柱子移除。

- **v305**：移除領事館 O7 門內柱子，填補俱樂部會所田字牆孔與斜角假縫；保留可經過家具。

- **v304**：補齊 33 關訓練與章節獎勵，首次通關、待領點數保留；移除銀行前廳門口沙發。

- **v303**：微縮模式的牆改成滑順霧面混凝土＋shader 圓角＋柔和陰影（`smoothWalls303`）。
- **v302**：微縮模型風 `?mini=1`（淺灰天空、混凝土底座、低角度太陽、移軸模糊、指到牆時發光框）。
- **v301**：成就名稱改成可當名片稱號，依稀有度上色框。
- **v300**：段位從錢包拆成獨立格子（手機大廳 `#t-rk`、電腦 `#t-rkd`）。
- **v299**：獎盃段位 20 段、段位頁、段位之路獎勵。
- **v297**：對戰電腦也計獎盃（勝 +5／敗 −3）；線上 +7／−4。
- **v293**：獎盃依表現計分（勝利、存活人數、任務、人質、誤殺）。
- **v289–v296**：「我的名片」設定頁、立繪可拖曳縮放、好友看到同樣構圖。
- **v286**：Jackal／Dokkaebi 標記時鏡頭特寫被標記者。
- **v285**：修重裝 App 後重新登入培養幹員消失。
- **v280–v284**：遊戲畫面編輯器（`lobby-editor.html`）與獨立圖示。

## 9. 進行中／待決定的事

- 綠界（ECPay）贊助連結審核中，`SPONSOR` 上方註解留著原本項目，通過後放回（v287）。
- 星星評分（訓練關卡）提議過但未定案。
- 使用者曾說「技能需要 2 行動點時，只剩 1 點不能開」，但目前沒有任何技能要 2 點，未回覆是哪個技能。
- 曾提議未回覆：全面核對所有幹員卡能力。

## 10. 回報給使用者的方式

- 繁體中文、口語、完整句子，先講結果（「上線了，v304：…」），再講要他做什麼（如果有）。
- 有畫面變動就附截圖（手機 390×844＋電腦 1400×900）。
- 不要貼長 diff 或技術細節，使用者不是工程師。
