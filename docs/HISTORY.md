- v500（2027-01-02）#plantBtn 圖示換回 act_plant（renderActs 用的同一張），加 pl499 脈衝發亮。
- v499（2027-01-02）手機右側按鈕小字改短＋左側安裝拆彈器 #plantBtn。坑：左側按鈕位置有兩套在排——flowBtnUpd 之外，skill245 的 render 尾端用 const all=[…] 依序重排所有左側鈕（含 turnBtn），新左側鈕要兩邊都加，不然會疊在一起。回歸 tests/phone-hud-v491.cjs（r.cut 檢查小字沒被切、r5 檢查左側鈕不重疊且能安裝）。
- v498（2027-01-02）使用者：手機點 Lion 技能沒反應。`gTargets==="self"` 的技能（和被動式職業技能）要點兩下，第一下只把 `.arm` 加在 `.ocGB` 上；v491 的 `#h491Sk` 每點一下就重畫面板，`.arm` 跟著不見，永遠發不動。改存 `G._arm498`（幹員／輪／階段／行動點變了就作廢），技能格顯示「再點一下發動」。測試 tests/skill-tap-v498.cjs（所有點兩下技能都用技能格實點）。另：領事館 (8,8) 軟牆改成門（使用者指定，黃色樓梯↔後走廊，`MAPS.consulate.rows` 第 8 列）；佔領時橘隊到後走廊 13→9 步，跟藍隊到簽證樓梯的 9 步一樣。簡報預覽圖角度看不到這扇門，沒重拍。
- v497（2027-01-02）使用者：佔領改時間制、拿掉計分。`occPhase434` 轉滿一圈（4 個階段）→ `z.own` 換成該隊、地板整片變色（`occFloor491`：一張無縫網格＋擴散著色器，由佔領的幹員往外擴；高畫質的 SSAO normal pass 要跳過它，`R3.occS491`）；敵人同區＝暫停（`o.hold`，圈變淡），離開＝歸零，沒人在顏色保留。固定 5 分鐘 `OCCMS491`／`G.occ.left`（`occTick491`，電腦行動、擲骰時不扣；`G.clock` 一律 null），歸零後打完那一輪由 `occJudge491` 判定，同區數進延長（先多佔一區贏）。精靈跳過計時步驟。電腦 `occZoneFor434`：佔到的區留一人，其餘去最近的未佔區；17 場電腦對電腦 橘 11:6 藍。測試沿用 occupy-mission/flow/ai。
- v496（2027-01-02）使用者：(1) 手機訓練頁頂列跟大廳一樣：`laSync` 在訓練頁加 `html.laTop`，`<style id="trainTop490">` 是 `#lobbyA` 手機頂列的複本，兩邊要一起改；電腦版不變。(2) 對戰電腦三張任務卡說明重寫成兩行（`misText490`，`\n`＋pre-line，英日韓同步）。測試 tests/train-top-v490.cjs、mission-text-v490.cjs。
- v495（2027-01-01）hud491 技能格立繪 .bg 改 width:40%、right:-6px，貼右邊、不蓋到技能名。
- v494（2027-01-01）hud491 技能格：移除 .ic 技能圖示，改 <img class="bg" src=portraitURL(u.op)>，absolute 右側 55%、object-position 50% 14%、opacity .55、mask 往左淡出；.tx 加 text-shadow。進攻方沒有道具圖（img/ui/gadget-v395 只有 16 位防守），所以一律用立繪。
- v493（2027-01-01）六項優化（見 AGENTS）；第 6 項手機版由 v491/v492 做，電腦版技能按鈕 #dsSkill247 加 .dsUse492 小字接 usedRound491，用詞「本回合已用」。
- v492（2027-01-01）hud491 技能格：hudReadout 輸出的「本輪」一律換成「本回合」，usedRound491 標籤改「本回合已用」。I18X 補 本回合已用／本回合剩 1 次（turn／ターン）；韓文 LX415.ko.x 在 build 時補。測試 tests/phone-hud-v491.cjs 同步。
- v491（2027-01-01）手機對戰五格面板：hud491 包 window.renderPanel，PORTP() 且 play 時在 .sheetbar 後插入 #h491（.hAct 啟動菱形 --tk 隊伍色、.hRow 五個 .hSl[data-h491]、.hBt = #h491Sk 技能按鈕＋#h491End）。原 .box 只用 CSS 隱藏，#acts 仍由 portActs 搬到 #actsR，actsFit/flowBtnUpd 依新面板高度重排（轉向、紀錄自動貼在面板上方）。技能格 .can 時 2.2 秒脈衝發亮，.on/.arm 跟 .ocGB 同步；點技能後重畫一次。點格子＝onCell＋followCam（同 opsBar）。頂端：.obActs 隱藏、.obActs+.obTeam .obHp 隱藏、justify-content:center。回歸 tests/phone-hud-v491.cjs。
- v490（2027-01-01）任務房間紅框：room474 flood 把 c.breach（破掉的牆）當牆，破牆不再把隔壁房間併進來；roomMark474 只在部署階段畫，開打後整組不顯示（原本是淡化）。news490。測試 tests/room-mark-v490.cjs。
- v489（2027-01-01）Twitch 英文次數與效果縮短，電腦版 1400×900 英文技能欄無捲動。
- v488（2027-01-01）技能說明校稿 12 條（data/skills.csv＋skilltext488），skUse 例外修正。
- v487（2027-01-01）技能說明兩欄排版擴到作戰檔案、商店、技能商店、培養技能頁、對戰中資訊；只在說明含「次數：」時套用，其他文字照舊。
- v486（2027-01-01）次數行改成「一局 N 次，每回合 1 次」等，依 canDo 與 GDX〔佈防〕標記整理；翻譯在 skillcount486（I18X＋SK484）。
- v485（2027-01-01）選角技能說明：左欄標籤、右欄內容的兩欄格線（pvSkRows485/.skRows485），五語言與電腦英文檢查過；沒有標籤的說明（自訂技能等）整行顯示。
- v484（2027-01-01）技能說明多語：I18X 與 SK484（ja/ko）以「值」和「標籤＋值」兩種鍵收錄，避免 I18R 的「N 格內」規則把整行翻錯；trKey 最前面查 SK484。58 位 × en/ja/ko/zhs 在本機逐一比對。
- v483（2027-01-01）使用者要「一眼看懂」：data/skills.csv 58 列技能說明重寫（刪按鈕顏色、動畫、例外），英文 I18X 以 \n 和 <br> 兩種鍵放在 skilltext483。
- v482（2027-01-01）：修正：計時頁時鐘和佔領任務卡的圖片，手機上也會先載好。
- v481（2027-01-01）：計時頁的時鐘圖也改成開遊戲時先載好。
- v480（2027-01-01）：每一頁檢查過一遍：成就、規則、訓練、個人頁、頭像的圖片也改成開遊戲時先載好。
- v479（2027-01-01）使用者畫圖指定＋「就是原本樣子往下移動」：pick471 不再把 .pvVitals/.pvDice 複製成卡片下方 6 格條，改成顯示卡片內原本的兩塊（只藏 #mfAdd），內容列 `minmax(0,1fr) auto auto`；`.pvSquad` 第一列 `minmax(250px,auto)`，`.pvSkill/.pvSkillDesc` overflow visible，長說明（Mira、Echo）完整顯示。
- v478（2027-01-01）：佔領任務卡改用 img/ui/occupy-v478.webp 與金框白旗、菱形地標 SVG。occWiz434 移除人質卡的背景層，沿用原任務說明、領事館及計分。
- v477（2027-01-01）：圖片不再點了才出現：作戰檔案、商店、選幹員的幹員圖原本每次開頁都重新解碼，改成開遊戲時解碼一次、之後共用；排名徽章、選單圖也一起先載好，而且遊戲一打開就開始載。
- v476（2027-01-01）：人質房的流動光也改成紅色，和炸彈點一樣。
- v475（2026-12-31）：任務房間標示改版：拿掉整間上色和大標籤，改成沿房間外牆一圈流動的光（紅色是炸彈點、黃色是人質房），不擋視線。
- v474（2026-12-31）：部署時任務房間在地圖上更明顯：整間上色（紅色是炸彈點、黃色是人質房），沿牆一圈亮框，上方有大標籤（A、B、人質），縮到最小也看得到；開打後變淡。
- v473（2026-12-31）：手機排行榜改成整頁：蓋過上方列到底部選單，第一名改成細長橫幅，每行變矮，一次看到約十位。
- v472（2026-12-31）：步槍兵的「精準射擊」改成花 1 行動點。
- v471（2026-12-31）：手機選角：數值移到卡片下方滿版，「加入小隊」和「只看已解鎖」同一排；道具頁、作戰檔案的圖片開遊戲時先載好；拿掉對戰長度和電腦難度（固定最難）；部署換到道具時視角不跳；放盾牌時鏡頭拉近選方向；Lesion 一次行動可丟 2 顆蠱毒地雷、距離 6 格。
- v470（2026-12-31）：Buck 選角卡改次數無限（skills.csv 還寫 3）；佔領開局手機地圖轉直放大；按完成後自動選下一位能行動的幹員並轉鏡頭。
- v469（2026-12-31）：佔領選單跳過地圖與對戰長度；修正精靈開局後 SCREEN 停在 setup，導致快轉、分數列等功能在對戰中沒出現；佔領電腦預設 2 倍速；拿掉安裝拆彈器按鈕。
- v468（2026-12-31）：使用者回答雷射門任何房間都能放、可以被技能破壞、不做「多花一個行動無視」。實測：Thatcher、Ash、Hibana、Ace 原本就拆得掉；IQ、Kali 只看房間格，門窗格不在房間裡所以拆不到；Buck 打穿路障不會拆道具。`gatehit468` 包 `useGadget` 補上這三個。Twitch 電擊無人機靠 `GSTR.gate` 可以點雷射門。舊的 `twShock`（無人機掃描放電）清單沒加。
- v467（2026-12-31）：使用者問為什麼到處都是 Aruni 雷射門（v246 起只要 Aruni 有次數，所有目標房間的門窗都畫雷射門；人質局沒人質的 B 房也算、打牆洞進去也會觸發），決定改成部署時自己選 2 道門窗。`SETUPOPS` 加 aruni，`GT.aruni`＝門窗格（路障或已開，非 Castle 板、旁邊有室內空格、還沒有雷射門），雙格門任一格都能點、存在錨點（`gateAnchor467`）。`stepHooks` 改查 `gateAt467(x,y)`（含雙格門另一格），從門外踩上門格才觸發，`fx392('gate')` 沿用 v393 動畫，紀錄「剩 N」＝場上還剩幾道。不再需要目標房間。卡片原文的「多花一個行動無視效果」仍沒做。爆炸、EMP、IQ 會照一般道具規則拆掉雷射門（GSTR 1、side D）。佔領模式加進 `OCCSK437`／`OCCPLACE437`。
- v466（2026-12-31）手機選角 `.pvVitals` 三格寬只有約 67px，「移動步數」被擠成兩行；phone311 區塊改成 block（標籤一行、數字一行），標籤 nowrap。
- v465：Glaz 被動熱成像瞄準鏡＝煙霧對他無效（卡片 zh「Glaz 的視線可穿透煙霧與毒氣覆蓋物」，原本沒實作；毒氣本來就不擋視線）。新增 `thermSmk(u)`（看 `u._op||u.op==='glaz'`）。`inSight` 對 Glaz 傳 `ignoreSmoke`；`seenBy` 原本敵人站在煙裡一律看不到，改成只要有活著的 Glaz `inSight` 到就看得到；`shootables0` 轉向射擊那條、`visRays`（Glaz 在煙裡或光線碰到煙都不截斷）、`twCanHit`、`gadgetVisibleTo` 遙控無人機一起改。畫面：2D 單位迴圈與 3D `seen` 原本煙裡的敵人硬藏，改成只看 `vis`。Glaz 的 `pd` 說明改寫，韓文用 `glaz465` 區塊包 `lxLoad415` 補進 `LX415.ko.x`（沒改 ko-v416.js）。回歸測試 tests/glaz-smoke-v465.cjs。
- v464（2026-12-31）選角資料卡 `pvDossier257` 的 `.pvVitals` 改成三格：血量、移動步數、奔跑（`unit.run`；不能奔跑顯示「—」）。`pve257.css` 三欄、gap 4px，第三格琥珀色邊線（desk311 也加）。使用者指定。
- v463（2026-12-31）開槍打敵人（非隔牆、非 NOLOC）後在 `shootUnit` 設 `sh.exp=[x,y]`，`seenBy` 既有的 exp 分支讓被打方整隊在射手移動前都看得到他（被擊殺後也不會失去視野）；只轉向不算移動，走動時 `u.exp=null`。擊殺時記一行「開火位置暴露」。使用者指定。回歸測試 tests/shooter-exposed-v463.cjs。
- v462（2026-12-31）Buck 萬能鑰匙改成無限次數（GDX.buck 次數 3→99；99 以上一律顯示 ∞，和 Sledge 同規則）。使用者指定。
- v461（2026-12-30）四款收藏底座與縮圖改用 img/rim20261230/，COSH445=.065，圖示維持半徑 .355。保留原商品、價格與骰子。回歸測試 tests/cosmetics-v431.cjs。
- v432（2026-12-25）：排行榜與好友代碼搬到 Firestore（lb432、prof432），Google 登入者寫入、所有人讀取，仍合併 MQTT；規則在 docs/firestore-rules-v432.txt。
- v431（2026-12-25）：聲望外觀商店：底座、幹員塗裝、骰子外觀，只套在自己的棋子與骰子。
- v430（2026-12-25）：音效：輪到你、隔牆腳步、無人機馬達、地圖環境音，全部用 Web Audio 合成，沒有新檔案。
- v429（2026-12-25）：黃金以上排位（電腦對手）三戰兩勝與禁用；同地圖同任務、每局換邊；禁用畫面期間選角倒數暫停。
- v428（2026-12-25）：線上快捷訊息，1.5 秒冷卻，氣泡 3 秒；訂閱時記下時間，忽略保留訊息裡的舊訊息。
- v460（2026-12-29）：收藏底座造型移到外圈、icon 恢復全尺寸；`chip315` 包裝只調高度，商店預覽的 icon 是 `f.disc460`（以前被底座蓋住），預覽鏡頭抬高。烘焙前先合併成一個物件，速度快很多。測試 cosmetics-v431。
- v459（2026-12-29）：翡翠骰退回 v457（v458 金邊像水管），四款骰子定案。
- v458（2026-12-29）：翡翠骰金窗花改立體鏤空、浮雕加高；圖在專案檔 cosmetics-v458。
- v457（2026-12-29）：翡翠骰角上白石改成全金回紋與金邊；圖在專案檔 cosmetics-v457。
- v456（2026-12-29）：遺物骰每角一塊斜切角片＋一顆凹星，翡翠子彈重雕成玉浮雕；圖在專案檔 cosmetics-v456。
- v455（2026-12-29）：翡翠子彈改同材質玉雕，黑鐵子彈去白邊；圖在專案檔 cosmetics-v455。
- v454（2026-12-29）：戰場遺物改黑鐵／銀／金，翡翠王庭改白玉／碧玉／祖母綠；圖在專案檔 cosmetics-v454。
- v453（2026-12-29）：戰場遺物、封鎖工區、翡翠王庭骰子依各自材質重新配色，不再用紫色；圖在專案檔 cosmetics-v453。
- v452（2026-12-29）：戰場遺物、封鎖工區、翡翠王庭骰子照概念圖重做，骰色看子彈（紅骰一律紫）；對照圖在專案檔 cosmetics-v452。
- v451（2026-12-29）：冰封前線子彈改成青藍／深藍／紫。
- v450（2026-12-29）：冰封前線子彈改成淺藍／藍／深藍分黃橘紅。
- v449（2026-12-29）：冰封前線骰子材質直接取自概念圖、銀框一體成形、角落補滿、拿掉框線，骰色改用子彈顏色。
- v448（2026-12-29）：冰封前線骰子六面用六張不同的冰紋。
- v447（2026-12-29）：冰封前線骰子照概念圖重做（冰面取自概念圖、立體銀骨架、子彈筆直）。工具 tools/cos447，素材 img/cos447。
- v446（2026-12-28）：外觀骰子照概念圖做成立體骰（Blender GLB：骰面 core＋框角螺栓等零件），擲骰與商店預覽都換形狀；對照圖在專案檔 cosmetics-v446。工具在 tools/cos446。
- v445（2026-12-28）：四套收藏戰棋（使用者 GPT 設計）。底座 Blender 烘焙 GLB＋抬高棋子＋頭像徽章；骰面重做（子彈擺正）＋琺瑯線辨識骰色；舊款退款 cosMig445。工具在 tools/cos445。
- v444（2026-12-28）：外觀真實材質。Blender 底座 GLB（tools/cos444/build_bases.py，Poly Haven CC0 ＋程序貼圖 make_textures.py），火焰／全息用著色器；骰子用貼圖照片＋法線粗糙度。卡片縮圖 img/cos443/th_*.png 是在瀏覽器用 cosBase443／cosDie431 渲染後存檔。
- v443（2026-12-28）：外觀改材質：5 款有形狀的底座（cosBase443）、6 款材質骰（cosFace443，保留骰色外框）；塗裝下架，舊款一次退還（cosMig443）。卡片用 3D 縮圖（cosThumb443）。
- v442（2026-12-28）：外觀改成商店第四分頁（技能右邊、等寬）；點外觀先 3D 預覽（cosPv3D431、COSP431.sel），購買要確認（cosAsk431）。cosApplyCfg431／cosDie431 拆出。測試 cosmetics-preview-v442。
- v441（2026-12-28）：作戰檔案的幹員圖鑑拿掉搜尋欄（`libHTML` `.ixSearch` 只剩類型下拉，`intelBind` 拿掉文字篩選）。
- v440（2026-12-28）：Twitch 頭太大（商店）。HEAD340.twitch 只量到鼻子（頭套），改 [188,74,146]；IX_HEAD 清空。
- v439（2026-12-28）：大廳盾兵、男衝鋒兵往上；培養頁新兵往下、立繪底部不再淡出。
- v438（2026-12-28）：大廳與培養頁的 16 張培養幹員圖統一對齊（以頭盔為主），只改 data/lobby.json、data/ui.json。
- v437（2026-12-26）：佔領：所有道具和技能在對戰中都能用，限幹員 3 格內看得到的格子；兩隊電腦也會用。
- v436（2026-12-26）：佔領：拿掉衝刺加成（使用者不要），兩隊都能在對戰中封門窗（barTargets 放寬）。拿掉衝刺後電腦對電腦 23:13；大廳再往下挪一格（y16–20）也差不多（22:14），所以維持 y15–19。
- v435（2026-12-26）：佔領改成腳下轉圈得分、沒有回合上限、東邊兩間合一，並平衡兩邊。找原因的過程：兩邊都用同一套行軍 AI 時勝率接近，原本的差距來自 (1) 東邊路線要翻有路障的窗、(2) 不能衝刺的防守幹員較多、(3) 東邊進大廳要穿過一格寬的儲藏室，隊友互相卡住、(4) 防守 AI 看到敵人就停下。大廳區域上下位置對勝率影響很大（y13–16 偏橘、y15–18 舊規則偏藍）。測試：`OCC_EXP` 環境變數可以在 occupy-ai 測試注入實驗程式，`OCC_G0` 換種子。
- v434（2026-12-26）：佔領任務。使用者定的：中間區域 2 分、兩邊各 1 分、雙方從屋外兩邊開始、佔一輪得分、先到 5 分、不重生、1 分區要是出生點附近的小房間而且一上一下錯開。地圖選領事館（西側黃門與東側簽證門到大廳 15/16 步）。坑：領事館的門預設有路障，電腦防守方不會拆，所以佔領模式一開始把所有門打開；原本的防守 AI 只往 anchor 一步步走、很少衝刺，改用 occMarch434 行軍。
- v433（2026-12-26）：拿掉控制任務（使用者要求）。精靈不再出現控制卡，舊存檔的 cfg.mission='control' 自動改回 bomb；程式保留供佔領玩法使用。
- v427（2026-12-25）：控制任務。控制點放在 5 個不同房間（兩個炸彈點房間＋最遠點取樣），離出生區越近分數越低；房間內只有一方存活幹員才算控制；計分後被拿走的控制點的防守 AI 改守還沒計分的房間。14 場電腦對電腦無錯誤，進攻方勝率偏高（多半是全滅防守方）。精靈第三張任務卡用 SVG 畫的六角片。
- v426（2026-12-25）：短局 4 輪選項（對戰電腦）。AI 主動找射擊位置的嘗試：防守方後期偷看機率 .6→.9、可偷看兩次、第 4 輪起第二名遊走者、進攻方看到敵人時走到能開槍的格子；32 場比對射擊數 17→17、進攻勝率 53→66%、人質護送 8→4，不採用。
- v425（2026-12-25）：升段與傳說成就的全螢幕演出：旋轉光芒、脈動光暈、26 顆粒子、徽章彈入、SFX.win(true)＋震動；比賽中拿到的成就排隊到結算出現；prefers-reduced-motion 時關掉光芒粒子。
- v424（2026-12-25）：結算畫面 MVP 卡 `mvp424`：立繪（遮罩淡出）、MVP 標籤、名字、陣營、三個數字，進場動畫；尊重 prefers-reduced-motion。
- v423（2026-12-25）：長按說明 `lp423`：document 捕獲階段的 pointerdown/move/up，520 ms 未移動超過 9px 即觸發；canvas 上用 `R3.pick` 取格子 → `lpCell423(x,y)`（`cellName`、`seenBy` 過的幹員名稱/耐力/`status387`、`gadgetVisibleTo` 的道具、人質、拆彈器）；其他元素往上找 data-tip/aria-label/title。觸發後 1.5 秒內的 pointerup/click 被吞掉，避免誤點。
- v418（2026-12-25）：v417 新增的引爆文字補上日文、韓文（8 句、5 種句型、1 則公告），用詞跟既有表一致；修正简中「貼上牆」被轉成電腦用語「粘贴墙」。
- v422：被打的感覺（`<script id="hit422">`）：包 `damage`，自己陣營（`G.player`）掉血 → `hitFx422(dead)`：全螢幕紅色邊框 `#hitV422`（陣亡加 `.kill` 更重）＋3D canvas 加 `.shake422`；任何幹員陣亡 → `SLOW422.t=Date.now()+700`，ff420 的時間扭曲以 .35 倍走（setTimeout 也拉長，但不超過慢動作結束），快轉中不放慢。測試 `tests/hit-feel-v422.cjs`。
- v421：電腦進攻方搶任務。`aiSpawn421()`（newGame 玩家當防守方時）挑離目標最近的出生區（70%，否則第二近）；`aiAttacker` 內：沒看到敵人、路線不用破牆、還剩 2 行動點時先 `sprint`（帶人質者不限行動點）；下一格被隊友佔住先重算一次路線（`u._rr421`）；帶人質者（`carry421`）還能移動時不射擊；拆彈器裝好後結束前面向拆彈器再 overwatch。電腦對打工具 `tests/ai-vs-ai-v421.cjs`（關掉繪圖、4× 快轉、固定亂數，一局約 10 秒）。改前 80 局／改後 60 局：進攻勝率 39%→53%、裝拆彈器 37%→63%、帶走人質 20%→43%、救出人質 0→3、時間耗盡 31%→22%。
- v420：對戰中螢幕常亮（`wake420`，`navigator.wakeLock`，每 0.7 秒檢查 SCREEN==='game' 且未結束）＋電腦行動快轉（`<script id="ff420">`）：按鈕 `#ffBtn420`（div role=button；**不要用 id `ff420`，那是 script 本身的 id**）只在離線對戰電腦、`G.ai` 時出現，1×→2×→4× 存 localStorage `r6ff420`。快轉時 `performance.now()` 以倍率前進、新的 `setTimeout` 延遲除以倍率（`ffOn420()`），`Date.now()`（計時器）不動；2× 以上 `shotCam` 直接回 false。注意：無頭瀏覽器沒有顯示卡，電腦回合的牆鐘時間主要花在軟體繪圖，量節奏要把 `R3.renderer.render` 換成空函式再比（v420 實測 4× 約快 2.4 倍）。測試 `tests/fast-forward-v420.cjs`。
- v417（2026-12-25）：使用者：「Thermite 技能跟爆破炸藥貼上後不會直接引爆，但要有一個按鈕引爆，在引爆之前都會存在；Thermite 會閃爍紅光，爆破炸藥不會；只有釋放的幹員可以引爆；貼上時不消耗次數，引爆時才消耗行動點。」解讀：貼上不花次數也不花行動點，引爆時花 1 行動點和 1 次數；同時貼著的數量不能超過剩餘次數。實作見 AGENTS.md §8 v417。坑：`skillButtons` 在 render 後 setTimeout 才畫，測試要等一拍；炸藥特效用貼上時記下的 ux/uy/dx/dy，幹員走開後再炸，方向仍對。
- v416（2026-12-25）：使用者問「為什麼還沒翻的？就是把它全部翻譯掉啊？」v415 把日韓的規則書、幹員卡規則和舊公告留給英文代替，這版全部翻完：規則書各 1,559 行（對繁中逐行檢查結構）、69 張卡、183 則公告、零星字句與熟練度句型。規則書另存檔，打開才下載，下載失敗顯示英文。介面表裡還有約 350 句沒有日韓文，已查過整份程式沒有任何地方用到，是舊版留下的，沒翻。測試：`tests/i18n-full-v416.cjs`（手機、電腦）。
- v415（2026-12-25）：使用者要「檢查語言翻譯的部分補足並且建議我還可以有什麼語言，不用建議你直接執行」。做法：Playwright 在手機與電腦開遍所有畫面、對話框、商店、作戰檔案、每名幹員詳情，再讓電腦對打 6 場，收集 `I18MISS`；英文缺 432 句（玩法指南、技能說明、成就條件、部署紀錄、設定頁），補 530 句＋16 種句型。語言選擇：简体中文（中國大陸玩家多、可以從繁中自動轉，連規則書都轉，成本最低）、韓文（R6 大市場），日文補齊。日韓表以繁中原文為 key，放 `i18n/<lang>-v415.js`，選到才載入（日 123 KB、韓 232 KB、简中 109 KB，預設繁中完全不下載）；日韓缺的先顯示英文。卡片規則原文與舊公告在日韓仍是英文。坑：`I18TC` 只在開機編譯一次，後來 `I18T.push` 的幾十個句型其實從沒生效（改 `i18tc()` 懶編譯）；`trText` 把空白正規化，含 `\n` 或全形空白的 key 永遠對不到（改成先試原文、多行先試整句再逐行）；句型的 `lit` 也要用正規化後的字。语言选单的选项不能被简中转换（`.lsel` 加進 `I18SKIP`）。字型只加 `html:lang(zh-Hans|ko|ja)` 的系統字型堆疊，不下載網路字型。測試 `tests/i18n-v415.cjs`（含手機不爆版、只下載選到的語言檔）。
- v413（2026-12-25）：使用者要「再次檢查每個幹員的操作技能」。做法：Playwright 在銀行地圖上對每名 SCRIPTED 幹員擺好自己、隊友、敵人與敵方道具，走 `gTargets`→`G.mode='gadget'`→`onCell`（或 `useGadget`／`twDeploy`），比對技能說明（`data/skills.csv`）與實際狀態差異；佈防道具另跑一輪。全部沒有 pageerror。和說明不符而修的：Thatcher（EMP 拆鐵絲網、一般盾牌、黑鏡 gadget 但牆格 `mirror` 留著）、Alibi（`within(3)` 不看牆，佈防時可丟到屋外）、Thermite（目標永遠相鄰，`cheb===1` 一定扣自己）、Blitz／Pulse 沒有紀錄、Finka「Finka 替 Finka」。卡片第二版本 jager_alt、tachanka_alt、hibana_alt、lesion_alt、maestro_alt、nokk_alt、ace_alt 的技能沒寫（`ensureOp` 的 gd 前綴【尚未實作】），手機精靈的版本鈕卻能選到：改成只列 `varOK413` 的版本，`mkUnit` 遇到這些 id 換回 base。作戰檔案的卡片版本仍可瀏覽。測試 `tests/operator-check-v413.cjs`。
- v412（2026-12-25）：使用者要「每一個介面以及所有的標示在不同的地方是否同步」。用 Playwright 抓手機／電腦的部署、對戰、無人機面板文字，再對照規則頁、讀取提示、教學和程式實際行為。找到：(1) 技能名稱兩套來源，`skGet` 先讀 `OPS.g`、`skName` 先讀 `OPC.zh.g`，CSV 名稱跟 `OPS.g` 一樣時 `skPut` 不寫 `zh.g`，於是電腦版小隊列表等處顯示卡片舊譯名（9 名幹員）；改成 `skPut` 一律寫 `zh.g`，`tblLoad('r6skills')` 前先跑一次對齊。(2) 教學 4 步移動只寫「點亮起的格子」，v405 後第一下只畫路線，新手會以為沒反應。(3) 規則頁：監視器→攝影機、掩護表缺路障 −2／破洞 −1、「移動格數用完會要你選監視方向」實際是移動點和行動點都用完（`owAuto`）或按結束階段（`owq`）。(4) 讀取提示：牆洞寫 −2（實際 −1）、「緊貼牆邊多 1 掩護」（實際只算鄰格家具）、拆彈器「引爆」（實際完成拆除）、鐵絲網「立刻結束啟動」（實際 −1 移動點）。(5) 名詞混用：闊劍／闊刀、鐵牆／加固牆、防彈盾／機動護盾／可部署盾牌、掩護射擊／監視、GSH Nomad 寫 Airjab。全部用字串取代（含 I18X／I18T 的鍵，英文值不變；`rulesmd` 是實體規則書翻譯，不動）。無人機面板「按左下「掃描」」在電腦版改成「按 Z 結束移動並掃描」（電腦版沒有左下按鈕）。拆彈「要撐一回合」統一寫「兩個防守階段」。測試 `tests/ui-sync-v412.cjs`（手機＋電腦：技能名一致、舊名詞不出現、電腦小隊列表、無人機提示、英文不缺）。
- v411（2026-12-25）：使用者要「再次檢查所有路線」（標準：門窗進來一定不能卡、外圍至少兩人寬）。v402 的版面檢查仍全過；新寫 `tests/map-routes-v411.cjs` 改用遊戲本身 `reach`（障礙、斜走不能鑽牆角、窗戶要預留落地步），12 次隨機炸彈點×三種任務、3 移動點（護送人質）穿門窗。找出 25 個門窗正後方被 `stand` 家具占住的格子（能走但要爬、多 1 點）。用腳本在 ±1.6 格內找最小位移、留在原房間、不壓其他家具；放不下的縮短（領事館廁所 counter、咖啡館廚房 kcounter）或刪掉（銀行 1 格寬走道的 3 台 printer）。領事館後走廊兩張 bench 改成 1 格寬放在窗與窗中間（原本往下移會擋到 12,9 的門）。銀行 counter 上的 dishes 跟著移。新測試在 v410 上 25 處失敗、v411 全過。
- v410（2026-12-25）：使用者說「遊戲不能卡頓、圖片不能卡」。量測：對戰畫面每幀 draw call 銀行 7,119、領事館 7,947、俱樂部 9,329、咖啡館 10,650（靜態牆 517 個 box×6 材質群組＋陰影 pass）；大廳立繪 1310×3072 顯示 227×533。做法見 AGENTS §8 v410。合併一次約 60ms（無頭瀏覽器），只在 buildStatic 時發生。既有失敗：`tests/blast-gadgets-v385.cjs` 在 main 上就逾時（等待條件，與本版無關）。
- v409（2026-12-25）：使用者要求網站不能被攻擊、偷走、竄改。檢查結果：線上資料全在公開 MQTT（`broker.hivemq.com`/`broker.emqx.io`），任何人都能寫任何主題，對手名字、對戰紀錄（`G.log[].msg` 是 HTML，`renderLog` 用 innerHTML）、自訂幹員名（`nm()` 沒跳脫 `u.nmz`）都能被塞 `<img onerror>` 讓別的玩家的瀏覽器執行程式，進而偷同網域 localStorage 裡的編輯器 GitHub 金鑰（`lobEd.tok`）改網站。修法：新增 `<script id="netsafe409">` 的 `r6Clean409`（深度走訪；一般字串把 `<>"'`` 換成 ‹›＂’ˋ；看起來像 JSON 的字串先 parse 再清再 stringify；鍵名 `msg`/`msgs` 用 inert `<template>` 白名單只留 B/I/EM/STRONG/SMALL/SPAN/BR/U/SUB/SUP 和 `class`；丟掉 `__proto__`/`constructor`/含怪字的鍵），掛在 shim 的 `parse` 和 WebRTC `dc.onmessage`。`nm()` 跳脫 `nmz`。three.js 17 個檔從 npm `three-0.147.0.tgz` 複製到 `vendor/three-0.147.0/`（CDN 被入侵就能改遊戲；測試裡 `R6_THREE_DIR` 的 route 不再需要但無害）。`lobby-editor.html` 改教 fine-grained token。Firestore 匿名列出 `users` 會被拒（403，已確認）。排行榜仍在公開 MQTT，任何人都能改分數或清掉：要根本解決得搬到 Firestore 加規則。回歸 `tests/net-safety-v409.cjs`。
- v408（2026-12-25）：使用者說 v406 的掃描光線「不對，是像雷達那樣，龍珠雷達看過嗎」，又說遊戲不能卡頓。改成 ShaderMaterial 畫的圓形雷達面（格線、距離圈、紅線＋漸淡扇形殘影、範圍外變暗），敵人變黃色光點。材質只建一次、放無人機時預先編譯。坑：ShaderMaterial 的顏色不經過色彩空間轉換，畫面看起來比數值亮很多，底色要調很暗（0,.07,.025）才是深綠；無頭瀏覽器拍示意圖要凍結 performance.now 並手動 render。
- v407（2026-12-25）：使用者說 v405 走路的線太粗、好醜。改成細線（`BOX3` 0.03 寬、淡白）、每一步一個綠色小箭頭指向前進方向（`mvChev407` ShapeGeometry）、終點細圓圈＋小點，「再點一下移動」字卡縮小；2D 備援線也變細。操作不變。
- v406（2026-12-25）：使用者要「掃描做成動畫：以無人機為中心一條紅線順時針旋轉，延伸到無人機的可視範圍，敵人紅線碰到才跳出來，之後常駐顯示」。規則沒改（掃描當下就標記），只是畫面延後：`R3.swH` 暫時藏住本來看不到、這次被掃到的人，紅線角度經過他時才顯示並跳紅圈。同時處理 v396 檢查提到的「掃描完鏡頭立刻跳回幹員」：掃描期間鏡頭停在無人機房間（`sweepCam406`）。坑：被無人機標記的防守方不是畫人物（`seenBy` 不看 spotted），而是 `pin3D` 紅色圖釘，所以圖釘和 2D 圖也要一起藏；測試裡 Mute 的干擾器會讓掃描失效，換成 Jäger；無頭瀏覽器只有 4 fps，拍示意圖要凍結 performance.now 並手動 render。
- v405（2026-12-24）：手機格子小、點錯就直接走出去吃掩護射擊（v396 檢查發現）。改成點綠格先畫路線（`G.mvPv`、`mvPv405`），再點同一格才走；點別格換路線，點其他東西取消。路線用 `update3D`／`render` 包裝畫，`toneMapped:false` 讓綠色不被色調壓暗。`tests/move-preview-v405.cjs`（R6_VIEW=phone|desktop）。
- v404（2026-12-25）：使用者說進攻方只需要部署人。進攻方改用跟防守方同一套面板：五個幹員、返回、一顆主按鈕（「幫我擺好」放完變「完成部署」，按了開始）。拿掉「一次放到」出生點按鈕和地圖上的「出生點 N」牌子、三角標（會蓋住格子），空的出生格直接亮橘框。「幫我擺好」只放還沒放的人，跟已經放好的人同一個出生點；一個都還沒放就隨機選，退掉再按會換另一個。雙人合作的倒數和隊友狀態留在面板，按鈕仍是「鎖定部署」。
- v403（2026-12-24）：v402 加寬銀行、領事館並移掉汽車後，選地圖的預覽圖跟實際地圖對不上，重拍八張。原圖是置中裁切（手機從 780×1688 裁 y=428 起 831 高，電腦從 1600×1029 裁 y=2 起 1024 高），用舊版重拍比對確認同一個裁切位置。坑：第一次畫的時候燈籠 GLTF 還沒到，要清快取再畫一次；無頭瀏覽器（swiftshader）拍出的背景照片比原圖稍微糊一點，棋盤角度一致。
- v386（2026-12-24）：使用者說「無人機、電擊無人機放出時還是黃色格子很不清楚」。先給三個方案的實機示意（project files `drone-cells-v383/`），使用者選 B（框線＋中間圖示）。update3D 的 curTargets 迴圈在 `droneMode386()`（play 且 mode 為 drone/dronemove/twdeploy/twmove）時把格子收進 `dc386`，不進 tg/glow（原本有單位的格子會變成高光柱）；清 dynG 後 `droneCells386(dg,cells)` 每格加一片 ShaderMaterial 框（`droneFrameMat386`，顏色 `DRC386`）和一片 canvas 徽章（`droneIconTex386`，`cvTex369` 快取），userData.cell 讓點擊落到該格。twshoot/twdestroy/twface 不變。2D canvas 後備（沒有 3D 時）沒改。坑：測試裡無人機掃描完的 `G.scanFx` 藍格會留在 tgtIM，要先清。既有 `tests/twitch-drone.cjs` 的 `collateral317 is not defined` 是 v385 前就有的失敗。
- v402（2026-12-24）：使用者說「檢查路線哪裡卡，窗戶進來、門進來一定不能卡，咖啡館右下角會卡，建築外圍最少要可以通過兩個人」。寫了檢查程式（同 `tests/map-routes-v402.cjs`）：家具 `obst` 但沒有 `stand` 的格子可以穿過但不能停、`tall` 不能走，門窗任一側是這種格子就算卡；外圍用「沒有任何 prop 的室外格組成的 2×2 方塊」覆蓋，從建築往外不經覆蓋區能走到地圖邊緣就代表外圍斷了。找到：咖啡館車庫門 (27,25) 進去就是兩個木箱（使用者記得的右下角）、冷凍庫門口木箱、冷凍庫窗邊高架子、VIP 室窗邊沙發和聖誕樹、東側窗外汽車、西側巷子兩台車、北側四個盆栽把兩格寬的街道佔滿；俱樂部吧台窗下的架子、撞球桌貼窗、西側兩台廢車；銀行西側與北側只有一格寬（地圖本身就不夠）、貸款室窗下沙發、窗外汽車；領事館旋轉樓梯上方和正門下方只有一列。銀行 rows 四周各補一格、所有座標 +1,+1；領事館上下各補一列、y +1（`spiral.cy`、`medal`、cams、labels、props、spawns、matRects 一起移，用腳本改不要手改）。教學和訓練裡寫死的座標也一起移。坑：外圍判斷要把裝飾 prop（樹、盆栽、樹籬）也算進去，規則上可以走但畫面上看起來被擋住。
- v400（2026-12-24）：檢查報告第 3 項「電腦進攻方不救人質」。讓電腦對打（我方只按結束階段）找原因：銀行人質局兩場都是電腦進攻方自己用破片手榴彈波及人質而輸（`hostHarm`）。選目標時排除爆炸範圍內有人質的格子。第二輪對打換成「誤擊人質」：電腦射擊和雙方自動掩護射擊都會隔著人質開槍觸發 v317 擲硬幣，一半機率直接判負；改成電腦不選這種目標、掩護射擊不自動開這種槍（玩家手動射擊照舊擲硬幣）。修完後俱樂部、領事館、咖啡館人質局電腦進攻方都在 3–6 輪內救出人質。另外加對戰電腦難度（確認頁「電腦難度」一格）。
- v399（2026-12-24）：檢查報告第 1 項「手機部署地圖太小」：原本直式只依地圖寬度塞滿畫面寬，上下留一大片桌面。改成部署時把地圖轉 90° 並依實際可用空間置中（`depFit399`），進攻方舊部署面板同樣適用。坑：可用高度要用畫面上 `.panel` 的頂端量，部署三步驟面板高度不同，所以 `render` 裡比對 `depKey399` 變了才重新 setView，避免一直蓋掉玩家自己的縮放。
- v398（2026-12-24）：檢查報告第 4 項「掛機也有獎勵」：實玩一局完全不動也拿 +500、獎盃 +6、全隊熟練度升級、9 個成就（含刁鑽）。改成自己啟動幹員少於 3 次算掛機：獎勵三成、不加熟練度、贏了不加獎盃（預先放 d=0 的 G._trd）、成就只放行 first/vet/owl/mime/lose5/streakL。結算時成就通知原本一個接一個跳約 30 秒、還會帶到下一個選單，現在不跳，結算畫面成就圖示下面一次寫出名稱。坑：G._trd 不能刪，`showAnalysis` 用它畫獎盃列。
- v397（2026-12-24）：檢查報告第 2 項：按「結束階段」後進 owq 模式只有 1.4 秒的 bigNote（CINE 關掉時根本不出現），再按結束階段會重算佇列、看起來像當掉。手機面板改常駐說明＋「照目前朝向結束」。
- v396（2026-12-24）：使用者要幹員擺好自動跳道具、道具擺好自動跳場地，手動擺好也一樣，場地擺好後按鈕變「完成部署」按了就開始，並且可以手動切回去。`DEPDONE396` 記每一步上次是否還有東西沒擺，只有「有→沒有」那一下才跳（延遲 0.38 秒讓人看到最後一個放下去；選方向、裝牆等待確認時先不跳）。擺不下的道具在按「幫我擺好」後也會照跳。跳頁後 0.5 秒內的點擊不算，避免連點把下一頁也自動擺掉。
- v395（2026-12-24）：使用者要「幫我擺好」跟「下一步」合併成一格，全部擺好後變「完成部署」再進下一步；幹員道具直接放道具圖片，有圖片放圖片，沒有就放 3D 圖。還有東西沒擺時 `#go` 是「幫我擺好」，擺完（自動或手動都算）變「完成部署」，最後一步是「開始行動」。`DEPFILL395.stuck` 記住擺不下的狀態，按鈕改成「下一步」避免卡住；剛自動擺完 0.5 秒內再點不會跳走。第三步還有次數時，旁邊保留小顆「開始行動」，因為不加固也能開始。圖片在 `img/ui/gadget-v395/`：Mute、Bandit、Jäger、Frost、Maestro、Ela、Mira、Castle 用使用者給過的參考圖（去背），Valkyrie 用 `GIMG.valk`，Alibi 用立牌圖，Kapkan、Goyo、Lesion、Kaid、Wamai、Melusi 是遊戲內 3D 模型的渲染圖。
- v394（2026-12-24）：使用者說部署「文字跟按鈕都擠在一起很難操作」，要把幹員、道具、場地分類放到畫面上方，刪掉不必要的文字。三步驟改成 `#depTop394`（掛在 header.top，手機在標題列下方整排，電腦在地圖上方置中），取代「部署階段」字樣；`depHint388` 的說明句、分類標題、按鈕小字、「上一步」全部拿掉（回上一步直接點上方分類）；返回、幫我擺好、下一步併成一排；道具改圖示＋數量的四欄大按鈕，名稱只在選中時顯示在 `.cap394`。連線的倒數與隊友狀態保留。
- v393（2026-12-24）：使用者說「後兩類也要做」。第 2 類（看不出是誰觸發的）：`stepHooks` 裡 Ela 地雷（紫色震波）、Maestro 邪眼（紅色光束）、Zero Argus（青色光束）、Aruni 雷射門（門口粉紅閃光，`gate393` 找出穿過的門）在套用效果前先播 `fx392`，被打到的人頭上標「幹員圖示＋名字＋道具」約 2 秒。對手還沒發現的邪眼、Argus 只畫命中點，不畫光束，避免洩漏位置。第 3 類（被動沒提示）：`hint393` 發 `fxEv` 的 `hint393`，Warden 擋下震暈、Vigil／Nøkk 沒被標記、射擊 Vigil 少骰、Tachanka 近距射擊、開始行動時 Rook 的防彈板；人物看不見就不畫。點選自己的幹員時 `status387` 也會常駐顯示被動。
- v392（2026-12-24）：使用者問有沒有技能發動後看不出改變，逐一檢查後先補第 1 類：Thatcher（丟罐、藍色脈衝、道具冒電）、IQ（綠色掃描面掃過牆後房間）、Kali（長矛飛射）、Ying（丟出後整房閃白，沿用 flash382）、Zofia（震盪環）、Clash（電弧）、Doc（治療針、綠十字與音效）、Ash／Ace／Zero／Smoke（飛行過程）。被 Jäger／Wamai 攔截時沿用攔截動畫。淺色木地板上加法混色會爆白，所以多數改用一般混色加深色。未做：Ela、Maestro、Zero、Aruni 觸發來源提示，以及 Vigil、Nøkk、Warden、Rook、Tachanka 被動提示，等使用者決定。測試 `tests/skill-fx-v392.cjs`。
- v391（2026-12-24）：使用者說不要「復原／再按會換別的擺法」，要一格「返回」，確認（開始行動）之前任何動作都能返回。「返回」放在「幫我擺好」左邊，每按一次退一個動作：放人、換位置、道具、方向、加固、打牆、拆路障、移攝影機、自動擺好都算；選方向或選牆途中按就取消。會跨步驟跳回那個動作所在的步驟。合作模式也有，只退自己的動作（存差異、不存整盤）。
- v390（2026-12-24）：v389 上線後測試發現俱樂部會所會剩一台黑眼沒放（`depScore389` 把沒有新增可視格的位置濾掉）。改成給很小的底分，能放就放完。
- v389（2026-12-24）：使用者要「幫我擺好」每一步都有、已經放的不要改變、幹員專屬道具都用幹員圖示。v388 第一步的按鈕會呼叫 `autoDeploy257` 把全部人重新擺過；改成 `depFill388(s)`：使用者另外給了一份部署邏輯（R6-AutoDeploy.zip：規格＋候選 JSON，只管防守方炸彈模式）。核對結果：四張圖的格子與 28 組炸彈房和現版完全一致，所以候選直接從現場棋盤算，不另存那份表，之後改地圖也不用重建。做法：從每個進攻出生點到目標跑最短路（門窗 4、軟牆 9，重複三輪換路），得到每格熱度與入口權重；第 1 步讓幹員看住入口、兩房平均、不站門口；第 2 步先門窗框（Kapkan、Castle），再鐵絲網、Bandit，其餘依可選格數由少到多，攝影機以新增可視格計分並避開自己的干擾器，盾牌與裝甲板不能切斷兩個炸彈房之間的路；第 3 步加固外圍軟牆，兩房共用牆留著。合法格與手動相同（`GT`／`gTargets`），放不下就留著並說原因。結果固定，不靠亂數；剛擺完可整批復原，復原後再按換一種擺法。人質模式共用同一套（目標換成人質）。沒東西可補時按鈕停用。`autoDeploy257` 保留給教學與測試。合作模式仍不顯示。測試在 `tests/deploy-steps-v388.cjs`。
- v388（2026-12-24）：使用者說防守方部署很雜、新手不友善，從三個示意選 A「分三步驟」，並問地圖上怎麼顯示。`DST388` 記步驟（`G.units`／線上 `G.gid` 換局重設），`step388()` 依 `G.mode` 校正：rearr→3、道具與選方向→2；`depSync388` 在 `render()` 開頭把第 3 步的 move 補回 rearr（次數用完仍可復原）。第 2 步沒選道具時 `curTargets` 回空，避免誤移幹員。`depRooms388` 從目標走 5 步內的室內格（無門的房間會連到走廊，不能直接用 `roomOf`）。亮格用 InstancedMesh（`depInst388`，快取在 `gm`）。順便修：從一名幹員的道具直接切到另一名會被 `setMode` 切回移動。4v4 同時部署（`renderDeploy374`）也套用。測試 `tests/deploy-steps-v388.cjs`。
- v387：技能狀態看不出來的補上：`status387(u)` 列出持續中的狀態（Montagne 磐石盾 `u.rnd===G.round`、Glaz `u.flip`、蠱毒 `guPoison` 雙方都看得到；Caveira `cavActive` 剩幾步、精準射擊 `u.aim` 只有己方看得到），`statusFx387` 在 3D 迴圈（stunFx 旁）畫頭上標籤 sprite＋腳下同色光圈。點區域道具時 `area387(g)` 包 `inspCells369`：干擾器／Ela 震盪地雷半徑 2、ADS 半徑 3、Mag-NET／Kóna／Banshee／邪眼／Argus 用 `inRoomOf` 算房間。測試 `tests/skill-status-v387.cjs`。
- v385（2026-12-23）：使用者確認規則：「除了火焰不會破壞牆上，其他都會破壞包括牆上；有盾牌擋著就不會破壞，看爆炸從什麼方向來，盾牌會擋住後方的物品」。以前 C4、闊刀地雷、集束炸彈只炸人、無人機與氣震錘。現在這三個加上 Ash 破牆彈、Thermite 放熱炸藥（本來就會波及相鄰幹員）與榴彈都呼叫 `blastGadgets385`。先算好整份清單再破壞，所以盾牌自己同一次被炸掉仍算擋住。盾牌面板位置＝格心＋正面方向 .3（同 3D 模型），牆上道具位置＝格心＋牆方向 .45；兩面都能擋，只看爆炸來向。破片強度 1，炸不壞 Evil Eye、Banshee、盾牌。衝擊手榴彈是單格直擊，以投擲者方向判斷同格盾牌。人受的傷害規則沒動。Mira 黑鏡不算道具。
- v384（2026-12-23）：使用者問 Nomad 震飛角度時發現 bug：`airjabCheck` 改了座標，但走路迴圈照原路線呼叫 `step`，下一步把人拉回原路。`airjabCheck` 設 `u.jab384`，`step` 看到就回傳 false；玩家與電腦的多格移動都改走 `walk384(u,p,each)`，先算好每格花費，被震飛時扣掉還沒走的步數（使用者：「剩下的移動點數可以繼續使用，但是原本已經準備移動的步數會消失」）。震飛方向＝觸發時幹員相對裝置的那一格（8 方向），與走路方向無關。隱形：`gadgetVisibleTo` 對 `airjab` 只認我方，IQ、視線、`found` 都不會揭露，`impactTargets` 也不再列出它。模型用 `gm('jab384:'+uuid)` 複製成 .42 透明材質。發射：`UG.nomad` 先 `await fxEv({k:'jab384'})` 再放裝置，敵方直接略過，所以不會洩漏位置；裝置不再走 `autoMount246` 貼牆。範圍傷害照樣炸得壞：C4、闊刀地雷、火焰走 `droneHit`（連同無人機一起處理），破片與榴彈本來就會。
- v383（2026-12-23）：使用者提供 R6-Defense 包，要求重做防守方共用裝備展示。場景座標固定在 1120×1000 的 `.pvArm383`，`bg.webp` 往四邊多畫一圈，所以任何形狀的 `.pvTray` 都填滿；位置百分比在 `desk311.css` 的「v383 defender armory」段。道具裁自使用者草圖，盾牌與鐵絲網捲是 Blender 算圖。動畫 `pvProp383(item,n,prev,mute)`：只有 0→正數進場、正數→0 退場，正數間只換 ×N；每次先取消動畫，結束時再讀 `data-n`，連按不會殘影；減少動態時直接顯示。箱內道具壓到底時由 `.pvLip383`（凹槽前緣）蓋住下緣。盾牌以整片放下，落地後中節、上節依序升起；盾牌斜放，近端位移比遠端大，所以收合位置用 translateY＋skewY＋scaleX，換盾牌圖要一起重算。音效：塞入用進攻方同一個 `gear-foam`，盾牌 `arm-shield-in383`／`arm-shield-out383`；`SFX.play` 成功時改回傳音源節點（仍是 truthy）以便中斷。使用者不要兩節卡榫的「登登」聲。手機防守方清單列高縮成 33vh，讓場景更大。
- v382：閃光彈與 Blitz 閃光盾發動時，作用範圍內每一格瞬間爆出白光（`flashFX382`，`fxEv` 事件 `flash382` 帶 `cells`，地板 InstancedMesh＋半透明光柱＋中心光球＋`fxLight`，約 0.95 秒），畫面 `.flash382` 白閃，自己幹員在範圍內時 `.hit` 更亮更久。閃光彈範圍 `blastArea` 去掉牆；Blitz 範圍 `flashCells382(u)`＝視野扇形內有視線的格（同 `UG.blitz` 的 `inSight` 判定）。測試 `tests/flash-burst-v382.cjs`。
- v381（2026-12-23）：使用者要求「Dokkaebi 的視角，只有操作她時才看得到，敵對屍體 icon 會有光線繞著 icon 圓周外框，提醒可以來駭入」。`<script id="hack378">` 尾端新增：`hackCue381(u)` = 本機玩家選中（`G.sel`）的己方存活 Dokkaebi、`G.hackedCams[side]` 未用、`u` 是棋盤上的敵方屍體、play 階段。`hackRing381` 把一個 Group（兩片加法混色的平面，共用 canvas 貼圖：淡紫整圈＋白紫彗星光點）掛在屍體圖示 `f.grave315` 底下（屍體淡出後 `hid315` 只留 grave，所以要掛在 grave 而非 grp），每幀轉動；grave 透明度 <0.2 時不顯示。包 `fade315`（每幀每個 figure 都會呼叫）。只在本機畫，不同步，所以對手看不到；沒看過倒下的屍體（`seenDead`）grp 不可見，光環也跟著不可見。坑：headless Chromium 幾乎不跑 rAF，測試要手動 `tick3D()`。回歸 `tests/dokkaebi-cue-v381.cjs`。
- v380（2026-12-23）：使用者要「角色移動不要平移，每一格都用跳的，連續步伐有微幅左右搖晃」。幹員移動不再平移，每格用跳的（`hop380(f,dash)`，在 3D 迴圈取代原本 `grp.position.lerp`）：新格子排進 `f.hq380` 佇列，每格一個弧線跳（高 .2），連續步伐左右交替側移 .07＋身體側傾（`f.sway380` 疊在 `body.rotation.z`，vault 的基準改存 `f.rz380`）；佇列長時跳得較快；盾牌衝刺、死亡、距離 ≥4.5 的瞬移照舊。測試 `tests/hop-move-v380.cjs`。
- v379（2026-12-21）：使用者要求「所有技能可以發動的時候要時不時有閃光劃過按鈕」。新增 `<style id="sheen379">`：可用的技能按鈕（手機幹員卡 `.ocGB`、浮動技能鍵 `.skill245`（Capitão 箭、拔蠱毒、Dokkaebi 駭入）、`#twBtn`、電腦 `#dsSkill247` 與 `#dsSpecial247` 裡對應的代理鍵）用 `::after` 斜向亮帶，`background-position` 動畫 3.6 秒一輪（前 28% 劃過，其餘靜止）。不用 overflow:hidden（避免裁掉角標），`.ocGB` 補 `position:relative`。disabled／`aria-disabled="true"`／`.on`（模式已開）／`.arm`（等確認）不閃；`prefers-reduced-motion` 關閉。回歸 `tests/skill-sheen-v379.cjs`。
- v378（2026-12-21）：使用者給 Dokkaebi「까불지 마」GIF（1242×2208、10 格、無透明），要求駭入攝影機後所有玩家畫面跳出 2 秒、雜訊進出場，電腦版全螢幕、圖在中間、背景雜訊。把 GIF 每格的頭像／字／球棒去背（亮色連通區＋17px 黑描邊）做成透明動態 webp `img/ui/dokkaebi-hack-v378.webp`（520 寬、100ms/格）。`<script id="hack378">`：`skillHack` 重寫成在 `afterAct` 前呼叫 `fxEv({k:'hack378'})`，對手經 `fxSync`→`fxPlay` 也會播（超過 15 秒的舊事件不播）。`hackFX378` 建 `#hackOv378`（z-index 2147483000、擋點擊）：1/3 解析度 canvas 每 55ms 重畫雜訊方塊（格子 = 短邊/11，紅／藍邊條），進場 0.45 秒全雜訊→方塊，圖用 RGB 錯位、抖動、裁切閃入；停 2 秒；退場 0.5 秒全雜訊＋圖閃掉＋縱向收成一條線。圖沒載好時延長雜訊。坑：overlay id 不能用 `hack378`（跟 script id 撞名）。測試 `tests/dokkaebi-hack-v378.cjs`。
- v377（2026-12-21）：v376 刪錯椅子：鋼琴旁的 `chair` 不在 `OBSTK`，不擋路，放回。真正擋門的是前廳 `['sofa',9.15,17.2,0.5,1.7]`（佔 x9 的 y17、y18，正好堵住 x8,y18 的 `bar` 路障門），改成 `['sofa',9.15,17.05,0.5,0.9]` 只佔 y17。
- v376（2026-12-21）：使用者截圖說領事館鋼琴室的椅子擋住門、黃色樓梯的樓梯要刪，且所有地圖的這種樓梯都刪。刪掉 `MAPS.consulate.props` 的 `['chair',6.1,15.9,…]`（chair 不在 `OBSTK`，原本只是視覺擋門），以及三張地圖所有 `['stairs',…]`（`stairs` 在 `OBSTK`，原本會標 `c.obst`，刪掉後那些格子可走）。`stairs` 的 3D／2D 繪製碼留著不動，沒有地圖用到。螺旋樓梯 `cstairs`（領事館 spiral）不是同一種，保留。
- v375（2026-12-21）：使用者要 4v4 同時部署、選角看得到隊友的框框、全員鎖定就開始／沒鎖定有倒數、電腦版角色少很多。(1) 部署：舊版 `depBy` h→g 輪流仍保留給舊客戶端；雙方都有 `sd:1` 時 `cpLaunch` 設 `G.simDep/depEnd/depHost/dlock/gid`。整包狀態同步會互蓋，所以部署期間 `netDirty` 改送差異 `depSend374`（自己 own 的單位、與開局 JSON 不同的格子〔排除隊友改過的 `NET.dmG`〕、`_b` 標記的開局道具被改過的〔排除 `NET.dmB`〕、自己新增的道具〔無 `_b`、無 `_dm`〕、數量計數差〔`B.num`，含 rearr 預設 5〕、自己的 `cinv`），收到後覆蓋隊友部分；內容沒變不重送（避免互相觸發），每 3 秒強制重送一次。隊長兩人鎖定或倒數過 6 秒後 `depAuto374`（含重疊格修正）→ `startPlay`→`netPush` 全盤。(2) 選角 `ptSave` 帶 `cur`，`pkCtx330.mc`。另外 netSer 不再帶 `G._obj`（Set 序列化後變 {}，對方 objRoom .has 會炸，偶發），objRoom 也檢查型別。(3) 電腦版少角色：4v4／線上 pool 原本 `mfPool(side,true)` 只列已擁有的，跟單人簡報（全列、未解鎖灰）不一致；改 `mfPool(side,false)`＋`btn` 擋未解鎖。測試 tests/coop-deploy-v375.cjs（兩瀏覽器＋本機 aedes）。
- v374（2026-12-21）：使用者說「電腦行動不要把時間耗光，就正常行動」。對戰電腦（非 net／bot）的每輪碼錶 `G.clock[s]` 兩個啟動階段共用，電腦自己的階段也照扣，加上射擊特寫、鏡頭動畫，電腦常把整輪時間用光，`startPhase` 看到 `G.clock[s]<=0` 就直接跳過它的第二個階段。修法：碼錶 setInterval 在 `G.ai&&s!==G.player&&!G.coop` 時不扣（coop 走網路共用時間不動）。配對機器人 G.bot 每階段重置 90 秒，本來就不會被跳過。測試 `tests/ai-clock-v374.cjs`。
- v373（2026-12-21）：名片玩家名字是斜體，最右邊的字被 overflow:hidden 切掉一角；名字右側補 .28em padding（負 margin 抵銷，版面不變）。
- v372：好友代碼查不到：emqx 公共伺服器不再保存 retained 訊息，`BROKERS` 改 HiveMQ 優先（舊版開著的分頁仍連 emqx，重新整理後才會互通）。申請好友輸入框 15px→16px，避免 iOS 聚焦放大後被 v349 的防縮放卡住。
- v371：使用者回報 v370 後手機與電腦名字仍不同。原因一：名字顯示 `ign()=ME.nick||ME.guest`，沒取名的玩家看到的是每台裝置隨機產生的「訪客NNNN」，v370 沒同步 guest。原因二：v370 舊存檔（無 nts）只在首次綁定或雲端 ECO.ts 較新才採用雲端名字，但已綁定裝置開機時常先存每日狀態，本機 ECO.ts 永遠較新，所以兩台互不採用。修法：`gaPack().prof.guest`、`profMerge370` 一律採用雲端 guest（第一台推上去的勝出），無 nts 時雲端非空 nick 直接勝出（雲端＝最後推的那台）。測試 `tests/name-sync-v370.cjs` 加 case 6、7。
- v370：使用者說換設備玩家名字應該統一。原因：v106 起 `prof:{nick,avatar,usePhoto}` 寫進 Firestore `users/<uid>`，但載入時沒有任何地方讀 `d.prof`，各裝置名字只存在 localStorage `r6bg.profile`。修法：`ME.nts` 記最後一次本機改名／換頭像時間（在 `saveMe` 比對 localStorage 舊值，所以 `profMerge370` 拉下雲端名字時先寫回 localStorage，避免被當成本機修改重新蓋章）；`gaMerge` 開頭呼叫 `profMerge370`。坑：舊版客戶端推上來的 prof 沒有 nts，視為 0。回歸 `tests/name-sync-v370.cjs`。
- v368：使用者要求作戰檔案技能說明刪掉「次數：」行（標籤已顯示）。
- v369：Drive 包 R6-Board-UI（棋盤移動與裝置）。`installReachFlow(R3,THREE)` 依包內 reach-flow.js：reachIM 換獨立 PlaneGeometry（原 PLANE 與 fogIM 共用不釋放）＋ShaderMaterial（舊綠色材質 dispose），renderOrder 12、保留深度測試；`R3.tickFlow(performance.now(),RM369())` 在 tick3D 繪製前呼叫，低動態固定 phase .25。方向選擇：`dirMode369` 統一 shdir/cdir/pdir/mirPend，`dirRails369` 畫 canvas 貼圖光條（白條、選中青綠＋漸淡光束＋小折角），這些模式不再畫 tgtIM 方塊與黃箭頭 owArrows，方向格加入 R3.hl 讓整格可點。onCell 的 shdir/cdir/pdir 點方向只改 g.dir/dx,dy/fd，確認鈕 `dirConfirm369` 做原本的 log／afterAct／playerAfterAct。盾牌取消 `dirCancel369` 移除 gadget 並 G.shield++、cinv 退回。查看：包 onCell（只在 play＋move 模式、非 R3.hl 目標、格上無單位時），`inspOK369` 用 gadgetVisibleTo；key 含 sel/mode/phase/round/phaseIdx，任一改變就收起。坑：測試中前一局 AI 回合結束會把新局 G.mode 設回 move，所以測試每段開新頁。未做：佈置時『先預覽再確認』（目前仍點格即放）、雙端同步／重連實機、Kapkan 觸發入口另外標示。
- v367：使用者回饋作戰檔案：Twitch 頭太大（HEAD340 twitch 尺寸 100 太緊，圖鑑用 IX_HEAD [180,74,128]）、拿掉在線人數、所有幹員技能旁都要有次數標籤（原本 /次數/ 判斷讓幾乎全部被略過）。
- v366：Archive2 上線後修正：頂列玩家卡／按鈕蓋住 #intelX 標題（用 `#title[data-s=lib]` 隱藏），skGet 的 d 含 `<br>` 被 esc 成字面。
- v365：套用更新包 Archive2（作戰檔案）：libHTML 取代到 `// v248: cinematic desktop lobby` 之前，`[data-libf]` 綁定段換成 intelBind。
- v364：套用更新包 Glow（apply.py 先跑 base.py＝Slide，再 patch）。取消骰面平均值、裝甲下方「2 點」；裝甲半格 `CP.half`；待確認的格子發光（glow.css）。
- v363：隊友已選（`.mt`）不再全灰階（使用者要求），維持原本 v330 的 opacity .35。
- v362：不能選的幹員圖示全灰階（pve257.css 末尾 `:is(.locked,.off,.mt) i.ic315`）。舊規則 `pve257.css` `.icon315.locked i.ic315` 被 `desk311.css` 的 `& .pvOpGrid .pvFace i{filter:drop-shadow…}`（含 id，權重較高）蓋掉，所以加 !important。
- v361：選地圖卡頓 → 地圖預覽改為預先渲染的 webp（`PV_SHOT361`／`pvShot361`／`pvPre361`，`img/ui/map-v361/`，手機 390×844 與電腦 1400×900@1.5 用 `pvDrawMap257` 拍下後裁成面板比例）。圖用 `<img class="pvMap3 shot361 ready">` 疊在照片上，object-fit:cover。點地圖從數百毫秒降到 ~5ms，`renderer.render` 呼叫 0 次（tests/setup314.cjs 改斷言 [0,0,0,0]）。拿掉 `#wzRules`（tests/pve-v257.cjs）與 `.pvFind` 搜尋框（tests/pick311.cjs）。坑：改 3D 地圖或吧台背景後要重拍圖，否則預覽與實際不同；牆高設定 `R3.wall` 不反映在預覽圖。tests/pve-v257.cjs 的 `portraitClear` 斷言在 v360 就已失敗，與本版無關。
- v360（2026-12-21）：底部按鈕列下方空白縮小。
- v359（2026-12-21）：名片大圖跟著頭像種類換，自訂頭像顯示帳號照片。
- v358（2026-12-21）：大廳左上拿掉稱號；對戰 VS 畫面顯示稱號。
- v357（2026-12-21）：頭像橫滑、固定順序、收藏可換；大廳底部按鈕高度一致。
- v356（2026-12-21）：名片最多三個稱號。
- v355（2026-12-21）：手機幹員卡 HUD3（技能剩餘次數）。
- v354（2026-12-21）：釘住 body，首頁不再整頁拖動。
- v353（2026-12-21）：底座圖示用原色、不切圖案。
- v352（2026-12-21）：結算拿掉「黃金前不扣」那排。
- v351（2026-12-21）：底座圖示完整顯示、外圍同色補滿。
- v350（2026-12-21）：底座圖示填滿底色，去掉黑角。
- v349（2026-12-20）：擋掉手機兩指縮放整頁。
- v348（2026-12-20）：自訂幹員立繪與頭像高清版。
- v347（2026-12-20）：追蹤技能鏡頭：敵人特寫 → 全圖 → 施放幹員特寫。
- v346（2026-12-20）：訓練開場鏡頭（旋轉拉遠→拉近側面）、拿掉頭上圖示、目標文字不壓 UI、銀行樹籬、手榴彈只丟一次、投擲可轉角、領點說明、訓練資訊排版、確認頁拿掉修改。
- v345：v344 上線後回歸測試 `tests/shop-d9-v339.cjs` 失敗：詳情立繪（`.shDArt>img.hd340`）變大、往下延伸到資訊區，攔截「骰子說明」點擊。立繪不需要互動，加 `pointer-events:none`。
- v344：使用者說商店幹員仍有大有小。v340 的頭寬是粗估，帽子／耳罩讓寬度差很多。改為逐張量頭頂（含頭盔帽子）與下巴，`HEAD340=[cx, (頭頂+下巴)/2, 下巴-頭頂]`，`--tw` 改成「頭高佔卡寬」：手機 .50、電腦 .52，頭中心 `--ty` 30%／27%。驗證方法：Python 以相同公式把 58 張排成一張圖、畫頭頂與下巴基準線逐張檢查，修正 twitch、amaru、iana、mozzie。
- v343：成就頁（`#achp`）每張徽章下的進度 `.bdP` 被解鎖幹員彈窗的全域 `.bdP{font:800 22px var(--mono)}` 蓋過（同名 class，後寫的贏），數字變 22px 擠到隔壁。限定為 `.bdBox .bdP`，成就回到 11px。
- v342：使用者的 R6-A1-A4 包：兩個陣營徽記換成 SVG 嵌入 `UIA`，`uiImg` 依 key 切 MIME；清查後各頁（大廳、選陣營、商店、選角、名片等）都走 `emblem()`，沒有另外的獨立陣營圖。另外使用者問「怎麼還是跳出這一頁」：v336/v337 只換了讀取畫面，登入頁（`#login`，`loginShow`）還是舊暗底圖＋6 Logo。新增 `<style id="login342">`，比照 `#boot` 版面：`.lgBg` 用 boot-tall/boot-wide（蓋過 inline 的 LOBBY.bg）、隱藏 `.lgLg`、按鈕放底部、`.lgLang` 移到最下方中間；寬螢幕兩顆按鈕並排。已登入時仍需點「歡迎…點一下進入」（同時解鎖音效）。
- v341：套用使用者的 A2-D9 包。A2：`openSettings` 開頭 `a2Tab=0`，渲染後 `a2Profile(el)` 把原本兩欄拆成「玩家名片／遊戲設定／帳號」三頁（`a2Tab` 記住頁籤），名片下方三項統計、名片管理（好友視角 sheet）、頭像只顯示 5 個＋「查看全部」分類 sheet、稱號改按鈕開 sheet（點選轉呼叫原本按鈕，解鎖規則不變）。好友卡三處 `cardHTML289` 改 `a2Public`。D9 手機：`d9-mobile-fix` 只有 CSS；其中 `.shArt{height:117%}` 被 v340 的 `img.hd340` !important 蓋過，頭像對齊維持 v340。另外：手機（≤600px）玩家資料 `height:100dvh`，避免短頁籤露出大廳。新標籤補 I18X。已知：電腦版在 sheet 裡按 Esc 會連整個玩家資料一起關。
- v340：使用者反映商店頭像位置不一、電腦版右下被切。原因：`.shArt` 用 object-fit:cover 依圖片高度縮放，原圖高 271–608 不等，所以頭大小、位置都不同。改為 `HEAD340[art]=[cx,ey,頭寬]`（58 張人工在 360 寬座標標記），`hd340(img,b)` 設 `--k`(360/頭寬)、`--cx`、`--ey`，CSS 以寬度百分比（margin 百分比以容器寬為準）把眼睛放到 `--ty`、臉放到 `--tx`、頭寬為卡寬 `--tw`。包在 `shopLayout`／`renderShopDet` 後面。電腦版詳情：`.shDBox` 改 flex 欄、立繪區可縮（min 215px/28vh），立繪以 `--mb`（JS 量出立繪區底部）遮罩淡出；`.shCta` sticky bottom 不再被切。手機詳情 `clip-path:inset(0 0 -600px 0)` 避免立繪超出抽屜頂。回歸：`tests/shop-d9-v339.cjs` 加眼線對齊檢查。
- v339：商店 D9 改版，照使用者提供的 `D9-release/apply.py` 套用（精確字串取代，已套用時會中止）。`shopLayout` 手機寬 <500 固定 3 欄；`renderShopDet` 在技能說明後加耐力／奔跑、`d9Range(c)`（`c.w` 近中遠三組骰，`DIE` 平均值寫在六角骰內，右下最低／最高命中，平均最高者金框「最佳射程」）、上一位／下一位（依 `shopList()` 循環）；`d9Guide()` 用 `<dialog>` 列出黃橙紅骰面。Sledge／Hibana 的次數與說明在 apply.py 內寫死。購買鍵先 `confirm(tt(...))`。新增文字補 `I18X`，帶數字的句子用 `I18R`（`I18T` 在 `I18TC` 編譯後再 push 不會生效）。電腦版 1440×900 購買鍵仍需在詳情內捲動才看得到（改版前就是如此，改版後反而少捲 87px）。回歸：`tests/shop-d9-v339.cjs`。
- v338：每日上線獎勵。`dl338Ready()` 每秒檢查：當天未領（`ECO.dlDay!==dayKey()`）、在大廳（`SCREEN==="title"`、`body[data-scr=title]`）、`copMenusReady()`（無讀取／登入／雲端讀取中）、無教學（`TU`）、無其他對話框；已綁 Google（`r6bg.glink`）時等 `GA.ok` 讀完雲端存檔才跳，最多等 20 秒，避免在別台已領又跳一次。`dl338Show()` 建立 `#dl338` 卡片，按「領取」`ecoAdd(500)`、`ecoSave()`。`navigator.webdriver` 時不跳（除非 `window.R6_DL338`），讓既有 Playwright 測試照常點大廳。回歸：`tests/daily-login-v338.cjs`。
- v337：讀取畫面拿掉「6 + THE BOARDGAME 虹彩六號戰術桌遊」那塊（`#boot .lgLg{display:none}`），只留上方 RAINBOW SIX SIEGE 英文 Logo；進度條與趣味句維持在底部。登入頁沒動。
- v336：讀取畫面（`#boot`）換成使用者給的新主視覺：手機直式用 `img/ui/boot-v336/boot-tall.webp`、電腦用 `boot-wide.webp`（`max-aspect-ratio:1/1` 切換），不再壓暗，Logo 在上、進度條在下。`portrait.js` 橫放時 iframe 保持直放時的尺寸（存在 localStorage `r6.portraitSize336`），只旋轉＋縮放，遊戲內不重排、3D 畫布不重設大小，轉向不再閃。iOS Safari 系統本身的轉向動畫網頁擋不掉。
- v335：v334 正式站驗收時以真實帳號發現：配戴稱號在手機會蓋到段位徽章（測試帳號沒有稱號所以漏掉）。稱號改獨立一行；衝鋒兵槍被切到，角色右移量改為扣掉後台 x。測試已加入稱號。

- v334：使用者定稿「手機 A＋電腦 A 黑金戰術大廳」。依附件原型移植構圖、配色、比例與字體；資料、ID、事件、後台調過的角色位置（data/lobby.json）沿用。段位與進度條移到頂部列；電腦版新增小隊框與邀請。樣式以 html.laOn 限定，離開大廳即還原。底部榜單固定三格，不足顯示「從缺」。回歸：tests/lobby-a-v334.cjs（8 種尺寸、長名、滿隊、英文、16 種武器）。

- v333：依使用者附件（Claude R6 A）原封套用 `boardHTML()` 與 `champAstyle`，另加 `champAwallet` 讓電腦版面板上緣從 78px 移到 104px，避開右上錢包框。`lbRows`／`lbMyRank`／`lbLoad`／`lbPush`／`lbArt` 沒動；舊的 `.boardPage` 樣式與 `lbEntry`／`lbBust250` 保留（大廳與其他頁可能用到）。回歸：tests/champ-board-v333.cjs（附件指定 390×844、320×568、1440×960，加 1000×620、1920×1080）。

- v332：使用者指定公告只顯示 15 天內。`newsRecent()` 以玩家當地日期過濾，`openNews` 改用它；15 天內沒有更新時顯示一行說明且不亮紅點。回歸：tests/news-v332.cjs。

- v331：使用者要頂列以裝備／確認頁那套為準。desk311.css 原本讓 step 0/1/3/5 的 .pvHeader display:contents、步驟列擠在同一行；拿掉後沿用 pve257.css 的標題列與箭頭，`--pv-strip` 讓步驟列高度位置與其他步完全相同，主區與底列自己鋪深藍底。v321 的 #wzOnline 補丁隨之移除。手機本來就一致，沒改。回歸：tests/topbar-v331.cjs（四種尺寸、15 個畫面比對位置與字級）。

- v330：使用者要 4v4、線上對戰都用對戰電腦的乾淨介面。`pick330.js` 只負責畫，狀態沿用 MF（線上）與 PT（4v4）。pve257.js 抽出 `iconFace`、`pvGearBody257`、`pvGearBind257`，`pvDossier257` 多第三參數 btn。兩份 CSS 的 `#wiz` 全改 `:is(#wiz,#pk330)`；#pk330 建立時移除 #wiz 避免 id 重複（renderWiz 會重建）。
  - 線上：`mfSlot` 在新版寬度改走 `pkReveal330`（5 秒），`mfPick` 計時不變。新增「離開」：寫 picks 文件 `{quit:1}`，對方收到就 `netAbort`。房主是防守方時以前要等部署有動作才推送，進攻方訪客會在倒數後 30 秒誤判斷線；`netStartGame` 現在立刻 `netPush()`。`mfStart` 的 inv 改複製，避免改到 INV_DEF。
  - 4v4：隊長按「對戰電腦」直接 `cpHostGo`，陣營／任務／`ONLINE_MAPS` 隨機；`PT.t0` = 揭曉結束時間，`PT.since` = 按下時間（過濾舊對局文件用）；隊員用 d.ts-d.t0 換算成自己的時鐘。裝備預設 `cpDefGear`。隊員中途離開＝退出小隊，隊長回大廳。
  - 4v4 自訂幹員：使用者規則＝幹員各自擁有，但同一個（男或女）全隊只能出一名，每人最多一名。重複判斷用 `cpKey`（自訂幹員看欄位、其他看 base）。`ptSave` 選角時附 `cop`（copSnap）與 `copG`（攜帶道具），`cpLaunch` 合成 `COOPCOP`，newGame 套用並放進 `G.copNet`。戰績照 `u.own`（`myCopU` 原本就支援）。隨機補滿不會自動派自訂幹員（會永久陣亡）。對方是舊版（沒有 `pk`）時不開放。
  - 回歸：tests/pick-v330.cjs（兩個瀏覽器＋本機 MQTT，aedes＋ws）。

- v329：使用者提供炸彈、人質兩張任務圖示。原檔去背時深藍底被挖出半透明洞，補回 #0a1825 後裁邊縮成 320px webp。使用者要求所有出現的地方都換：簡報任務步驟、確認頁、組隊選任務卡與摘要、規則頁（`GIMG.bomb`／`GIMG.hostage`）、線上配對過場（取代 v231 的人質照片圖示）。簡報卡背景大圖與棋盤 3D 模型不變。

- v328：使用者三點。(1) 手機簡報標題被在線人數蓋住：pvRender257 在 renderWiz 提早 return，從沒呼叫 placeOnline，徽章一直是 .fixed；改為 #wiz.pv257 開著時 placeOnline 直接移除徽章，pvRender257 也呼叫一次，離開後 render 會放回。(2) .pvFace.icon315 圖示放大（原圖四周有透明留白，所以再 scale 1.16），格子與小隊槽都不顯示名字（使用者指定只留圖片），名字放在 aria-label／title。(3) 防守方重新佈置拆掉窗戶路障後 c.t='floor'、c.unbar=true，buildFrame 有畫窗框，但 wj 只認 wasBar，鄰牆不會伸過去，兩側各空半格；wj 加上 unbar 窗戶。門維持原樣。回歸：tests/briefing-window-v328.cjs。

- v325：使用者三個要求。(1) 煙霧裡的同隊要看到半透明：update3D 的 seen 對 u.side===G.player 且在煙中改為 true，呼叫 smokeA325(f,on)；材質是共用的，所以先 clone（標 _own325，保留 _o0/_dw0/_at315），alphaTest 壓到 ≤.12 否則 .45 透明度會被紙牌 alphaTest 整張丟掉，離開煙霧還原 alphaTest 並 figAlpha(1)。2D 棋盤畫自己人 globalAlpha×.45。敵人在煙中照舊看不到。(2) 上金牌前不扣獎盃：RKGOLD=600，rkFloor(t<600)=t；trGame 在 o<600 且總和為負時加一列「黃金前不扣」+N 抵銷；段位頁說明文字更新（I18X）。(3) 手榴彈動畫同射擊：fragShow 新增 hit 回呼與 first 參數，有 hit 時用 begin308（info.nade=label、ctr）→ nade308（第一個目標畫 3D 手榴彈拋物線，之後的只爆炸；橘色球體擴散＋shake308）→ roll308(...,faces=GRENADE_DIE)（die308 用 dieFace(...,grenade=true) 畫手榴彈圖案）→ hit() 扣血 → stats308/−N 彈出 → end308。begin308 失敗（第一人稱模式、CINE 關）時退回舊 2D 畫面並仍呼叫 hit()。Fuze 集束炸彈沒傳 hit，維持舊畫面。測試 tests/smoke-gold-nade-v325.cjs。

- v327：Jackal（Eyenox）／Dokkaebi（邏輯炸彈）標記到防守方時，鏡頭不再特寫臉，改成飛到整張地圖上空俯視約 2.3 秒再飛回原視角。`markCine286` 改用 `topGoal326()`（電腦：整張棋盤塞進畫面；手機：和「俯視」按鈕同樣寬度、往上抬避開底部面板），故意留約 4.6° 傾角：正上方的目標在 lerp 飛行中會讓棋盤方位亂轉。所有已標記的敵人加進 `R3.cineShow` 畫出人形。回歸：`tests/mark-top-v327.cjs`（取代 `mark-closeup-v286.cjs`，`R6_VIEW=desktop` 測電腦版）。
- v324：使用者問為什麼這麼鋸齒。高畫質下 SSAOPass（OUTPUT.Default）把場景重畫進自己的 beautyRenderTarget（無 MSAA）再輸出，composer rt 的 samples 4 與 renderer antialias 都沒用到。加載 FXAAShader.js，在 GammaCorrection 後加 FXAA pass，size3D 依 pixelRatio 設 resolution。試過 beautyRenderTarget.samples=4：軟體 GL 下地毯紅條紋復發，放棄。

- v323：使用者說「好啊反光」。bankProp gpiano 原本 P('#0d0e10') 幾乎全黑，改 gm('gpiano323') MeshPhysicalMaterial color 0x1c1f24、roughness .32、clearcoat 1、clearcoatRoughness .06、envMapIntensity 1.6，看得出琴身亮面反光。

- v322：使用者回報地上紅線（領事館鋼琴房紅地毯）。只在高畫質（R3.comp）出現：SSAOPass 預設輸出會用自己的 beautyRenderTarget 重畫場景，three r147 這個 target 的深度是 16-bit renderbuffer，地毯頂面 .02 與地板互相 z-fighting 成條紋。setupPost 給 ssao.beautyRenderTarget 一個 UnsignedIntType DepthTexture（24-bit），resize 正常。標準畫質與測試用軟體模式不受影響。

- v321：使用者要求金幣畫面只留「（角色）射擊」，角色名依陣營色（攻 #ef7f3e、守 #4aa8e2），射擊維持 #eec884；showCoin317(face,side,op) 移除其他文字，coin317 事件帶 op。collateral317(sh,t,fire) 人質面時先跑 fire 回呼（shootUnit 用 fire308/shotFX 射向人質格並 end308；end308 加重入保護），再 fxEv hfall321 → hostageFall321 讓 hostCard315.pivot 0.45 秒向後倒（faceHost315 每幀套用），才 finish。電腦版選擇頁：desk311 的 .pvHeader 為 display:contents，登入後 #wzOnline 有內容變成 grid 項目把主內容擠到最後一列，畫面只剩頂列與底部；改為絕對定位在規則鈕左側，並在有在線標籤時加大步驟列右邊距。desk311.css?v=321。tests/hostage-coin-v317.cjs 更新。

- v320：基於主線 fcc378d 合併預覽版裝備箱及人質功能，保留主線底座與陣亡動畫。pvGear257、防守四槽 gear-v314。hostage3D、paperAsset315 使用 img/paper/v320 的 V3 白邊跪姿和八方向，避免再次疊黃邊。follow316 記錄上一格、faceHost315 旋轉切圖。escortMP317 移動減半進位。crosses317、collateral317 判定射線經過人質格（不含擦角），最終骰後 fxEv 共享一次翻幣結果，使用 coin-v317 Blender 渲染。人質面開槍方輸。測試 defender-case-v314、hostage-v315、hostage-v316、hostage-coin-v317、fallen315。檔名沿用開發代號。
- v319：正式站慢速環境 fallen315 失敗，倒下原本是每幀 lerp，低幀率時 4 秒保底先觸發淡出而沒倒平。fade315 改為依 deadT 計時：0.45 秒 ease-in 倒平後才開始淡出。

- v318：使用者說「打開」，BASEICON315 預設 true，?baseicon=0 / localStorage r6bg.baseicon=0 關閉。tests/fallen315.cjs 改驗每個棋子都有底座 icon、陣亡後隱藏。

- v317：使用者說底座 icon 沒蓋滿。token315(u,full) 以 opIcon 透明範圍裁切後長邊放到 240/256、裁成圓形，只留 6px 陣營色細邊；chip315 半徑 .355。地上陣亡 icon 不變。

- v316：使用者要求底座 icon 跟底座一樣大。chip315 半徑 .13 → .352（底座頂面 .355），置中於 y=.064，仍朝鏡頭轉正；仍由 BASEICON315 控制，預設關。

- v315：pve257.js iconFace 讓選角格與小隊槽只顯示 opIcon（.pvFace.icon315，CSS 用 !important 蓋過 desk311 角落小圖）。陣亡：dead315 記 deadT 並建 grave315（disc315 / token315：深色圓底、陣營色外環、opIcon），fade315 等身體倒平（或 4 秒保底）後 1.6 秒淡出，先複製材質避免共用紙牌材質一起變透明，alphaTest 隨淡出降低；淡完隱藏 grp 子物件只留圖示。復活會還原。figAlpha 略過 userData.keepA。BASEICON315：?baseicon=1 或 localStorage r6bg.baseicon=1 時，chip315 在底座朝鏡頭側放小圖示。tests/fallen315.cjs。

- v314：使用者回報選擇頁卡、地圖頁特別卡。tick3D 在 #wiz.pv257 顯示時不繪製（簡報不透明，背景棋盤看不到）。pvDrawMap257 以 pvMapShots314 依地圖、牆高、面板與畫布尺寸快取截圖，再次選同一張地圖直接貼圖；首次繪製延後 140ms 並只畫最後點選的地圖。pve257.js/css 改 ?v=314。tests/setup314.cjs。

- v313：沿用 v312 的紙牌置中。pve257.js、pve257.css、desk311.css 整合桌機及手機直式七步單人對戰簡報，choiceFx311、selectClock311、裝備箱、選角篩選及確認頁。保留教學與組隊原流程。renderOpsBar 與電腦小隊欄顯示已辨識敵方血量。沿用開發期 311 識別字，預設啟用，?desk=0 回舊版，?phone=0 僅停用手機簡報。回歸測試 tests/{brief,choices,phone,pick,preview}311.cjs。

- v312：paper308 腳位改取透明輪廓最底 10% 的最左與最右像素中點（不受盾牌、後腳面積影響）。fit312 = clamp(.76 ÷ 腳距世界寬, .88, 1)，縮放紙板寬高後再建正反面與紙邊，tip 與 height308 同步；mount308 不變。

- v311：paper308 對 v310 紙牌取透明輪廓最底 8% 的平均 x 為腳位，正反面、紙邊與 tip 一起平移 shift311，讓雙腳對準底座中心。以 tests/paper-v310.cjs 截圖確認。

- v310：unit3D → mount308 → paper308 依 printKey310 選用 img/paper/v310 的 58 名幹員與 16 張自訂 WebP（含 Ela、Dokkaebi、Hibana 等八張 fix_v3）。去除圖中底座，沿用棋盤陣營底座。職業關用 LVART，一般培養用 unitCopSlot，未收錄沿用 opAim/opArt。投影載入後重套透明度。tests/paper-v310.cjs。

- v309：paperHalfDepth309 控制紙板正反面、側邊與射線起點。手機 #tracker 禁止折行並讓階段箭頭彈性縮放，tests/duel-v308.cjs 驗證特寫前後的頂列與紙厚。

- v308：紙牌側向鏡頭時以名稱和細框提示目標，扣血數字跟隨投影位置。unit3D 使用 mount308，依透明輪廓建立雙面紙牌與纖維紙芯，img/paper/ 兩張原圖供 Capitão 和 Kapkan 使用，其餘以既有 opAim/opArt 立繪呈現。shootUnit 預設肩後模式走 begin308 / roll308 / pick308 / fire308 / end308，保留第一人稱、教學及特殊骰原流程。protection 可選填來源陣列，absorb308 記錄額外減傷。遠端與本機沿用原骰值與結算。回歸 tests/cover-ray.cjs、tests/duel-v308.cjs。

- v307：依使用者在 v306 截圖的紅線與兩個叉叉修正俱樂部會所外牆。原 D21:D23 直牆改為內凹 perimeter：D21/E21/F21 + F22 + D23/E23/F23 共七格連續軟牆，D22/E22 為與 C22 屋外相通的凹口（`~`，非室內地板）。保留既有 P14 開口、其他地圖 rows、家具與領事館柱子移除。原本的門窗/軟牆破壞沿用；可從屋外走入凹口，炸開 F22 後可進屋。取代 v306 僅保留直牆的測試，使用 `tests/map-recess-v307.cjs` 以實際 parseMap/reach/destroyCell 驗證。

- v306：使用者澄清要通行與可炸開，不要封實。移除 `wallJoins305/drawWallJoins305` 及 3D/微縮模式補塊處理。直接修正 clubhouse `rows`：D21:D23（x3,y20:22）由承重牆改為一面連續軟牆，沿原外牆與 D24 窗戶對齊；E21:F23（x4:5,y20:22）清為室內地板，形成可站可走的內側通道。P14（x15,y13）由軟牆改地板，Q14→P14→P15 走正交路線通過原斜角卡口，不放寬全域穿角規則。其他地圖 rows、所有家具維持 v305（領事館堵門柱子已移除）。使用原本軟牆破壞/補強/視線規則，無假牆或單純繪圖補丁。取代已不適用的 v305 離線測試為 `tests/map-passages-v306.cjs`，檢查實際 reach、破牆後通行及內外牆位置。

- v305：移除領事館 `pillar,15.25,6.2`，清出 O7 門內 P7 的 tall 阻擋；其他家具保留。`wallJoins305` 每次按現況牆格產生四格承重牆內孔補塊及斜角連接（兩半各用宿主牆材質，補強後也持續連接），套用 2D/3D，不改格子碰撞或門窗。俱樂部會所 D21:F23 的四孔填實、P14/Q15 斜角牆之間連接（Q14↔P15 不再看似可穿）。任一相連軟牆破壞或開洞時不再生成連接；補塊標 `wallJoin305`，微縮模式用霧面材質，避免舊的格心/手臂判定錯刪接面。純 Node 回歸 `tests/map-clearance-v305.cjs`。登入恢復後發佈；以 `tests/map-clearance-v305.cjs` 驗證所有其他家具與地圖格子保留、軟牆破壞後無殘留連接。

- v304：補齊 `LVL` 到 33 關（7職業×3 + 防守/進攻各6），`lvSeries/lvOrder` 處理逐關解鎖；防守篇進真正部署，def5 從已安裝拆彈器與防守階段開始。`lvStart` 支援固定真實小隊與雙陣營，換關先 `lvRestore`。職業關首次200/300/500聲望、1/1/2培養點；篇章各250/300/350/400/500/700聲望，六關全通解鎖 Castle/Sledge，已有技能補800聲望一次。`lvAward` 單次發放、`ECO.lvPts` 永久待領、`lvGive` 只扣實際可收點數；`lvSets` 記篇章獎勵，雲端合併保留已完成關卡。主角倒下即敗；安裝教學不再以全滅跳過目標，延遲通關綁定當局與實際拆彈器。訓練不計一般對戰獎勵/獎盃/熟練度。同步中英簡報、機槍兵舊說明、手機/桌機列表和進度。銀行 `sofa,4.1,5.08` 正在前廳門內通行格，移除，其他格局不動。桌機篇章 `.trnSet` 補 `width:100%`，避免 flex 子項縮成零寬。回歸 `tests/training-v304.cjs`；獎勵/難度評估 `docs/TRAINING-v304.md`。

# 開發歷史（舊版 AGENTS.md，v1–v303 每版細節）

> 精簡交接說明在根目錄 `AGENTS.md`。這份保留原文，新版本細節加在最上面。

- v303：微縮模式（`?mini=1`）的牆改成滑順霧面混凝土。`smoothWalls303` 在 `buildStatic` 後把牆塊（`R3.mats.hard/soft/reinf` 及 B/K 版）換成 `smoothMat303`（無貼圖、低頻雜訊、牆腳髒污，`onBeforeCompile` 用頂點屬性 `hs` 半尺寸＋`bv` 哪幾邊要倒角、`vON` 物件法線，在 shader 做頂邊圓角）；手臂塊用格心偏移判斷方向（承重牆手臂比厚度短，不能用尺寸判斷），厚度統一、加長 3cm，埋在別塊裡的面用隱形材質拿掉（`plainW303` 判斷鄰格會不會建回來的手臂），否則接縫會閃出深色細線（一般模式在 swiftshader 也看得到這種線）。陰影改 `PCFShadowMap` radius 7（柔邊），太陽 1.75。
- v302：微縮模型風（使用者看 Miniopolis 影片想要的質感），預設關閉，網址加 `?mini=1` 開（存 localStorage `r6mini302`，`?mini=0` 關）。`<script id="mini302">` 包 `barInit`／`barBuild`／`setupPost`／`size3D`／`setView`：`miniLook302` 藏酒吧背景改淺灰天空、RoomEnvironment、白色低角度太陽、拿掉 `.grade`；`miniPlinth302` 棋盤下兩層混凝土底座（上層沒有頂面，避免和地板在 16-bit 深度緩衝打架；底座不投影，否則整片條紋）；`TILT302` 移軸模糊 ShaderPass 插在 ACES 前（只在 `R3.hq` 畫質高時有）；`miniGlow302` 滑鼠指到軟牆／加固牆時畫黃色 HDR 邊框（12 根細條，靠 bloom 發光）。不開時畫面完全不變。
- v301：成就名稱全部改成能當稱號的名字（`ACH[].n`、`data/achievements.csv` 的「成就名稱」欄、`I18X` 英日翻譯同步；**改名要三處一起改**，因為 `achApply` 會用 CSV 蓋掉 `ACH`）。解鎖的成就就是名片稱號：`ECO.title='ach:<id>'`，`achTtl`／`ttlK289` 取名稱與稀有度，`achTier(a)`：`ACHLEG` 名單＝`l` 傳說（金紅、名片上流動光），刁鑽 `x:1`＝`x` 紫，長期目標＝`g` 藍，其餘＝`c` 銅。`atCls(k)` 加 `.at .at-<k>`（CSS 變數 `--ac/--ac2`），用在名片 `.pcTtl`、錢包 `.ptag em`、設定稱號列（兩列 grid，成就稱號依稀有度排在最前）與成就頁詳情。`myCard289().tk` 帶稀有度給好友／對手名片。解鎖提示改成「獲得 X 稱號，可到名片換上」。回歸：`tests/ach-titles-v301.cjs`。
- v300：段位從錢包拆出來。`rkTile(cls,id)`（徽章＋經驗條，沒有文字，可領獎勵時紅點）：手機 `.lobSide` 第一格 `#t-rk`（`.lobEv.rkT`，跟活動同尺寸，活動往下），`renderPlayer` 會同步更新它；電腦 `#tplayer` 第二欄 `#t-rkd`（`.prkTile`，只在 `#title[data-s=title]` ≥761px 顯示）。點擊用 document 委派開 `rkOpen`。錢包 `.pinfo` 回到名字＋聲望。
- v299：獎盃段位。`RKS`（20 段：key、名稱、門檻，徽章 `img/rank/<key>.webp` 由使用者提供的段位圖切出）、`rkOf`／`rkIdx`／`rkFloor`（保底＝目前顏色第一段，`trGame` 輸了不會低於它）、`RKRW` 每段一次性獎勵（聲望；白銀 IV、黃金 IV、白金 III、冠軍另送稱號 `rk:<顏色>`），`ECO.trClaim` 記已領的節點，`ECO.trMax` 到過就能領。錢包 `.pinfo` 名字下方 `rkWallet()`（徽章＋段位名＋獎盃＋經驗條，有可領獎勵時紅點）；電腦大廳 `.pinfo` 改 grid，聲望移到名字右邊。點 `#prk` 開 `#rkPage`（`rkOpen`）：手機上方圓形進度＋三格數據，下方「段位之路」橫向捲動；≥1000px 左圓右路。路線 `.rkTrack` 對齊 `.rkDot`，`--fill` 是走到第幾個節點（含小數）。稱號：`ttl289`／`ecoTag` 認得 `rk:` 稱號，名片設定稱號列加上已領的段位稱號。名片獎盃格前面加段位徽章（`.pcRk`）。回歸：`tests/trophy-rank-v299.cjs`。
- v298：大廳（手機 `.lobB#t-rank`、電腦 `entry('t-rank')`）「線上對戰」副標改回 `PVP · 單人或組隊`，不再顯示獎盃數。
- v297：對戰電腦（單人與組隊對戰電腦）也計獎盃。`trGame(win,mine,pvp)`：線上配對（含配對機器人）`pvp=true` 勝 +7／敗 −4；其餘非自訂房間、非訓練關卡（`!G.lv`）、非教學的對局 `pvp=false` 勝 +5／敗 −3。存活 +1、任務 +2、人質 −1、誤殺隊友 −1 不變。對戰電腦結算的 `#banner` 也加了 `#rkres`。
- v296：名片立繪調整範圍放寬（使用者回報往下不夠）：`axOk295` 改成 x −160～120、y −80～220（cqw）。因為縮放原點在右下，放大後要往下移很多才看得到頭。
- v295：名片立繪讓玩家自己移動／縮放。設定頁 `#psAdj`（`PS289.adj`）開啟後 `adjBind295` 在 `.psCard .pc289` 上處理拖曳（pointer）、兩指縮放、滾輪、`#psAxS` 滑桿、`#psAxR` 重設；值存 `ME.cax[立繪網址]={x,y,s}`（x/y 是名片寬的 cqw，s 倍率，`saveMe` 存本機），每張立繪各自記。`myCard289().ax` 帶著目前立繪的值，`profPush` 送給好友；`cardHTML289` 用 `axCss295`（`axOk295` 夾住範圍：x ±80、y ±60、s 0.4–3）在 `.pcArt` 加 inline `translate/scale`，`transform-origin:right bottom`。關閉設定時自動結束調整。回歸：`tests/card-art-adjust-v295.cjs`。
- v294：名片新兵頭像改用新兵圖。`avN294(k)` 把舊的新兵圖示鍵（`recruit_a_*`→`cop:0` 女、`recruit_d_*`→`cop:1` 男）轉成培養幹員頭像，`ME` 載入時、`avSrc289`／`artSrc289`／`profArt` 都先過它（好友舊資料也一樣）；預設頭像改 `cop:0`。頭像清單拿掉 `recruit_` 圖示，最前面是兩名新兵和他們轉職過的職業（`copWU`）。`copAv` 的 `av` 一律用 `img/av/cop_<f|m>[_職業].webp`，新增 hs／sh 四張頭像（從 `img/cop/*_hs/_sh.webp` 裁頭部）。回歸：`tests/card-recruit-avatar-v294.cjs`。
- v293：獎盃計分改成依表現。`trCalc(win,mine)` 回傳項目清單：勝利 +5、每名存活己方幹員 +1（`ecoGame` 的 `mine`）、完成任務 +2（`G._df` 我方阻止拆彈，或我方進攻且 `G._why` 是「炸彈已被拆除」／「人質已安全撤離」）；落敗 −3、`G._hk`（我方害死人質）再 −1；`G._ffn`（我方誤殺隊友數）每名 −1，勝敗都算。總數最低 0。`G._trd.L` 給結算 `#rkres` 的 `.trL` 逐項列出。配對機器人獎盃改在你上下 15 內。回歸：`tests/trophies-v290.cjs`。
- v292：名片 `.pcSt` 第二格從勝率改成獎盃（`c.r`=`trN()`），拿掉右上 `.pcRank`。熟練度 `mxLvT(lv)`：Lv5（`MXT.length`）顯示 LvMax（名片常用幹員、商店、選角、升級提示）。解鎖：擁有（`owned(b)`）就有圖示頭像；Lv2 解鎖照片 `pic:` 與半身像 `art:`；Lv3 稱號（`ttl289`／`ecoTag`／設定列表）；LvMax 由 `skHas(k)` 讓培養幹員免費擁有該幹員技能（原本只有 `ECO.sk` 購買，`skBuy`／商店／`copSkOn` 都改用 `skHas`）。`MXREW` 更新。稱號可用 `TTLX[base]` 覆寫預設「名字 專家」，使用者會在 `/mnt/project-files/titles/幹員稱號.xlsx` 填好後回傳。
- v291：名片立繪不切頭：`.pc289 .pcArt` 高度改成 `calc(100% - 4cqw)`、`max-width:62%`，整個人放在名片內（原本 112% 會超出上緣）。
- v290：排名戰的段位（`TIERS`／`tierOf`／`rankBadge`／`ME.rating`、`players/<id>.rating`，`rankResult` 早已停用）拿掉，改成獎盃數。`ECO.tr` 是目前獎盃、`ECO.trMax` 最高紀錄，跟聲望一樣存本機並同步雲端。線上對戰（配對佇列，含 30 秒後的配對機器人，`ecoGame` 裡的 `quick`）勝 +30（`TR_WIN`）、敗 −20（`TR_LOSS`），最低 0；對戰電腦、自訂房間、組隊不影響。`trGame(win)` 每場只算一次（`G._trd`），結算 `#rkres` 用 `trResHTML` 顯示。大廳「線上對戰」副標顯示 `PVP · 獎盃 N`；`myProf().tr` 讓 VS 卡顯示雙方獎盃（`.mfTr`），配對機器人 `botProf` 的獎盃在你上下 60 內；`profPush` 寫 `prof/<code>.tr` 給名片／好友。回歸：`tests/trophies-v290.cjs`。
- v289：玩家設定改成「我的名片」。`renderSettings` 重寫：上方 `cardHTML289(myCard289(),FRP.code)` 名片（`.pc289`，容器查詢 cqw 縮放；`th` 金／`blue`／`orange`／`black`，黑曜需 `achCount()>=30`，存在 `ME.cth`），右上是獎盃數（使用者不要段位，目前顯示 `ME.rating`；排名改獎盃制另開討論串處理），立繪 `artSrc289` 跟頭像幹員（`img/face`，培養幹員用 `copAv().art`）。名片背景、稱號、頭像三排 `.hs289` 左右滑（頭像兩列 `grid-auto-flow:column`），排版高度不變；稱號同名只列一次（男女 Recruit）。改名按「✎ 改名」才出現輸入框（`PS289.edit`）。音量：`SFX.setVol/setMVol`（localStorage `r6vol289`／`r6mvol289`，拉到 0 等於關）。`profPush` 多送 `c:myCard289()` 到 `prof/<code>`；輸入好友代碼先顯示對方名片（`FRP.found`）再按「送出好友申請」；好友名單點人 `frPeekHTML` 有 `d.c` 時顯示名片；對戰結束點對手名字 `.anPN[data-oc]` 開 `openCard289`。舊版玩家沒有 `c` 用 `oldCard289`。回歸：`tests/player-card-v289.cjs`。
- v288：作戰檔案／訓練（含排行榜）頁的錢包對齊大廳尺寸。手機：v276 那段 `≤760px` 的 `.pcard`／`.pinfo`／`.ptag` 縮小規則從 `#title[data-s="title"]` 擴成 `#title:is([data-s="title"],[data-s="lib"],[data-s="train"],[data-s="board"])`（原本這三頁錢包是 136×54，大廳 124×50）。電腦：右上 `#menuIdentity251` 改用大廳 `.pcard` 同樣的 vw 比例（寬 20vw、頭像 3.2vw、名字／聲望 `clamp(15px,1.25vw,27px)`、padding `.8vh 1.1vw`），1440 寬時 288×70 對大廳 290×68。
- v287：首頁贊助清單先拿掉綠界（台灣玩家）連結，綠界還在審核中。`SPONSOR` 上方註解留有原本的項目，審核通過後放回陣列即可。
- v286：Jackal（Eyenox 追蹤標記）與 Dokkaebi（邏輯炸彈）標記到防守方時，鏡頭特寫被標記的幹員約 1.7 秒再飛回原視角。技能裡 `await fxEv({k:'mark286',uid,side})`，`fxPlay` 轉給 `markCine286`（借用 `R3.cineSave`／`shotCamEnd`，正面偏 15° 看人，手機距離 3.4、電腦 2.6，`cineClear` 淡出擋住的牆，`R3.cineShow` 讓戰爭迷霧裡的目標畫出來；特寫中 `update3D` 不畫該幹員的紅色定位圖釘），連線對手也透過 `fxSync` 看到。教學、`CINE.on=false`、超過 15 秒的舊事件不觸發。Jackal 隔牆射擊已標記目標走原本射擊特寫。回歸：`tests/mark-closeup-v286.cjs`（無法連 jsdelivr 時設 `R6_THREE_DIR` 指向 three@0.147.0 套件）。

- v285：重裝 PWA（刪桌面圖示）後重新登入，培養幹員 `ECO.cop` 和學長姐 `ECO.alum` 消失。原因：新裝置開機就因每日任務 `ecoSave()` 把空白 ECO 的 `ts` 設成現在，`gaMerge` 以為本機較新而保留空白，接著 `gaPush(true)` 把雲端蓋掉。現在第一次綁定（`r6bg.glink` 不符）一律以雲端為底；`cop` 每格用 `copPick285`：`gen` 大的勝，同 `gen` 取進度（k+sv+e）多的，同進度才看哪邊較新；`alum` 兩邊聯集（`alumMerge285`，鍵 ts_i）。登入後 `gaAlumRescue285` 從排行榜 `board/<uid>_fallen_*`（這些列不會被刪）補回學長姐（殺手名稱與評級沒有記在排行榜，顯示「陣亡」與 N）。回歸：`tests/reinstall-keeps-operators-v285.cjs`。Firestore `users/<uid>` 是整份覆寫，沒有歷史版本；雲端被蓋掉的現役幹員無法從伺服器救回，除非其他裝置（同帳號）還留著舊的本機存檔，該裝置下次開啟會依上面規則把它推回雲端。

- v283：手機小隊欄 `#lobSq` 切換選單會閃：`lobHTML` 每次產生空的 `#lobSq`（`:empty` 隱藏），之前要等 `setInterval(ptUI,800)` 才填。現在 `lobRender` 結尾直接呼叫 `ptUI()`，同一幀就畫好。

- v282：編輯器「所有頁面的元件」加「培養頁預覽」：選幹員一／二與職業，透過 `pv.ci/pv.cw` 讓遊戲的 `renderCop` 用 `cpPv281(c)` 顯示成該職業（只換顯示的複本，不存檔）。`renderCop` 會設 `html[data-cpw="f_sn"]`（性別_職業，新兵是 recruit）；規則多了 `w` 欄，CSS 前綴 `html[data-cpw=w]`，文字／圖片只在相同 cpw 時套用。在培養頁選元件時預設勾「只改這個職業」。點選時若點到的容器下面有圖片，會優先選那張圖（`deepPick`，因為立繪常是 pointer-events:none）。

- v281：編輯器改名「遊戲畫面編輯器」，多一個「所有頁面的元件」分頁：預覽可切「操作遊戲（換頁）」或「選取元件」，點任何元件可拖曳位置、滾輪縮放、字級、隱藏（手機 `m`／電腦 `d` 分開），文字與圖片兩邊共用（`dev:'*'`）。規則存 `data/ui.json` `{rules:[{sel,dev,x,y,s,fs,hide,text,src,img,lb}]}`，跟 `lobby.json` 同一個 commit 發佈。遊戲端 `<script id="uicfg281">` 的 `uiApply281` 產生 `html body <sel>{translate;scale;font-size;visibility}`（用獨立的 translate/scale 屬性，不蓋掉原本 transform），文字／img src 由 MutationObserver 重套。選擇器由編輯器 `selOf` 從最近的唯一 id 往下組，會略過 on/sel/active 等狀態 class；改版時若改了 id 或 class，使用者的 ui.json 規則會失效。預覽中 `lobcfg280` 只有 `pv.home` 才把畫面拉回大廳、`pv.lock` 才停用點人物。另外 `img/cop/m_hs.webp`、`m_sh.webp` 已去背（白底與地面陰影轉成半透明）。

- v280：大廳編輯器 `lobby-editor.html`（不從遊戲連結，直接開網址）。左側上傳／調整手機與電腦背景（位置、放大、暖色光）和每位幹員的大廳圖、位置、大小（手機 px、電腦是圖框 %，兩邊分開存）；中間用 iframe 載入真正的 `index.html?lobbyEdit=1` 預覽，可直接拖曳／滾輪、參考線、疊影對齊。「發佈到遊戲」用使用者貼的 GitHub 金鑰（public_repo，只存在瀏覽器）以 git data API 直接 commit 到 main：`data/lobby.json` 與新圖 `img/ui/lobby/<sha1>.webp`，再輪詢網站直到更新。遊戲端 `<script id="lobcfg280">`：`LOBDEF280` 是預設（等於 v276 的手寫值，原本 `HSC/HY/HX` 已搬進來），啟動時讀 `data/lobby.json`，`lobHero280` 在 `lobRender` 套用；手機背景改由 `.lob.m::after`（z -1、可縮放）畫，原本的 `::before` 暗角疊上漸層。沒有 lobby.json 時畫面和 v279 逐像素相同。手動改大廳背景／幹員位置請改 `data/lobby.json`（或用編輯器），不要再寫死在 CSS。

- v275：手機大廳背景換成使用者給的夕陽軍事基地屋頂 `img/ui/lobby-phone-v275.jpg`（舊的 v266 倉庫圖已刪）。
- v279：手機排行榜（≤760px）前三名改用 `img.bFull279` 全身立繪（`lbArt`，隱藏 `.bPodium>.bPortrait.opBust250`，仍保留 3 個 `.bPortrait` 給測試）；名次列用 `.bHalf279` 半身放大（92px 寬、圖高 200px 從頭部往下裁）。桌機不變。`m_hs`／`m_sh` 原圖沒有透明背景。
- v278：小隊收合鈕 `.lobSq .lb` 寬 100%、去掉 focus outline（iOS 點完出現的白邊）；手機 `.pcard` clip-path 改成只切右下角 9px（同 `--cham` 的右下角），不再右側斜邊。
- v277：portrait.html 用 `@media (orientation:landscape)` 直接套旋轉（JS 只寫 CSS 變數 `--pw/--ph/--lw/--lh/--la/--ls`），橫放第一格就已轉好不閃；`enterCost` 對 `winOpen` 窗戶格不收基本 1 步，只收翻越 +1（穿窗共 2 點：+1 翻越、+1 落地格），仍標 pass 不能停。
- v276：手機大廳幹員 `bottom:52px`、左移 22px、腳藏在 KD／模式按鈕後，加 sepia＋左上暖色 rim（配夕陽）；左上 `.pcard` 在 ≤760 限寬 `100vw-240px`、聲望字縮小；小隊欄標題可點收合（`.lobSq.mini`，localStorage `sqMini276`）。

- v273：手機大廳 `HX` 水平位移（`m_smg` 右移 40px），設 `--hx` 加到 `.lobHero` 的 translateX。

- v271：手機大廳蹲姿圖另外往上移：`HY`（`m_smg` 95px、`f_sn` 45px）設 `--hy` 加到 `.lobHero` 的 bottom。

- v270：手機大廳幹員全身置中下移，`.lobHero` bottom 140px（腳藏在戰績／按鈕後面），高度最多 76%；蹲姿圖用 `HSC` 縮小（`m_smg` .56、`f_sn` .66）。新增蹲姿立繪要加進 `HSC`。

- v268：使用者要求手機大廳拿掉地上圓圈（`.lobRing` 隱藏）、角色要全身，`lobby-operator-v249.png` 不是使用者的圖，手機改回 `copArt` 全身立繪。

- v267：手機大廳（使用者指定）：背景 `img/ui/lobby-phone-v266.jpg`（使用者給的倉庫圖）；圓圈下移到名字上方（`.lobRing` bottom 250px），幹員腳底對齊圓圈中心；女新兵改用 `lobby-operator-v249.png`（`.lh266`，往左移 57% 置中、底部淡出）。左側排行榜下方常駐直式小隊欄 `#lobSq`（`ptSq266`，沒組隊也顯示自己＋邀請空位，點＋開好友頁；組隊後顯示隊友與離開）；手機不再用浮動 `#sqd`。手機模式說明改「單人或組隊」，拿掉「自動配對」。桌機不變。

- v265：桌機 PvE 共用裝備箱使用使用者原圖切出的透明箱體與五件進攻裝備（`img/ui/pve-v257/gear-v265/`），防守道具沿用原圖。按加號時透過既有 SFX 匯流排播放 `snd/fx/gear-foam.mp3`，與入箱輕震對齊；從裝備頁按下一步（含確認頁返回編輯）播放 `snd/fx/gear-case.mp3`。

- v264：桌機 PvE 裝備箱內未攜帶的道具直接隱藏，保留空凹槽。加裝時用 Web Animations 讓道具落入、箱體在落點輕震；系統偏好減少動態效果時直接更新畫面。

- v263：桌機 PvE 地圖用實際牆、門窗和領事館弧牆產生透明線稿；3D 從既有場景用低角度透視相機取景。選角單擊看資料、左鍵雙擊入隊，沿用解鎖與同基礎幹員互斥；血量／步數來自 `mkUnit` 或 `copStat`，技能與角色圖分欄。裝備箱底圖由 imagegen 生成，實際道具圖按 `cfg.inv` 即時亮起或轉灰。兩陣營與四張地圖回歸用 `tests/pve-v257.cjs`。

- v261：桌機左鍵拖曳平移，Alt／Cmd＋左鍵拖曳旋轉，單點仍是棋格操作且 Alt／Cmd 不觸發射擊；一般滾輪由 OrbitControls 縮放，Shift＋滾輪只選己方幹員。Ctrl＋左鍵破壞、Shift 移動等既有功能保留。部署共用鏡頭拖曳，手機觸控不變。
  - 空白鍵短按完成動作、長按 2 秒讓結束階段按鈕跑滿；中途放開、失焦、切換階段或被視窗中斷取消。擲骰／攻擊忙碌時鎖住該次按壓直到放開，不會在動畫結束後開始計時。跳過共用擲骰按鈕，不改骰值或結算。回歸：`tests/desktop-workspace-v247.cjs`。

- v257：部署畫面標題旁加「自動部署」`#autoDep257` → `autoDeploy257()`。防守方直接沿用電腦的 `autoDefSetup(true)`（幹員進目標房間、補強周圍牆、鐵絲網／盾牌／防彈攝影機、Mute/Kapkan/Bandit/Valkyrie 等道具），只用剩下的次數；調整場景改用 `G.rearr` 剩餘次數，不再固定 5 次。擺完清掉 AI 專用的 `anchor/roam`。進攻方隨機選一個出生點 `placeAttackers`。合作模式（雙人各管一半幹員）不顯示。擺完仍可手動調整；連線靠既有 `netSer` 整份狀態同步。使用者明確要求手機對局動作鈕維持原樣，不要放大。
  - `tests/auto-deploy-v257.cjs`：手機（portrait 容器內）與 1100×700，防守目標房間／道具數／重按不重複扣次數／調整場景上限、進攻出生點、開始對戰、合作隱藏。`R6_THREE_DIR` 可指向本機 three@0.147.0 套件；`R6_VIEW=phone|desktop` 只跑一種。

- v262：使用者要求手機改回只有直式介面，撤回 v258。`portrait.js` 還原成 v256 的反向旋轉容器（橫放仍直式），manifest 改回 `portrait-primary`，`tests/portrait-v256.cjs` 復原、`landscape-v258.cjs` 刪除。不要再讓手機橫放走桌機版，除非使用者再要求。

- v260：主畫面圖示換成 `i3-*.png`（6 站在低角度棋盤上、牆高低不平、金色格線，three.js 算圖後與原 logo 合成）。改檔名是為了讓手機不吃舊圖示快取；之後再換圖示也要換檔名。

- v258：手機橫放改用電腦版設計（使用者指定）。`portrait.js` 橫放時不再反向旋轉，改把 iframe 設成高 640px 的桌機視窗（`DESK_H`，寬依比例，約 1385px）再等比縮小塞滿螢幕，遊戲內所有 `max-width:760px`／`lobMob()` 判斷自然走桌機版；直放維持 1:1 手機版。同一個 iframe 只改尺寸，不重新載入。`DESK_H` 低於約 600 會掉到舊版對戰面板，別調小。manifest `orientation` 改 `any`，不再鎖直式。
  - `tests/landscape-v258.cjs` 取代 `portrait-v256.cjs`（已刪）：直放 390 寬手機版、橫放桌機大廳／選單可點、開局、轉回直放狀態保留。auto-deploy-v257 的手機段只用直放，不受影響。

- v256：手機入口用 `portrait.js` 辨識手機，進入同源 `portrait.html`；只建一次直式 iframe 載入原遊戲。外層按左右轉向反向旋轉及重算安全區尺寸，不改遊戲的座標、版面判定或連線／對局狀態；桌機直接開 `index.html`。PWA manifest 設 `portrait-primary`，瀏覽器不給原生鎖仍可用直式容器。
  - Google 彈窗照舊；需要 redirect 才透過同源頂層與一次性 session 標記完成後回直式容器。移除失效的舊轉向提示。 `tests/portrait-v256.cjs` 驗證兩側轉向、不中斷、觸控按鈕與 3D 點格、窄螢幕直接橫放開啟、登入備援（模擬 SDK）及桌機不進容器。

- v259：單人桌機對戰電腦七步使用 `pve257.js/css` 戰術簡報（≥1000×620）；保留 `WZ`、`cfg`、`INV_CAP` 與真正的 `newGame`。左上返回有獨立頂欄，裝備是獨立第 5 步；確認頁修改完成回確認。地圖從既有 WebGL 場景截一幀＋原平面圖，不改棋盤；選角沿用角色圖、既有解鎖與兩名培養幹員互斥。手機直式、教學及組隊流程不換版；保留 v258 轉向與 v257 自動部署。
  - 桌機 Esc 共用按鈕的動作，先處理最上層視窗，再返回；對戰中沒視窗不擷取 Esc，改名／輸入法取消沿用原行為。六張內建 imagegen 環境／卡圖與提示記錄在 `img/ui/pve-v257/`。流程與尺寸回歸：`tests/pve-v257.cjs`。

- v255：只調亮桌機培養頁 `#cpOk`；沿用霧金材質、加亮金色覆層，不再對 disabled 套 brightness(.72)。不可按仍 disabled、較低飽和無外光；可按增加暖金邊光／hover。手機、重新訓練按鈕與存檔規則不變。

- v254：培養桌機姓名與職業拆開。`.cpName254` 單獨承接姓名名牌背景；`.cpId>.cpTag` 是獨立、隨 `c.w` 更新的職業條，與戰績分開留白。大姓名可點／Enter／Space 啟動既有改名 handler。右上學長姐與兩名幹員按鈕用 flex 水平垂直置中。手機 `.cpName254{display:contents}` 不影響原排列；未改職業／改名存檔規則。`tests/cultivation-v254.cjs` 檢查三尺寸間距、文字置中、改名、實際轉職標籤與手機 wrapper。

- v253：使用者只指定先修培養主頁第 5（文字層級）、6（斜角／邊框一致性）項。`cultivation253` 僅 ≥1000×620；標題／姓名保留主視覺，能力標籤改 500 字重，數值與輔助資訊改 body 正體 400 字重、18–20px；數字等寬。分頁／戰績／點數取消框體 skew，文字不再隨框歪斜。
  - 面板、名牌、雷達、能力列、裝備格與按鈕共用左上／右下 45° 切角：一般 12px、大框 18/24px、小控制 6px。支援時用原生 `corner-shape:bevel` 讓 1px 邊線繞過斜角；其他瀏覽器用 polygon fallback。能力色條／裝備金邊保留，不換 v252 材質、人物或位置規劃。
  - `tests/cultivation-v253.cjs` 檢查字重／字級、正體控制、切角、原材質保留與手機啟停樣式逐項相同；搭配 v252 多尺寸、中英長名及原按鈕流程回歸。

- v252：使用者指出 v251 培養頁和核准圖差距（超寬空白、字太小、全身構圖、材質不足），本版只校準培養主頁，其他六頁／大廳／戰鬥／手機不換版。
  - `<style id="cultivation252">` 在 v251 後，≥1000×620 的 `.cpBox` 為 1600×1000 完整設計畫布；`copScale252()` 在 render/resize 設 `--cpScale252=min(vw/1600,vh/1000)`，整組等比縮放置中，不能再把外框拉滿、內容卻用 px 上限。六列固定在基準 (856,210,700,480)，上下無多餘空白；點數／確認緊接下方。六色列邊與 G/B/V 能力格都明確覆蓋舊規則，避免裝甲失色。
  - 新增三張真正材質圖 `img/ui/cultivation-v252/{graphite,gold,glass}.jpg`（內建 imagegen；來源與提示見該目錄 README）。面板、玻璃資訊、金色分頁與確認鍵各自使用，不能用純色／雜訊假裝已完成。
  - `.cpPortrait252` 用 picture：只有桌機女新兵 source 沿用既有 `lobby-operator-v249.png` 高解析圖（不重新生成角色）；fallback src 仍為 `copArt`，手機、男性與轉職圖不替換。圖片改近景，狙擊長槍另有尺寸。`cpStage` 在標題底板上方，標題字與操作在人物上方，避免橫條壓頭或頭髮遮字。
  - 姓名／戰績／雷達／裝備改按核准圖集中於人物周圍；六字中文名用 43px（一般 52px），英文能力標籤可兩行但不縮字；小桌機上方留給固定返回與玩家資訊。
  - `tests/cultivation-v252.cjs` 用隔離訪客驗證 1600/2546×1287/1400/1000/1920 全組比例與密度、三材質／六色、加減草稿不自動存、道具／技能／幹員切換、英文字與長姓名、男女多職業原圖與390手機。樣本不存雲端。既有 v251 七頁與 v250 導覽／排行榜回歸仍適用。

- v251：使用者確認七張示意圖全部實作。`<style id="menus251">` 在主樣式後，僅 ≥1000×620 套用培養、技能收藏、訓練、商店、作戰檔案、排行榜與任務視窗的攝影底圖、斜角金屬、細紋與金色邊光；大廳／戰鬥／手機保留原版。`img/ui/menus-v251/` 七張獨立環境是 imagegen 由核准圖抽出，不含 UI／人物／技能；原圖保留在 generated_images，來源及提示見同目錄 README。
  - 人物沿用 `copArt/opArtU/lbBust250`、技能沿用 `skillIcon`；技能收藏顯示實際選中技能的原立繪與最新說明，開啟只選第一項預覽，不自動裝備／購買。`.cpFull` 必須遮住下層 `.cpBox`，手機隱藏新增詳情立繪。
  - 商店桌機左 4 欄、右固定詳情（`SHOP.sel` 首項預覽），分類改變時檢查選項仍屬於該分類；原購買 handler／聲望完全沿用。桌機返回直接離開商店，手機原詳情視窗操作不變。
  - 圖鑑六欄垂直卷軸；規則卡用獨立生成的 `archive-plan.jpg` 紙張／藍圖環境（裝飾，不是遊戲地圖），成就用既有 first 徽章與實際進度，不造假。`menuIdentity251` 唯讀顯示真實玩家頭像／名字／聲望。排行榜真資料、最多 50／自己的排名常駐、大廳每 10 秒輪播皆保留。
  - `tests/menus-v251.cjs` 隔離訪客七頁截圖、分類／返回／TOP50／1600、1400、1000、390px；排行榜樣本僅存在測試瀏覽器，不寫帳號。

- v250：依使用者截圖修正選單。`lbBust250` 用兩層 SVG 視窗畫上半身、保留來源完整寬度與頭部；內層明確裁到腰部，避免外層 meet 留白區把下半身露出。狙擊圖保留長槍的完整高度。排行榜人物可突出框、第一名最前，文字層更高；大廳不再用 cover 裁頭。
  - `openTask250` 用 `tsDlg` 覆蓋任務視窗，不切 SCREEN；`bindTask(root)` 支援視窗內領獎與更新。`renderPlayer` 包裝沿用任務圖示與徽章；Escape／背景／X 可關閉。
  - ≥1000×620 培養頁為雙欄：左人物、評分與裝備，右配點、點數與確認。技能收藏為卡片＋右側詳情，手機原配置不變；桌機訓練分類圖／卡片限制尺寸，不再撐滿全螢幕。
  - `menuRoute250/menuSync250` 桌機所有選單頁共用固定左上 (28,22) 返回鍵，代理原 handler，不改存檔或回合流程；技能子頁、學長姐、商店詳情與訓練子分類會先退一層。手機保留原返回與底導覽，視窗保留關閉 X。
  - `tests/menus-v250.cjs` 隔離訪客涵蓋任務不換頁、寬版配點／技能、統一返回位置與巢狀頁、半身來源視窗、長槍、1600/1400/1000/390；排名虛構資料只存測試瀏覽器記憶體。搭配 v249 輪播與 v247 戰鬥回歸。

- v249：依使用者指出的 C 圖落差重製桌機大廳細節。`lcShade249` 是整體斜角側欄，左選單取消 490px 上限、固定佔 33% 寬；字級用 `--lcU:min(1vw,1.6vh)` 隨畫面比例縮放。按鈕有獨立配圖、薄邊框與遞進斜角，幹員名牌與紅藍戰績也按比例縮放，手機不變。
  - `img/ui/lobby-bank-v249.jpg`、`lobby-operator-v249.png` 以使用者確認 C 圖作參考生成／拆件（原始生成圖保留在 Codex generated_images）；銀行保持沿街斜看構圖，新兵女生大廳專用高解析透明立繪。不更動全域 `copArt`、職業圖或手機圖；桌機載入時預熱新素材。
  - `LOBBY249/lobbyBoard249/lobbyFlip249` 每 10 秒在現役／陣亡前三名間翻換；外框裁切、內容向上平移＋X 軸翻轉。`lbRows(tab)/lbMyRank(tab)` 保留真實資料，空榜不造假。開完整排行時帶入當前分類；離開大廳或背景分頁暫停，回來重新計 10 秒；reduced-motion 直接切換。
  - `tests/lobby-v249.cjs`：1600／2546×1287／1400／1000／800／390px，比例／斜邊／素材、10 秒邊界與真實計時器、動畫中間幀／外框裁切、分類導航／暫停／減少動態。虛構排名只存在隔離瀏覽器記憶體，測試截圖有 fixture 後綴。v248 測試改檢查下方連結區與排行榜的真實不重疊邊界。

- v248：電腦大廳依使用者確認 C 版改為沉浸式主選單。`lobbyDesktop248/lobbyIcon248` 沿用原入口 id 與 `lobRender` handler（含組隊 `ptLobby`），手機 `.lob.m` 完全不變。`cinema248` 的 CSS 只限寬 >760px 的大廳，其他頁面與 v247 戰鬥介面不變。
  - 左側三模式＋培養／商店／作戰檔案；右側沿用 `copArt` 立繪、可切幹員、真實擊殺／存活場次；底部 `lbRows` 前三名顯示立繪與所屬玩家、自己的排名。贊助與回報只顯示圖示，但保留 aria-label、tooltip 與原對話框。
  - 背景 `img/ui/lobby-bank-v248.jpg` 是生成的獨立銀行環境素材，不是整張示意圖；按鈕、頭盔、電腦、盾牌心電圖等用 inline SVG，避免把示意數字或假排名寫進遊戲。
  - `tests/lobby-v248.cjs` 隔離訪客檢查 1600/1400/1000/800/390px、真實戰績、圖示按鈕、切換幹員、贊助／回報與模式入口，無捲動／重疊／頁面錯誤。

- v247：使用者選定桌機 C 版。`desktop247` 在 ≥1000×620、一般 play 畫面啟用；手機、部署、新手教學、結算沿用舊版。`renderDesktop247` 左側小隊、右側行動／道具／情報，無底部操作列；未行動綠、已行動紅（`activated`），攻擊骰依實際 `pd/PROF.d` 分色 × 數量。
  - 保留 `renderActs` 的既有合法性與 handler，附 `data-act-label` 後移到新介面；道具照固定快捷鍵排序。情報用最新 `skText/CSK`，不改技能規則與 CSV。角色名用 `OPS.name`，不可 escape `nm()`（它含 `<b>` HTML）。
  - Alt／Cmd 暫時射擊、Ctrl 暫時破壞、Shift 暫時移動；Shift＋WASD 依鏡頭方向移動，保留路徑、翻越、監視等原判定。Q／E 左右 45°，R 奔跑，G/I/M 道具／情報／行動，T 技能，**Z 特殊按鈕（使用者已改掉 S）**，F 封門，Space 完成，Ctrl＋Space 結束階段，鍵盤上排 1–0/− 選道具。
  - `deskSelect247`（左卡／滾輪）只切選取與鏡頭，下一次真正行動才 `commit`，不因檢視花點數或結束原幹員；忙碌、放置朝向與監視選向時禁止切換。`camFree` 計入左右兩側遮罩。
  - `deskSpecial247` 代理原浮動按鈕；桌機隱藏原按鈕但保留 handler，手機仍顯示。原生特殊按鈕不可移除，否則代理無法操作。快捷鍵會避開輸入框及對話框；Ctrl＋左鍵在 Mac 不跳選單。
  - 測試 `tests/desktop-workspace-v247.cjs`：隔離訪客，桌機／矮視窗／手機，分頁、實際色骰、綠紅狀態、滾輪、Shift＋WASD、Q/E、R、Alt/Cmd/Ctrl、Z、Space 與 Ctrl＋Space。v245 瀏覽器回歸改點桌機代理蠱毒按鈕；規則 VM 的擷取終點停在 v247 UI 區之前。

- v246：依使用者 14 張參考圖更新模型；`referenceGadget246/refMount246` 重製 Wamai、Nomad、Argus、Kaid、Lesion、Melusi，`echoModel` 改半透明四風扇機身；Dokkaebi 駭入按鈕使用 `img/ui/dokkaebi-hack-v246.jpg` 原圖。
  - `autoMount246` 選接觸的實牆，保留原格與房間效果，沒有接觸牆時維持落地。Kaid 可直接貼在選取的鐵牆表面。`PLACE.castle` 一次處理成對門窗、只耗一次技能，保留窗台。
  - Aruni 保留進入目標房間觸發的既有被動規則，`gateOpenings246/aruniGates246` 於對應門窗畫依尺寸縮放的雷射門，無剩餘次數不顯示；攻方僅視線內看得到。
  - `timedBreach246` 發送同步 `breach246` 特效，等待 `breachFX246` 完成才破牆。Hibana 六顆五瓣紅彈 2×3 貼牆燃燒；Thermite 布包交叉綁帶與外緣一圈火花。沿用破牆／相鄰傷害，不新增點光源。
  - `tests/browser-gadgets-v246.cjs`：隔離訪客實際 WebGL 模型、四風扇、雙格門消耗、門窗雷射與燃燒前後牆體狀態、手機駭入圖示；搭配 v245 規則及瀏覽器回歸測試。技能文字同步 CSV／英文。

- v245：依使用者確認的 CSV 差異及補充更新技能。主 script 尾段 `v245: confirmed operator rules` 集中技能控制、動畫、包裝與 `SKILL245` 說明（同步 `data/skills.csv`）。沿用 v244 立繪，保留新版 Twitch、Mira、Iana、Goyo、Amaru。
  - `twUser/remoteDrone` 共用 Twitch、Echo、Mozzie 操作；Echo 5 步／180°／6 格，只己方可見且只能音波震暈，Mozzie 在進攻方部署普通／電擊無人機時立即獲得一次充能（掃描不重複給）。
  - `airjabCheck` 鄰格觸發並推離最多 5 格；`UG.gridlock` 四鄰格隨機連通擴張最多 10 格，新尖刺只影響所在格。`skillMoved` 同時處理 Caveira 三步解除與 Melusi 剩餘步數減半。
  - Lesion 初始／攜帶上限 2、每輪 +1。`guPoison/guBy/guTick` 保留跟隨標記、來源與每輪一次傷害；`guTrigger/guRemove` 處理特寫和橘色拔除。`startPhase` 等待毒傷結算後才開始下一階段。
  - Maverick 每次 1 行動、不限次；`mavHole` 支援鐵牆真洞，`destroyCell` 第三參數 `quiet` 不播音效。Capitão 共用 3 次，煙霧同煙霧彈、火焰 8 階段；Smoke 毒氣 4 階段。
  - `catchThrow` 現在是 async，呼叫必須 await。ADS 紅光攔截，Mag-NET 緩慢吸入，每台兩次。
  - `machineBurst` 視線內指定敵人；4 面職業圖／2 空白，圖示 +1 傷後繼續。培養 MG 每段最多 3 顆，`copDice` 另加免費黃骰，不算限制。
  - 測試：`tests/operator-skills-v245.cjs`、`tests/twitch-drone.cjs`；`tests/browser-skills-v245.cjs` 用隔離訪客瀏覽器驗證實際操作和 390×844／1400×900 畫面（R6_PLAYWRIGHT 指向已安裝的套件）。既有 `shield-classes.cjs` 的 4 !== 3 是先前已存在的失敗。

- v243：階段結束 `owqActor` 依本輪操作對象選電車／本體，電車選向只更新電車 fd；輸入、2D／3D 箭頭均以電車座標為準。電車被毀不回頭要求 Twitch 選向。`twModel` 等比例縮為 .5。

- v242：Twitch 改持續存在的電擊無人機（`tw*` 函式區塊），左側紫色無字按鈕部署／切換。`twRound/twActor` 在首次移動、轉向或動作鎖定本體／電車到本輪結束；部署選電車。單位仍由本體持有啟動與行動點；電車獨立 5 步、180°／10 格視野、6 格攻擊，直接扣 1 HP（`damage` 的 direct 參數保留擊殺記帳）。每場 2 台、同時 1 台；不用舊 disposable `moving` 無人機流程。Twitch 死亡後電車持續提供視野，不能操作，但仍可被敵人摧毀。對電車的射擊／監視／範圍傷害走 `twReceive`，1 顆特殊骰 3 MISS／3 準星，命中摧毀。移入火、毒氣、電流仍是環境危害。`tests/twitch-drone.cjs` 覆蓋規則，`tests/twitch.html` 是不連雲端的模型／按鈕／骰面測試。

- v241：黑鏡不提供獨立視野、不自動標記。`los` 的最後一個 `sight` 參數只供視覺判定，搭配 `mirSightPass` 允許內側往外看；射擊仍走原本不可穿鏡的路徑。`inSight` 預設維持射擊判定，視覺呼叫要傳第三參數 true。`tests/mira-vision.cjs` 驗證單向視線與雙向擋彈。

- v240：Mira 黑鏡保留軟牆／鐵牆宿主，`mirAsk` 以兩側箭頭選內側；`mirCanOpen` 驗證內側、本人視線與距離。`mirror3D` 分內外框、玻璃及紅色氣瓶，`mirrorDropPose` 驅動掉落，`SFX.mirror` 合成氣閥與碎玻璃音。`destroyCell` 清除鏡與洞口旗標；測試 `tests/mira.cjs`、視覺測試 `tests/mira.html`。

給接手的 AI 程式助理（Codex 等）。先讀完這份再動手。

## 專案是什麼

- 《Rainbow Six Siege – The Board Game》的網頁版，可對戰電腦、新手教學、自訂房間連線、排名戰、成就、商店。
- 線上版：https://r6-boardgame.github.io/ （GitHub Pages，`main` 分支根目錄直接發佈，推上去就上線）。
- 目前版本 v130（見 `git log`）。
- 使用者要求：PR 做完、測完就直接合併上線，不用再問。

## 檔案結構

| 路徑 | 內容 |
|---|---|
| `index.html` | **整個遊戲都在這一個檔案**（約 8.4 MB、7600 行）。HTML、CSS、JS、規則書、幹員資料、部分圖片（data URI）全部內嵌。 |
| `img/aim/`, `img/face/`, `img/map/`, `img/ui/` | 幹員瞄準圖、頭像、地圖封面、UI 圖（webp），`index.html` 以相對路徑引用。 |
| `fb/` | Firebase 相容層 JS（`app.js`、`auth.js`、`firestore.js`），被 `index.html` 引用。 |
| `i2-*.png`, `app2.webmanifest` | 圖示與 PWA 設定。 |
| `.nojekyll` | 讓 GitHub Pages 不跑 Jekyll。 |

外部依賴：three.js r147（`cdn.jsdelivr.net/npm/three@0.147.0`，含 OrbitControls、GLTFLoader、後製 shader），連線用 MQTT（`broker.emqx.io`，備援 `broker.hivemq.com`）。

## index.html 地圖（行號會隨修改變動，請用搜尋）

- 第 1 行、第 11 行：內嵌的 MQTT 函式庫與「claude.ai 執行環境 shim」（把原本 claude.ai Artifact 的 `claude.use("db"/"room"/"user")` 轉接到 MQTT 與 localStorage）。**不要刪**。
- 有 16 行超長（單行 2 萬到 260 萬字元），是 base64 圖片、規則書、幹員資料。**不要整檔讀進來或用會整行輸出的指令**；用 `grep -n` 找函式名，再用 `sed -n 'A,Bp' | cut -c1-300` 看片段。
- 約 1864 行 `<script type="text/plain" id="rulesmd">`：規則書 Markdown。
- 約 3424 行 `<script id="opdata">`：幹員資料。
- 約 3431 行之後：主程式。重要函式（用 `grep -n "function 名稱"` 找）：

| 區塊 | 函式 / 常數 |
|---|---|
| 地圖與幹員資料 | `MAPS`, `OPC` |
| 視線、掩護 | `los`, `sees`, `protection`, `lineCells`, `isWallC` |
| 電腦 AI | `ai`, `aiAttacker`, `aiDefender`, `aiGoal`, `aiBreach`, `aiDrone`, `aiDecoy` |
| 回合流程 | `newGame`, `endPhase`, `setMode`, `curTargets` |
| 射擊與擲骰 | `shootUnit`, `shotIntro`, `rollDice3D`, `shotFX`, `shotCam` |
| 道具 | `useGadget`, `throwGadget`, `fragShow`, `droneReach`, `droneStep`, `destroyCell` |
| 畫面 UI | `render`, `renderPanel`, `renderOpsBar`（上方兩隊頭像列）, `obClock` |
| 3D | `update3D`, `unit3D`, `tgtGlow`（可攻擊敵人的底座紅光）, `R3`（three.js 狀態） |
| 開局設定流程 | `renderWiz`, `WZSTEPS`, `mapThumb`（選地圖時的小格局圖） |
| 新手教學 | `TUT` |
| 成就 | `ACH`（名稱是一句短的嗆人台詞，沒有副標） |
| 排名、商店 | `rankMatch`, `SHOP`, `renderShop` |
| 多語系 | `I18N`、`I18X`、`I18T`、`trKey`、`tt`（見下方「多語系」） |

## 怎麼修改與發佈

- 版本公告：`index.html` 的 `NEWS` 陣列（新的在最前面），每天一筆 `{d:'YYYY-MM-DD',v:'版本範圍',i:[條目]}`，同一天的更新加進當天那筆。玩家沒讀過最新一筆時，大廳大聲公按鈕會出現紅點（`newsBadge`，localStorage `newsSeen`）。

1. 直接改 `index.html`（從現在起它就是唯一原始碼）。
2. 本機測試：`python3 -m http.server` 後開 `http://localhost:8000/`。至少測兩種尺寸：**手機直式 390×844** 與 **桌機 1400×900**。
3. 自動化測試建議用 Playwright：開頁 → `#t-pve` 進入對戰電腦 → 可在 `page.evaluate` 裡直接呼叫全域函式（例如 `WZ.step=2;renderWiz()` 跳到選地圖），截圖確認並收集 `pageerror`，必須沒有錯誤。
4. `git commit` 後 `git push origin main` 就會上線。commit 訊息格式沿用 `vNN: 一句英文說明`（下一版是 v131）。

### 舊流程說明（只是背景，不需要照做）

之前由 Claude 維護時，原始碼是一份給 claude.ai Artifact 用的版本，再用 build 腳本把 claude.ai 相關文字換掉、加上 MQTT shim 產生 `index.html`；另外同步發佈到 claude.ai Artifact。這套流程的暫存檔不在這個 repo 裡。**改由 Codex 接手後，直接改 `index.html` 即可**，claude.ai Artifact 版不會跟著更新。

## 使用者的偏好（很重要）

- 使用者用**繁體中文**溝通，主要在**手機**上看。
- 畫面不能捲動，只有「成就」頁和「商店」可以捲。
- 手機直式和桌機都要能玩、版面精緻。手機只有直式介面，橫放仍維持直式（v262，使用者指定；v258 的橫放電腦版已撤回）。
- 小修改改完直接發佈；大的 UI 改動，使用者會說「先出預覽圖 / 先給我示意」，那就先給截圖，等確認再發佈。
- 不要動到使用者沒提到的其他 UI。

## 最近完成（v59–v71）

- 手榴彈：飛行動畫後，每個受害者輪流擲黃骰（攻擊方在左下、被攻擊方在右上）。
- 穿過門的射擊：門的路障算掩護，射完門被破壞。
- 可移動格改綠色；無人機（含 Twitch 電擊無人機）先放在鄰格，顯示 5 步可走範圍，可點目的地或一步一步走。
- Gridlock 的 Trax 丟出後整格長滿尖刺。
- 上方頭像列：最左邊直式 3 顆行動點菱形 → 己方 5 名幹員 → 中間時間（不限時顯示 ∞）→ 敵方 5 名。沒見過的敵人顯示「?」，見過一次就揭露；震暈、死亡顯示在頭像上。
- 成就名稱改成好笑的一句話（`retreat` 保留「我媽叫我吃飯」）。
- 移除手機橫放提示。
- 選地圖：拿掉「再點一次確定」標籤與地圖說明，選中的地圖名字下方顯示小格局圖（v70）。
- 可攻擊的敵人不再整格變紅，改成底座紅環加往上到腰部的紅光（v71）。
- 銀行地圖照真實一樓藍圖重做（v72）：28×19 格，A 檔案室、B 櫃員室；彎的櫃台是可翻越的掩護（`arc` prop）；家具型別見 `BANKP`、`bankProp`、`drawBankProp`；銀行專用地板 `bankTEX`（bmarble、bcarpet…）與米白牆 `bankWallMats`；地圖欄位 `tl:1` 表示 props 座標是左上角，`matRects` 可指定局部地板材質。

- v73：聲望改為對電腦勝 500／敗 300、對玩家勝 700／敗 500、投降 0；任務加給（裝或拆拆彈器 +50、人質護送成功 +100、害死人質 −50）寫在結算聲望旁（`ecoGame`、`G._bonus`）。
  - 銀行：高家具（`TALLK`：shelf、pillar）不能通過；桌類（`STANDH`：desk、table、counter、arc、cubicle…）可以站上去，幹員模型會抬高。樓梯改成單格 `stair` 圖示（上綠／下橘），拿掉活門。除了轉角、T 字、十字的牆以外都改成可破壞（`bank/gen.py` 規則）。
  - 屋外、靠近出生點的監視器（`outCam`）攻擊方一開始就看得到；攻擊方第一次啟動結束後，還在鏡頭視野內、已經移動過的攻擊方會被標記（`outCamSees`）。
  - 防守部署「調整場景」時，可調整的攝影機與路障顯示往上延伸的綠色光柱（`tgtGlow` 第 5 個參數是高度倍數）。
  - 預設視角改成斜 45° 的近景（`followCam`），點上方頭像會把鏡頭移到該幹員。

- v74：掩護改成相加（`protection` 回傳要扣的命中數）：每穿過一面牆洞、軟牆或路障 −2，目標緊貼障礙物或牆邊 −1，可部署盾牌 −2 但只擋正面半圓（盾牌有 `dir`，放下後玩家點旁邊格子選方向，模式 `shdir`；電腦預設朝最近的出生點，`shDef`）。持盾幹員固定 −2。
  - 無人機可以穿過窗戶（含路障）和所有障礙物（`droneOK`）。
  - 隔牆射擊（`thruWall`）：目標不現身但被標記，開槍者也被標記；`wmark` 讓這種標記不會觸發 `revealCheck` 現身。

- v76：掩護射擊（`riposte`）對同一個敵人只開一槍，記錄在 `u.owHit`，重新進入掩護射擊或新的一輪時清空。

- v77：規則頁「本遊戲玩法」前段重寫成回合流程、部署階段、開始行動、掩護、獲勝條件，加 SVG 圖示（樣式 `.rq*`）。部署「調整場景」可以把軟牆封成鐵牆（`c.rfR`，再點一次撤回）。屋外監視器取消第一次啟動的緩衝，進攻方在鏡頭內一移動就被標註。
- v78：拆彈器裝好後第三個防守階段結束時引爆，整個房間炸毀（`bombBoom`、`boomFx3D`，爆炸期間 `R3.noLt` 讓碎牆特效不加點光源）。拆彈改成持續一回合（`u.defusing`、`G.defuser.by/dleft`，兩個防守階段結束才完成），拆的人不能行動或掩護；拆的人倒下就中斷，時間已到則立刻引爆。進攻方全滅但拆彈器還在時仍要拆完。射擊：同一直線上只能打最近的敵人（`sameRay`、`rayBlk`，監視反擊也一樣），斜角不限。
- v79：主畫面拿掉「自訂房間」按鈕（房間程式還在，只是沒有入口）；規則視窗拿掉「原版規則全文」分頁，作戰檔案的規則副標改成「本遊戲玩法」。
- v80：規則頁精簡：拿掉地圖圖例、幹員檔案（`#lgfull`、`#opgrid` 留在隱藏 div 裡）；射擊與視線只留距離、掩護、隔牆射擊；行動一覽改成上方三菱形說明加右側按鈕圖示清單（`.rqAct`，`openManual` 時用 `eqIc`/`uiImg` 補圖）。直接移動改為「被標註並顯現幹員」，炸彈局拿掉拆彈細節段落。
- v81：行動一覽在三菱形後加「下方幹員卡的行動點」說明（橘色菱形＋移動），按鈕清單拿掉「結束行動」。
- v82：行動一覽的「專屬道具」改成直接顯示 Ash 的幹員卡（`#rqOpCard`，`openManual` 時用 `mkUnit`＋`opCard` 產生，取 `.oc` 那段）。
- v83：對戰電腦選單的任務也改成點兩下確定（陣營、任務、地圖、計時、幹員加入／移出都一樣）。開局地圖封面 `mapIntro` 改在 `newGame` 建好 G 後同步加上，且不再從透明淡入，避免先閃到 3D 地圖。
- v84：進攻方踩到鐵絲網扣 1 血並結束啟動；破壞可重複使用（`canDo` 對 destroy 不看 used，只花行動點），鐵絲網仍要相鄰（`isBP`）。電腦防守方部署時隨機用 5 次調整場景（封鐵牆 `rfR`、移攝影機 `moved`、拆路障 `unbar`），寫在 `autoDefSetup`。
- v85：防守方部署階段把所有防守幹員的部署道具都列成按鈕（顯示幹員名與剩餘數），點了會自動切到那名幹員進入放置模式，不用先選幹員。
- v86：Kapkan 入口引爆裝置只能放門窗，改成只有防守方看得到的發光紅線（路障兩面都看得到）；進攻方經過就爆炸、擲 1～2 點傷害，進攻方看不到也點不到，但 Thatcher EMP 等技能可摧毀。
- v87：開場先有登入頁（Google／訪客）；首頁「新手教學」換成「自訂幹員」（即將推出）。第一次進來走腳本式教學：招呼語 → 引導選進攻、人質、銀行 → Ash 一打二電腦（固定步驟、聚光遮罩、可跳過）→ 回主頁引導到作戰檔案的規則。網址加 ?tutorial 可重看。教學程式在 scratchpad v22/tu/。
- v88：防彈攝影機改成貼牆：點格子後貼到同房間最近的實牆（門窗不行），碰到多面牆時讓玩家點發光的牆選；看前方 180 度（依視線），牆被破壞攝影機一起掉。Mira 黑鏡重做：關著時外面經過的進攻方會被標記、外面看不進來、雙方都不能隔著打；裡側相鄰防守方花 1 行動「打開黑鏡」，洞口變透明、雙方依視線互看互打。程式在 scratchpad v22/m88/。

- v89：視線改成扇形（規格見 project files `vision-design/vision-spec.md`）。每名幹員只看面前 120°（`inFan`），一般 10 格、狙擊手 Glaz/Kali 14 格（`VR`、`SNIPE`），背後看不到；距離改直線（`edist`，骰子分段仍是 1–3/4–6/7+）。看得到才點得到（`shootables0`），共享視野看得到但扇形外的敵人點不到、不提示。共享視野 `sharedCells(side)`：無人機、室內攝影機整個房間；牆上防彈攝影機、黑鏡、屋外監視器看半平面。`seenBy`、`visCells`、`revealCheck`（無人機房間內的隱藏防守方會現身）都吃它。面向是 `u.fd`（可以是任意向量），模型朝 `fd`；移動自動轉，按「轉向」（模式 `face`，8 個箭頭）免費轉。電腦：`aiTurn` 轉向己方已知的敵人，`bestFace` 沒敵人時看門窗、軟牆、破口最多的方向；開局防守方都用 `bestFace`。畫面：`visFx3D` 用兩張畫布貼在地板上：`fogP` 柔和迷霧（取代原本一格一格的 `fogIM`），`fanP` 只畫選取中的己方幹員扇形，紅色深淺依卡片三段骰子的期望值平滑漸層，射線碰到的牆畫黃色光。教學（`G.tut2`）射擊不看扇形。
- v90：Amaru 擲骰卡住修好：骰子材質快取 `DICE` 的鍵和骰子畫面 `DICE.r` 撞名，紅色閃電骰（`r`）會拿到畫面物件而出錯；材質鍵改成 `'m'+L`，`rollDice3D` 出錯時直接收掉骰盤繼續。「結束階段」按鈕右上角在還有幹員可動時顯示小標「還有幹員可以動作」（`.moreAct`）。穿軟牆射擊：第一槍牆被打出破洞（`c.hole`，3D 牆上畫黑洞），之後穿過這面牆只扣 1；再打一槍牆崩掉（`destroyCell` 後 `c.shotOut`），可以通過且不算掩護。
- v91：自訂幹員第一版（規格見 Claude Doc「自訂幹員規格」）。首頁「自訂幹員」開 `#cop` 頁（`openCop`/`renderCop`）：兩名幹員（幹員一女 `img/cop/f.webp`、幹員二男 `img/cop/m.webp`），存在 `ECO.cop[0/1]`（`nm/e/k/sv/d/arm/run/vis/g/sk`）。點數 = 10 + 擊殺（上限 34），骰子三段各 1 顆免費黃骰、每段 ≤5、合計 ≤10，點骰子升級 Y→O→R；裝甲 1～3 級（血 4/5/6、步數 6/5/4、奔跑上限 5/3/2，超過自動退回）；視野 120°+5°/點（最多 4 點）。「＋」新增的格子閃爍，「確認」才存；每列「−」退回該列上一步（`CP.st`）。五邊形與 N/R/SR/SSR/UR 用 `copScore`。重新訓練 500 聲望。攜帶道具 2 格（通用道具，攻守都能用：同一方的加進全隊數量 `copGear`，另一方的放在幹員身上 `u.gi`，用 `giBorrow` 暫借共用計數；闊刀、防彈攝影機、盾牌的 side 改成跟放的人）；技能格開技能收藏頁（技能攻守都能用），技能 8000 聲望（`ECO.sk`，商店多「技能」分頁 `SHOP.side==='S'`）。遊戲內：新進人員卡片＝自訂幹員（rifle 卡＝幹員一、shotgun 卡＝幹員二，選角頁「卡片版本」改成「幹員一／幹員二」，`copCard`），只在對戰電腦套用（`copPrep(true)`；線上 `copPrep(false)` 還原卡片數值）。每名幹員可有自己的視野角 `u.fh` 與技能 `u.sk`（`gTargets`/`useGadget` 外包一層暫時把 `u.op` 換成技能幹員）。結算 `copEnd`：擊殺加點；陣亡就重置成「炮灰」（技能與道具保留），中途離開不算陣亡。轉職武器還沒做。
- v92：自訂幹員轉職。`WPN`（mg 機槍／sh 盾牌／sg 散彈／rf 步槍／sn 狙擊／smg 衝鋒）各有隱藏條件 `trig`，按「確認」後新達成的那個（`WORD` 順序，機槍優先）跳轉職框（`CP.sheet={t:'w'}`：圖、專屬圖示、說明、異動、退回點數），轉職用 `wApply` 套上限（`bMax`/`bNoR`/`runCap`，多的骰子從弱的退）。存在 `c.w`，重新訓練與陣亡清掉。男生轉職圖 `img/cop/m_<w>.webp`（盾牌和女生沿用原圖，`copArt`）。效果：機槍三段各多 1 顆免費黃骰（`copDice`，每段上限 7）；盾牌受傷 −2、不能跑；散彈 dz 2、隔牆射擊直接打掉軟牆；步槍 180° + 穩定射擊（`askPickDie`，射擊後點一顆骰子重擲）；狙擊 `u.vr=14`（`VR` 先看 `u.vr`）；衝鋒槍第二槍（`canDo` 放行、`u._s2`、`u._half` 時 `shotPool` 擲一半）。職業限定技能 `SKCLS`/`skFit`（可買，不符時圖示壓「職業不符」、不能裝）。Glaz 翻轉瞄具開放（限狙擊手）：`UG.glaz` 切換 `u.pd`（中遠骰互換）與視野 180°/10 格，再按切回。女生轉職圖 `img/cop/f_<w>.webp`。職業技能 `CSK`（每回合 1 次，行動欄按鈕，`useCsk`）：機槍「架槍」（1 行動，`u.mgOw`：不能再移動、不結束行動，整個視野都算掩護射擊，`riposte` 跳過半平面判定）、步槍「精準射擊」（免費，`u.aim` 下一槍掩護 0）、狙擊「熱感瞄準」（1 行動，`heat` 模式選方向，`heatScan` 把扇形內敵人記成無名標記 `G.heat`／`heatPins`，到回合結束）、衝鋒「衝刺」（1 行動，移動點補滿，`u.noShoot`）；盾牌「盾牌猛擊」（1 行動，`bash` 模式選方向，`shieldBash`：衝兩格、打第三格，撞破軟牆路障、撞爆掩護 `wreckCover`，撞人 2 傷，背後是牆再 1 傷暈眩，背後有人 1 傷暈眩）、散彈「榴彈發射」（1 行動，`gl` 模式用投擲範圍，`grenadeLaunch`：3×3 兩傷敵我都算，鐵牆與轉角柱 `pillarC` 以外全毀）。被炸毀的家具記在 `G.propGone`（`propOn` 決定 2D/3D 畫不畫）。Buck 限步槍。技能收藏頁改成一頁捲動，卡片和商店顯示次數與行動點（`skUse`）。道具模型照參考圖重做：Frost 捕獸夾、Mute 干擾器、Maestro 邪眼（`evilEye3D`）、Jäger 主動防禦系統改成佈防時裝在牆上的道具 `ads`（`ads3D`，每台攔 2 次，`catchThrow` 看道具 3 格內）；邪眼和 ADS 放置跟防彈攝影機一樣選牆（`wallGadget`、`G.bpEye` 走 `bpface`，`g.wall`）。
- v93：商店技能詳情框重排（`skDet`：`.shDBox.shKD` 改成直排卡片，標籤列 `.shKDm` 顯示次數、行動點、職業限制，說明按〔被動〕〔行動〕分段）。
- v94：軟牆彈孔改成真的洞：`holeWall` 用細柱子圍出不規則開口（`rng(hash)` 決定形狀），邊緣碎片、地上碎屑；2D 也畫出破口。`los`／`wallSolid` 把 `c.hole` 的軟牆當成可看穿（跟打開的黑鏡一樣），所以隔著彈孔看得到、打得到（仍算輕型掩護 1）。
- v95：Alibi 改成 Prisma 投影分身（佈防／行動，2 次）：`GT.alibi` 3 格內空格，放下後進 `pdir` 模式選 8 方向（`G.pdir` 存 `pid`，`pdirG()`）。投影是 `type:'prisma'` 道具，`projU(g)` 做出跟本體一樣的假幹員給 `shootables`／`shootUnit`（`t.proj`：中彈就 `prismaBreak`，不扣血）。進攻方看得到就擋路（`reach`），穿過、C4、破片／衝擊（`GSTR.prisma`）、集束、闊刀、榴彈、EMP、盾牌猛擊都會打散。3D 用 `unit3D(projU(g))`＋複製材質，自己半透明（`figAlpha`）、敵人看實心；消失用 `prismaVanish` 原姿勢閃爍淡出不倒下。拿掉舊的開場多 2 個誘餌。
- v96：鏡頭少轉：用道具／技能不再切特寫（破片手榴彈 `fragShow` 只出卡片不動鏡頭），進射擊模式不再 `aimCam` 轉向目標，閒置 25 秒自動旋轉拿掉。射擊特寫預設第一人稱（`CINE.mode='fp'`）：開槍者模型隱藏（`R3.cineSelf`），視線上擋住目標的牆與家具用 `cineClear` 淡出，但隔牆射擊穿過的軟牆／路障保留（`keep`）。
- v97：轉職後的角色圖（`.cpArt.cw`）改成整張塞進舞台（`object-fit:contain`、底部對齊、遮罩從 82% 才淡出），不再放大裁掉下半身；步槍兵女版看得到臀部以下。 女步槍兵換成全身新圖。轉職條件加難（`nOR` 橘以上骰數、`nR` 紅骰數）：步槍＝中距 5 骰至少 3 橘＋視野 4；衝鋒＝奔跑 5＋近中各 3 骰以上各 1 橘；狙擊＝遠距 5 骰至少 2 紅；散彈＝近距 5 骰至少 2 紅；機槍＝裝甲 3＋三段各 3 骰以上各 1 橘；盾牌＝裝甲 3＋近中各 4 骰以上各 1 橘。

- v99：領事館照真實一樓藍圖重做（38×25 格，只有一樓）。旋轉樓梯區改成平面的半圓大廳（地圖欄位 `spiral:{cx,cy,r0,R}`），切成圓弧梯形格：每一格在規則上仍是一個方格（`spiralCells` 依半徑分環、依角度對應），只有畫法、棋子位置與點擊落點照圓弧走（`pcOf`、`cwx`/`cwz` 取格子中心、`w2c` 把點擊座標換回格子；`setInst` 會把高亮轉成圓弧方向）。弧形外牆 `spiralWall3D`（格子標 `c.curve` 不畫方塊牆），地板內嵌弧線 `drawSpiral`，大廳地板徽章 `drawMedal`，雕像花台 `statue`、平台鋼琴 `gpiano`。材質照實景俯視圖：`consulTEX`（clobby、cspiral、cblue、cmaroon、cbath、cbrown、cwood、cpiano、cslate），牆沿用 `bankWallMats`。炸彈點與人質每場隨機：地圖有 `sitePool`（房名清單）時，`parseMap(m,true)` 呼叫 `randSites`，從清單挑兩個共用一面牆的相鄰房間，各放 2×2 的 A／B 點，人質在 A 點；銀行也套用（教學仍用固定點）。領事館加入線上對戰地圖 `ONLINE_MAPS`。手機俯視放大鏡頭上限（`maxDistance` 140、相機 far 200）讓寬地圖裝得下。

- v100：咖啡館照真實一樓藍圖重做（37×29 格，只有一樓，地圖欄位 `tl:1`）：小麵包店、麵包店、紅樓梯／紅走廊、衣帽間、正門、大廳、吧台、用餐區、廚房（含 k3）、出餐區（含咖啡吧、洗碗區）、冷凍庫（地板活門）、準備室、VIP 室、VIP 走廊、車庫。黃色可破壞牆→軟牆，藍圖深灰的內窗（衣帽間、準備室、冷凍庫）→窗。材質照實景俯視圖：`kafeTEX`（kdot 米色黑點磚、kred 紅地毯、klobby 米色大磚深色格線、kwhite 廚房白磚、kgrey 出餐區淡灰磚、kdark 冷凍庫深褐磚、kprep、kcoat、kentry 正門地毯、kvip、kbar、kbeige、kwood、kgarage），牆沿用 `bankWallMats`。`assignMats` 會讓同一個連通區域裡後面的標籤蓋掉前面的材質，所以大廳那一大片的標籤都用 klobby，局部改用 `matRects`。新家具：`kcounter` 不鏽鋼工作台、`rtable` 圓咖啡桌配兩張紅椅、`xmas` 聖誕樹。炸彈點與人質用 `sitePool` 每場隨機（小麵包店、麵包店、廚房、準備室、出餐區、冷凍庫、衣帽間、正門、VIP 室裡共用一面牆的兩間）。咖啡館加入 `ONLINE_MAPS`。
- v101：俱樂部會所照真實一樓藍圖重做（42×32 格，只有一樓，樓梯只放模型）。新格子字元 `o`＝沒有門板的開口（`c.gap`）：可以走，但 `assignMats`／`randSites` 的房間填色不會穿過去，所以酒吧和舞台、走廊和酒吧這種大開口仍算不同房間。材質照實景照片：`clubTEX`（chstrip 紫色舞廳地毯、chpool 桃紅、chbar 深色石磚、chstage 黑木、chkitchen 紅磚瓦、chfridge 花紋鋼板、chgarage 油漬水泥…），牆用 `clubWallMats`（紅磚；可破壞牆下半是深色木護牆板）。新家具 `CLUBP`：`pole` 鋼管舞台（可站）、`dj` 台、`stage` 舞台平台（可站）、`cbars` 彩條投影幕、`bear` 熊、`bike` 機車、`stall` 廁所隔間、`meat` 冷凍庫掛肉、`neon` 霓虹招牌（第 6 欄 bar／pink／blue）、`stool` 吧台椅；3D 在 `clubProp`、2D 在 `drawClubProp`。炸彈點從 `sitePool` 隨機（撞球間太窄不列入）。加入 `ONLINE_MAPS`。
- v102：手機（觸控或短邊 < 700px）地板貼圖上限從 4096px 降到 2304px（`floorCanvas` 的 `cap`）：新的大地圖地板 4096px 又上傳兩次（顏色＋凹凸），iPhone 記憶體不夠，進遊戲地圖一片空白。`buildStatic0` 重建時也一起釋放 `bumpMap`／`roughnessMap`（之前每次牆被打掉重建都會漏掉這兩張）。
- v103：俱樂部會所調整：新格子字元 `d`＝預設打開的門（`c.kind='door'`、`wasBar`、`opened`，也當 `gap` 不讓房間填色穿過）；廁所兩扇門對開、補上西南角牆。吧台 U 形東端留開口可走進去，拿掉裡面的櫃子。脫衣舞廳換成有椅背、可站上去的 `csofa`（第 6 欄是椅背方向 n/s/w/e），鋼管舞台改八角形。炸彈點只在 脫衣舞廳、撞球間、酒吧、舞台、倉庫、車庫、休息室。修正 `buildProp` 裡 `B([單一材質])` 只畫到一面的問題（撞球台綠色檯面、舊沙發與長椅頂面之前沒畫出來）。
- v104：站上掩蔽物的高度改用 3D 實際檯面高度（`standMap` 從道具往下打射線存在 `R3.standY`，`standY(x,y)` 給模型 y；道具改放在 staticG 底下的一個子群組 `userData.props`，`cineClear` 會展開它）。選取中幹員的扇形也畫在可站掩蔽物的檯面上（`fanTop`），站在櫃檯上的新兵不會被檯面蓋住扇形。室內攝影機改成 360° 但只看得到同房間裡有視線的格子（`sharedCells`、`camRooms` 都加 `los`），牆角後面看不到。炸彈點的炸彈改成 3D 物件（`bomb3D`，`placeBombs` 在每個點中間挑一格沒有道具的格子設 `c.bomb`，那格是掩蔽物、不能站，`siteGoal` 會避開；撞擊/榴彈不會清掉它），原本的貼紙 standee 拿掉。走廊（標籤名有「走廊」）旁的門開局就是打開的（parseMap 洪水）。防守方幹員相鄰有沒封的門窗時，左下角出現「封門」按鈕（`barBtnUpd`、`barTargets`、`rebar`，花 1 行動，雙開門一起封）。每方結束階段跳「進攻方/防守方結束行動」（`endPhase`），新回合標題延後 1.25 秒。開場運鏡改從 46° 高角度、0.85 倍距離開始，鏡頭中心拖曳時限制在地圖範圍內。樓梯台階內縮避免跟側板 z-fighting。咖啡館炸彈點拿掉衣帽間、書架縮短讓出窗前；俱樂部吧台改成貼牆的細 L 形、開口朝樓梯，霓虹字和電視（`tv` 第 6 欄 `'n'` 螢幕朝北）都貼牆；領事館炸彈點只剩鋼琴室、黃色樓梯、廁所、前廳、櫃員室、簽證處，簽證樓梯縮成 1×2。
- v105：炸彈 3D 模型照炸彈卡圖重做（`bomb3D`：黃色鐵籠＋網面＋警示條、上面綠紅瓦斯罐、閥門、天線），高度 `BOMBH` 約等於幹員，佔自己一格（`placeBombs` 優先挑沒有道具的格子）。
- v106：炸彈不放在會擋路的格子：`placeBombs` 排除貼著門窗/開口（4 向）或拿掉後周圍可走地板會斷開的格子，整個點都不行就用點旁邊同房間的空格；隨機炸彈點的地圖還是放不下就重抽炸彈點（`placeBombsSafe`，最多 30 次）。雲端存檔：Firestore 不收巢狀陣列（自訂幹員骰子 `cop[].d` 是陣列的陣列），所以存檔一直失敗；`gaPack` 改把 ECO 存成字串 `ecoJ`（v:2），`gaMerge` 兩種都讀，存成功會清掉錯誤訊息，失敗 30 秒後重試。標題畫面「在線人數」（`.ttopr`）移到右上愛心/回饋按鈕下方。

- v111：線上對戰流程（排名配對、自訂房間、30 秒後的配對機器人都一樣）：配對成功 → VS 畫面（`mfVs`：左藍防守、右橘進攻，大頭貼角色大圖 `profArt`、遊戲內名稱 `ign()`＝ME.nick 或訪客名、連勝 ≥2 顯示數字＋火焰；大頭貼是自訂幹員時顯示名字、擊殺、存活場數）＋底部讀取條（預載地圖照片、格局圖、角色圖，並先用 `mkBoard` 建好地圖讓 3D 在蓋板下編譯）→ 場地拉霸 `mfSlot`（照片由右往左轉，停下 1.5 秒顯示炸彈／人質）→ 選角 `mfPick`（45 秒 `MFT`，上方場地名＋小格局圖，幹員／裝備兩分頁，最後 5 秒 `SFX.soft` 柔和提示音，時間到沒鎖定就全部隨機，雙方都鎖定就提前開始）。地圖從 `ONLINE_MAPS` 隨機、任務炸彈／人質隨機。PvP 的地圖任務由房主寫進 games 文件（`map`、`mis`），雙方鎖定各寫自己的 `picks/<code>_h`／`_g`（分開文件避免同時寫入互蓋）；房主在時間到後 8 秒仍沒收到對手就幫對手隨機。`addTeams` 加幹員、裝備、自動佈防。連勝 `ECO.streak`：線上（含配對機器人）勝 +1、敗歸零，對戰電腦不影響。大頭貼可選自訂幹員（`cop:0`、`cop:1`）與已解鎖職業（`cop:<i>:<w>`，轉職時記在 `ECO.wu`，陣亡也保留）。線上行動時間每名幹員 45 秒。監視改 8 方位（`dir8`）。可走格子加沿格子邊緣往上的短綠光（`R3.reachEdge`）。射擊特寫的卡片固定開槍者左下、目標右上，不再跟著 3D 位置跑。

- v112：選角頁上方顯示目前點到的幹員大圖、角色、專屬道具說明、三段命中骰、耐力／奔跑／破壞（`mfDet`），點一下看資料、再點一次（或按「加入小隊」）才加入；自訂幹員一、二分開列（`mfPool` 展開 recruit 的兩張卡，名稱 `mfName`，同一名幹員只能帶一張），沒有預設選角。線上進攻方（玩家）自己在部署階段放幹員（`addTeams` 第 5 參數）：PvP 房主是進攻方就本機部署、按開始才推送；客人是進攻方時房主先推送部署盤面、自己停在選角頁等到 play 狀態（`netApply` 的 MF 判斷）。線上計時改成每個階段 45 秒（`PHT`，`startPhase` 換邊就重填）。炸彈點對進攻方玩家先隱藏（`bombHid`：地板標示、虛線框、A/B 徽章、3D 炸彈、格子說明），進攻方幹員視野或無人機看到炸彈才跳「發現炸彈」並顯示（`bombDiscover`，掛在 `camDiscover`，記在 `G.bombSeen`）。拆彈器可裝在炸彈點整個房間（`siteAt`／`plantOK`）。監視只開一槍（`u.owShot`，機槍架槍除外）。可走格子改亮綠、畫在扇形上面（`reachIM` renderOrder 6、y .065），邊緣綠光加高。

- v113：使用者更正規則：拆彈器裝好後第三個防守階段結束時「炸彈已被拆除，進攻方獲勝」，不會爆炸。`bombBoom` 只跳提示並 `finish('A',...)`（`boomFx3D` 留著沒用到）。
- v114：「自訂幹員」改名「培養幹員」（頁面、首頁按鈕、商店文字）。結算頁有帶培養幹員就顯示「名字　點數 +N」或「名字　陣亡」，線上（含配對機器人）也算（`copEnd` 用 `copSlot(u.op)` 找）。陣亡的幹員重置成「新進人員」（`copNew`，舊存檔的「炮灰」也改名），並記進 `ECO.alum`（i、w、nm、rk、k、sv、by＝擊殺者幹員名，來自 `damage` 記的 `u.kby`）。培養幹員頁上方「學長姐」按鈕開 `#copAl` 名冊（`openAlum`），沒人陣亡時顯示「你是第一屆新兵」。
- v115：選角頁縮小：上方資訊卡改成一條（62×92 小圖、名字列右側小「加入／移出」鈕 `#mfAdd`、能力文字限 2 行、骰子與數值同列）；`.mfOps` 用 `--mfc` 欄數（6/7/8 依人數）＋ `grid-auto-rows:minmax(0,1fr)` 填滿剩餘高度，所有幹員一次看到不用下拉。
- v116：`scrollSnap(el)` 在重畫前記住所有捲動區位置、重畫後還原（設定頁頭貼清單 `.avgrid`、`renderOpSelect`、`renderWiz`、`mfDraw`），選了東西不再跳回頂部。頭貼改用 `img/av/` 的胸上裁切圖（192×192，由 `img/cop/`、`img/face/` 產生）：`copAv(k).av` 給培養幹員、`pic:<幹員>`（`opPic`）是已擁有幹員的照片頭貼，對戰 VS 畫面仍用全身/`opFace` 大圖。
- v119：手榴彈（破片、閃光、衝擊、煙霧、C4）地圖上的棋子會後仰再前傾丟出，手榴彈拋物線飛過去並在落點爆炸（`mapThrow`），之後才接戰鬥特寫的丟出動畫。被穿牆射擊的幹員旁邊有紅色箭頭指向攻擊來源（`u.hitFrom`、`hitArrow`，造型同選角度箭頭，回合結束清掉，只給被打的一方看）。穿牆射擊改用精確格線判定（`segCells`），線段碰到承重牆／加固牆就不能打。線上每階段改 90 秒（`PHT`）。對方用技能不再跳文字卡（`gHint` 只給自己）。畫面外有對方射擊、丟手榴彈／閃光彈、或自己幹員所在房間的牆被炸，螢幕該方向大範圍淡紅閃一下（`edgeAlert`）。這些事件放在 `G.fxq`（`fxEv`），線上靠狀態同步傳給對方，`netApply` 後 `fxSync` 播放。
- v125：放置型道具 3D 化與新規則。Ela Grzmot（`grz3D`）、Maestro 邪眼點格子後跳「地板／牆上」選擇框（`wfAsk`、`wfPlace`，`G.wfPend` 讓可裝的牆發光，點牆也算選）。Bandit 電瓶（`ced`，`ced3D`）只能放加固牆旁（`g.wall`，那面牆 `c.elec` 由 `syncElec` 依電瓶推算，兩面持續電弧 `zapField`）或鐵絲網上（`g.wire`）；進攻方走進電瓶格、牆另一面那格、通電鐵絲網扣 1 血並觸電動畫（`zapU`、`SFX.zap`），每次啟動一次。鐵絲網 3D 改成散亂線圈（`wire3D`），道具欄圖示 `WZI.wire`。闊劍地雷（`clay3D`）放相鄰格後選四方向（模式 `cdir`、`G.cdir`＝`g.cid`），範圍是正前方與左右斜前方各一格（`clayRays`，紅線碰牆就停，門窗可通過）；防守方走進、衝刺（Oryx、盾牌猛擊）都當場陣亡（`clayCheck`），進攻方不觸發；遠距破壞只會炸掉不傷人。
- v126：鐵絲網變細、闊劍紅線改實色。v127：Goyo 燃燒盾（`volcan`）不再算防彈，可遠距點選破壞（`camClicks` 也收它）；爆燃 `goyoBurn`：3×3 火 `life:4`（一回合四階段，`g.goyo`），裡面的人立刻 -1，之後走進去 -1（每次啟動一次），燒完時還在火圈內再 -1（`goyoOut`）；站在火裡的角色身上有靜態火焰（`burnFx`）。電牆、電鐵絲網改成藍色半透明靜態電弧（`zapStatic`，用 seed 固定形狀，沒有動畫），牆面有淡藍發光面板。
- v129：電流與身上火焰改成一般混色（不再加色變白）。
- v128：闊劍地雷爆炸範圍改九宮格（`clayBoom`：3×3 內所有人陣亡，含放置的進攻方、無人機、投影）；每個動作後 `afterAct` 會跑 `clayScan`：放下或轉向時紅線已碰到敵人、或擋住紅線的牆被打掉後敵人已在線上，都會立刻爆。道具傷害（闊劍、燃燒、火、毒氣、集束、C4）也會炸毀範圍內的無人機（`droneHit`）；無人機開過帶電格、火、毒氣會爆炸（`droneHazard`，電腦的無人機會繞開）。
- v130：Goyo 燃燒盾的紅色燃料罐移到盾的內側；點擊／遠距破壞只能從燃料罐那一面（volcSide），外側點了會提示；手榴彈、衝擊手榴彈、C4、集束炸彈、闊刀地雷、榴彈等爆炸物波及時任何一面都會引爆（volcBlast）。
- v131：鐵絲網可以和 Frost 捕獸夾疊在同一格（`stackOK`，佈防與對戰都可，捕獸夾也能放到鐵絲網那格），踩進去兩個都觸發。捕獸夾改成進攻方視線內看得到（拿掉 `gadgetVisibleTo` 的隱藏），看到後可遠距點選破壞（`camClicks` 加 mat）；`canHitG` 抽出單一道具的破壞判定，`doDestroy` 疊放時優先打能打到的捕獸夾。
- v132：捕獸夾改回對進攻方隱形。踩到時血量減半（剩 floor(hp/2)，扣 hp−floor(hp/2)），`u.matStuck` 定在原地（`reach` 只剩原地），不再結束啟動；行動欄「拆掉捕獸夾」花 1 行動（`unMat`，AI 啟動時會先拆）。3D：`matSnap` 夾住動畫、`matFx` 讓捕獸夾一直夾在腳上（`matBuild`）。
- v133：捕獸夾在地上改成半透明（g3x `mat` 用 `matpT` 等透明材質）。鐵絲網不再結束啟動：踩進去扣 1 血、這次啟動剩下的移動點 -1，剛好是最後一步（移動點已 0）就不扣；規則書那條也改了。
- v134（Claude）：Vigil 不會被發現、也不能被選為穿牆射擊目標；佈防時點軟牆會問要加固還是破壞（`wallAsk`）。
- v135～v143（使用者在 Codex 做的）：v135 Sledge／Thermite／Ash／IQ／Fuze／Zofia 能力改寫、同格地上道具最多疊 2 個（`stackOK`/`gadgetOffset`）、圖鑑分類與「公告」按鈕（`openNews`）；v136 培養骰每段上限 4 顆（`bMax`）；v137 破片手榴彈擲手榴彈骰（`GRENADE_DIE`）；v138 機動盾（減 1）／重盾（減 2）；v139 監視只對有移動的敵人觸發（`trackMovement`）；v140 煙霧擋視線（`smokeBlocks`）；v141 防守方打掉拆彈器即獲勝；v142～v143 職業主動技佔技能格（`classKey`/`hasClassSkill`），衝鋒兵被動「衝鋒陷陣」鎖骰（`lockRushDie`）。測試在 `tests/*.cjs`，用 `node tests/xxx.cjs` 跑。
- v144：踩到捕獸夾時 `matCine` 把鏡頭切到角色側面 45 度、看腳的特寫（借用 `R3.cineSave`/`shotCamEnd`），`matSnap(u,true)` 播慢版：張開 0.5 秒 → 夾上、白色衝擊圈、角色下沉前傾抖動，扣血後回到原鏡頭。爆破炸藥（`chargePlant3D`）改成依牆厚貼在牆面（軟 .15／加固 .21／硬 .2／路障 .04 + .012），高度不超過牆高的 55%。
- v145：窗戶路障（`c.t==='bar'&&c.kind==='window'`）在 `protection` 只給 1 點掩護（門路障、軟牆仍是 2）；隔窗射擊跟門一樣會把窗戶路障打掉（`shootUnit` 的 `dr` 也收窗戶）。測試 `tests/window-cover.cjs`。
- v146：銀行地圖：刪掉檔案室最上面擋住窗戶 (16,5) 的書架；櫃員室／行政辦公室交界原本是 2×3 的 `#` 牆塊（3D 會出現兩個小空心方塊），改成 col 13 一條直牆 rows 10–13，(14,11)(14,12) 併入行政辦公室，(13,10) 變牆。
- v147：衝鋒兵（男）換新立繪：`img/cop/m_smg.webp`（使用者給的蹲伏前衝圖，rembg isnet 去背、裁到主體、高 900）與頭貼 `img/av/cop_m_smg.webp`（頭盔胸上 192×192）。
- v151：v150 誤把裝甲第三格改成 3 步，已改回 6/5/4 步。使用者說的「速度」是速度條（奔跑上限）：裝甲一格可點 5 格、兩格鎖 1 格（上限 4）、三格再鎖 2 格（上限 2）。原本兩格是上限 3。改 `COPARM[].run`。
- v152：加裝甲時若速度超過新上限會自動退速度點，退回的點數算進裝甲 2 點的花費（`armFree`）。例：速度 5、裝甲 1、剩 1 點，可以加裝甲（速度退成 4）。
- 使用者偏好（v119 起）：改完**先上線再測試**，有問題再改，沒問題就不動。

## 尚未完成 / 等使用者回覆

- 使用者說「如果技能需要消耗兩個行動點，只剩一個行動點就不能開」：但目前程式和原版卡片裡**沒有任何技能要 2 行動點**，已問使用者是指哪個技能，尚未回覆。
- 曾提議但未回覆：Echo、Flores、Mozzie 的無人機也改成一步一步走；全面核對幹員卡能力。
- v75：銀行地板和牆改用 Poly Haven CC0 掃描材質（`R6_TEX` 的 `bkMarble`、`bkLime`、`bkVelvet`、`bkWool`、`bkWood`、`bkPlaster`，512px）。大廳／前廳大理石每塊取不同區域（`slabs`），檔案室改成橡木地板 `bwood`。`bankWallMats(soft)`：實心牆暖米色加石縫、可破壞牆淡色，都有深色木踢腳板（貼圖 repeat 0.5，一張涵蓋兩個牆高）。ambientCG 被雲端網路擋，Poly Haven 可以連。
- v117：線上對決加回部署階段。PvP 防守方不再自動佈防（`addTeams` 第 6 參數 `defDeploys`），`G.dep` 記輪到誰部署：防守方先擺幹員與道具，按「部署完成」（`depDone`，順便 `seedDecoys`）推給進攻方，進攻方再選出生點按開始行動。等待的一方：進攻方留在選角頁（`MF.gotState` 防止 30 秒斷線判定），防守方看「等待進攻方」；`netDirty` 在別人部署時不推送。配對機器人局玩家當防守方也自己部署。
- v118：選取幹員的扇形在分界弧線中間加上距離數字（3、6、最遠 10／狙擊 14），深色小圓牌，在 `visFx3D` 的 fanP 畫布裡；放在最靠近扇形正中、且視線真的到得了那條弧的射線上，被牆擋住就不畫。
- v130：扇形距離數字沿著半徑轉向，數字底部朝向幹員，站在幹員位置往外看是正的（不跟鏡頭轉）。
- v129：扇形距離數字改成白字加陰影、不要黑底；3、6 的分界弧線在數字兩側斷開留空隙，最遠的數字往內縮 0.45 格不壓在扇形邊緣。
- v121：線上選角頁，兩位培養幹員只能帶一位：選了一位，另一位的格子變灰並加鎖頭（`.mfOp.lk`），詳情按鈕顯示「已帶另一位」。單機精靈本來就只有一格新兵（用變體切換），不受影響。
- v193：好友代碼。`frCode(uid)` 由玩家 id 算出 6 碼代碼；`profPush`（跟著 `lbPush` 與開好友頁時執行）把名字與最強培養幹員（`frBest`，依 `copScore` 排）寫到公開文件 `prof/<代碼>`。好友頁上方顯示自己的代碼（可複製）與「輸入好友代碼」欄（`frAddCode`）；點好友名字開 `frPeekHTML`（最強幹員頭像、評級、`lobKD` 擊殺／存活、和你的勝敗）。大廳右上角多一個加好友圖示 `#t-fr` 直接開好友頁。
- v194：組隊（小隊）與 4v4 合作打電腦。MQTT 文件：`on/<好友代碼>` 在線心跳（`onPush` 每 25 秒）、`inv/<代碼>` 邀請（`invListen`/`invGot`/`invShow`，30 秒失效）、`pt/<pid>/h` 只由隊長寫、`pt/<pid>/g` 只由隊員寫（`ptSave`/`ptListen`/`ptGot`，`PT` 物件）。好友列 `frRowHTML` 顯示在線狀態與「邀請」；大廳右側直式小隊 `#sqd`（`ptUI`）；`ptLobby` 改寫大廳按鈕（隊長：對戰電腦→`WZ.coop` 精靈只走陣營/任務/地圖，之後 `cpHostGo`；隊員：線上對戰變「等待隊長」）。選角 `#cpk`（`cpOpen`/`cpRender`，各選 2 名，隊友選的框上名字、不能選，衝突時隊長優先，60 秒 `CPT`）。`cpLaunch` 由隊長用 `newGame`（`COOPNEW` 讓電腦只帶 4 人）建局，幹員 `u.own='h'|'g'`，`G.coop={h,g}`，再走既有 `games/<pid>` 整盤同步（`NET.coop`）。回合：`ORDER` 原本就是 A,D,A,D，`coopOwner()` 依 `phaseIdx<2` 決定隊長或隊員，電腦階段由隊長那台跑 `runAI`（合作時每階段 2 名）；`coopIWrite()` 決定誰推狀態，`canAct`／`myPh()`／`myUnspent()` 擋掉別人的幹員與階段。隊長負責部署全隊。對方斷線時 `coopStall` 在時間到 15 秒後接手。`netDes` 會刪 `_shc` 快取（JSON 後 Set 會壞）。


## 多語系（v123 起）

- 程式碼裡的文字一律寫繁中；切換語言時，`MutationObserver` 會把畫面上的中文文字節點與 `title`／`placeholder`／`aria-label` 換成對照表裡的英文（日文目前暫停，選單標示「日本語（翻訳中）」）。
- 對照表：`I18N`（手寫的舊表）、`I18X`（產生的整句表，`'中文':['English','日本語']`）、`I18T`（有變數的句型，`['{0} 摧毀了{1}','{0} destroyed {1}','…']`，`{0}` 等處會先各自翻譯再填回）。
- 找不到整句時，`trKey` 會依序試：句型 → 去掉頭尾標點 → 用 ` · `、`：`、`，`、`、`、空白拆開逐段翻。
- **新增或修改任何會顯示的中文時，要同時在 `I18X`（或 `I18T`）補英文**，否則英文版會露出中文。開發時可在主控台看 `I18MISS`（目前畫面找不到翻譯的中文）。
- 畫在 canvas 上的字與 `confirm()` 不會被自動換，要包 `tt('中文')`。
- 幹員卡片在英文模式下直接用卡片英文原文（`cardText`、`c.g.ab`）。
- 英文字變長時，不要縮小字級：放大格子（讓它換行或加寬），或改用較短的同義詞。
- 規則書全文有英文版：`<script type="text/plain" id="rulesmd_en">`（緊接在 `rulesmd` 後）。英文模式下 `rbBook` 會讀 `書的 src + "_en"`；改中文規則書時記得同步改英文版。

## v131：吧台場景（背景）

- 棋盤底下是黑色遊戲墊，放在亮漆木吧台上；背景是酒吧實景照片（跟著鏡頭傾斜的照片球 `R3.bar.sky`）。程式：`barInit`（init3D 結尾，載入素材、換燈光與環境貼圖）、`barBuild(m)`（buildStatic 結尾與 size3D 呼叫，依地圖尺寸與直／橫式重建）。
- 素材都在 `img/bar/`，全部來自 Poly Haven（CC0，可商用、免標註）：`cowboy_town_saloon` HDRI（已調暗紅色調、轉成 `bar_bg.jpg`／`bar_env.jpg`）、`lacquered_cherry_wood` 貼圖（`wood_*.jpg`）、`Lantern_01`、`wine_bottles_01` glTF 模型。
- `.grade` 改成暖色暗角。

## v155：人質局不顯示 A／B 點

- 人質局地圖上不再畫 A、B 炸彈點標記（地板色塊、外框、3D 徽章、格子名稱都走 `bombHid`，人質局一律回傳 true）。人質本身照舊由 `hostSeen` 決定：防守方一直看得到，進攻方要發現（`hostFound`）或護送後才看得到。

## v156：無人機移動中看不到房間，掃描按鈕移到左下

- 照規則書：無人機結束移動時才掃描所在房間。移動中（`g.moving`）的無人機在 `sharedCells` 只看得到自己那一格；`camDiscover`／`bombDiscover` 不再用移動中的無人機發現道具和炸彈，改在 `droneScanNow` 掃描當下呼叫一次 `camDiscover()`。
- 「掃描」改成左下浮動方塊按鈕 `#scanBtn`（`scanBtnUpd`），跟「封門」`#barBtn` 同大小同位置；面板上原本的「結束移動並掃描」換成不能按的「無人機移動中」提示。新手教學的按鈕步驟改找 `掃描`，`tuBtn` 與脈衝提示的選擇器也加上 `#scanBtn`。

## v157：新大廳

- 拿掉「虹彩六號 戰術桌遊」字樣與 logo（`.tlogo` 一律隱藏）。主頁（`SCREEN==='title'`）不再用 `#tmenu`，改由 `lobRender()` 畫在 `#tlob`（`.tbg` 後面）；`lobMob()`（寬 ≤ 760px）決定版型，視窗跨過門檻會重畫。
- 手機（`.lob.m`）：中間站著自訂幹員（`copArt`；構圖特別滿的圖用 `HSC` 縮小，例如蹲姿衝鋒兵 `m_smg` ×0.68，左右箭頭切換 `LOBI`，存在 `r6bg.lobi`；點人物開培養頁），下方擊殺／存活戰績牌 `lobKD`（紅色擊殺牌＋心電圖存活牌）；左側小卡：活動（灰階不能點）、訓練任務、排行榜；下方「對戰電腦」「線上對戰」；最底分頁列：大廳、訓練、幹員、商店、作戰檔案。
- 電腦（`.lob.d`）：左邊單一幹員＋名牌與戰績牌；右邊磚塊：線上對戰（大）、排行榜（前三名＋我的排名）、對戰電腦、訓練任務、培養幹員、商店、作戰檔案、活動（紫色，準備中，不能點）。
- 按鈕 id 沿用 `t-pve`、`t-rank`、`t-cop`、`t-shop`、`t-lib`（新手教學會找這些 id）。新畫面：`SCREEN='train'`（`trainHTML`，「新手教學」`t-tu2` 呼叫 `tuStart()` 重玩腳本教學）、`SCREEN='board'`（`boardHTML`，前 10 名＋我的排名）。
- 排行榜：每個玩家把兩名自訂幹員寫到共用資料 `board/<uid>_<slot>`（`{nm,k,sv,by,ts}`，`lbPush`，擊殺與存活都 0 時刪掉）；`lbLoad` 讀整個 `board` 集合（60 秒快取），自己的幹員用本機最新數值（`lbMine`）。排序：擊殺多的在前，同分比存活場數。

## v159：作戰檔案改成「圖鑑主打」

- `SCREEN==='lib'` 也由 `lobRender()` 畫在 `#tlob`（`libHTML`），`#tmenu` 隱藏。左邊大塊是幹員圖鑑：已擁有／總數、進度條、分頁（全部／進攻／防守／已擁有，`LIBF`）、頭像牆（`img/face/*.webp`，新進人員用 `img/av/cop_f|m.webp`；沒擁有的灰暗；點頭像開 `openOpSelect(...,true)` 並選中那名幹員；頭像牆可以在框內捲動）。右邊兩張小卡：規則（`#t-man` → `openManual`）、成就（`#t-ach`，進度環＋最近解鎖）。
- 手機底部分頁列改成共用的 `lobNav(目前分頁)`（`t-home`、`t-train2`、`t-cop`、`t-shop`、`t-lib`）；電腦版左上「‹」回大廳。

## v160：手機底部分頁列常駐

- 手機（`lobMob()`）在選單畫面（`body[data-scr="title"]`，含大廳、訓練、作戰檔案）一直顯示 `#gnav`（`gnavSync` 每 250ms 依 `gnavState()` 亮對應分頁，`gnavGo` 切換：幹員開 `openCop`、商店開 `openShop`，其餘關掉這兩頁再換 `SCREEN`）。`#gnav` z-index 125，蓋在 `#cop`(115)、`#shop`(120) 上；顯示時 `html.gnav` 讓 `#shop`、`#cop`、`#copAl`、`.manual` 的底邊抬高 `--gnH`、`#title` 底部留白，原本的按鈕不會被擋到。幹員圖鑑 `#opsel`（z 200）會蓋過分頁列。

## v161 訓練任務頁（方案 3：任務簡報＋關卡清單）
- `SCREEN==='train'` 現在跟作戰檔案一樣畫進 `#tlob`（`trnHTML()`），`#tmenu` 隱藏。舊的 `trainHTML()` 已不用。
- 關卡資料在 `TRN` 陣列（目前只有新手教學，`done` 看 `tuSeen()`），`TRNN=8` 是清單總格數，多的顯示「敬請期待」上鎖。
- 第二章、第三章、活動關卡分頁先 disabled。
- 星星評分（提議中，使用者還沒定案）：三個通用條件（過關、無人陣亡、N 回合內完成），每關只填回合上限。新手教學不算星。等第一個正式關卡做好再加星星顯示。

## v162 訓練任務關卡系統（職前訓練／固若金湯／破門攻堅）
- 規劃文件（使用者已同意方向）：三大類。職前訓練＝7 職業 × 入門／進階／挑戰，主角是「固定職業幹員」不是玩家的培養幹員；固若金湯＝炸彈防守 6 關，全過送 Castle 技能；破門攻堅＝炸彈進攻 6 關，全過送 Sledge 技能。
- 每關第一次過關：聲望 `LVRN=[200,300,500]`（依 tier）＋培養點數 `LVPT=[1,1,2]`，點數在過關橫幅讓玩家選給幹員一或二（沒選就給大廳展示中的那位）。進度存在 `ECO.lv[id]`（會跟雲端存檔走）。
- 關卡資料在 `LVL` 陣列，主角數值在 `LVHERO[cls]`。欄位：map、mission(hostage|bomb)、rounds、zone(出生區 index)、passive(防守方不行動，只會自動監視)、goal:'plant'(安裝就算過)、hero:'live'(主角倒下就失敗)、def(手動擺放的防守方 [op,x,y,fd])或 foes(交給 autoDefSetup)、allies。
- 主角用 `recruit_a_rifle` 暫時改 PROF/OPS（`lvHero`），離開時 `lvRestore()`。關卡對局 `G.lv` 存在時，最外層的 `finish` 包裝直接走 `lvFinish`，不會跑一般對戰的聲望、成就、培養幹員結算（也不會讓培養幹員陣亡重置）。包裝寫在主 script 最後面，新加的 finish 包裝要放在它之前。
- 目前只做了衝鋒兵 3 關（smg1–3），其他職業和兩個炸彈篇顯示「敬請期待」。新增職業時記得補 `LVHERO` 和 `CSK` 的職業技能。

## v163 底部分頁列順暢度
- 點分頁時先立刻把那顆標成選中，下一個畫面幀才真正切頁（`requestAnimationFrame` + `setTimeout`），手指放開就有反應。按鈕加了 `touch-action:manipulation`。
- 商店卡片改用 `opArtU(b)`（base64 立繪轉成快取的 blob URL，登入 3 秒後閒置時預先轉好），不再每次重畫都把幾 MB 的 base64 塞進 innerHTML。

## v164 選單頁效能
- 選單畫面（大廳、訓練、作戰檔案等，`body[data-scr=title]` 且 `#title` 顯示中）被 `.tbg` 完全蓋住，`tick3D` 現在直接跳過 3D 繪製（之前會在背後一直畫 5 個英雄模型，手機很耗效能）。
- 作戰檔案的頭像改用縮圖 `img/face_s/*.webp`（寬 160，約 12KB；原圖 `img/face/` 寬 360 保留給其他地方）。新增幹員頭像時記得兩個資料夾都放。

## v165
- 訓練任務簡報圖右上角的任務編號方框（MISSION-1、DEFENCE 等）已移除（吾主要求）。

## v166 訓練任務改版（吾主定案）
- 訓練頁先是三個大方塊：職前訓練、固若金湯、破門攻堅（`TRS.v`='cats'|'job'|'def'|'atk'，只記住目前分類）。
- 職前訓練：一頁 7 張職業卡＋新兵教學。每張卡是職業半身圖，切成三份按鈕（入門/進階/挑戰），按下跳出任務簡報小窗（`TRS.pk`＝關卡 id 或 'tu'），按「開始任務」才進關。不用分職業按鈕、不捲動。
- 職業卡用圖 `LVART`：狙擊用女圖、機槍用男圖（吾主指定）；衝鋒、重盾、散彈男，機動盾、步槍女。
- 固若金湯／破門攻堅：Castle、Sledge 大圖切 3×2 六格，關名在 `LVSET[k].ls`，目前都鎖著（敬請期待）。

## v167 六個職業的入門關
- 新增 hs1 堅守走廊、sh1 破障先鋒、sg1 開路先鋒、rf1 架槍守點、sn1 高處掩護、mg1 火力壓制；每個職業的入門關都能直接選（吾主：沒有哪個職業先）。主角能力值在 `LVHERO`。
- `lvStart` 期間 `Math.random` 換成以 `L.id`＋`L.seed` 為種子的亂數，所以炸彈點、人質、守衛位置每次都一樣；要換配置改 `seed`。銀行以外的地圖沒有固定炸彈點，會用 `randSites`（同樣吃種子）。
- `cluster:true` 把其他守衛擠到第一名守衛旁邊（散彈兵榴彈關用）。
- 可行性用尋路成本檢查過（主角每輪一次行動：移動＋奔跑），但都還沒真人試玩平衡。

## v168 讀取畫面
- 讀取畫面會等到 Google 登入狀態確定（`R6FB.settled()`），已登入的話再等雲端存檔讀完（`GA.busy`），最多多等 8 秒，所以淡出後直接是「歡迎」，不會先閃登入按鈕。這段等待算在讀取條的 90%→99%。
- 讀取條下方不寫「讀取中」，改輪播幹員趣味句（`LN`，中英日三語，依 `r6bg.profile` 的 lang），右邊顯示百分比。新增句子直接加進 `LN`。

## v169 遊戲內順暢度
- 讀取畫面期間 `window.__warm` 先把所有圖（幹員立繪 blob、作戰檔案頭像、職業立繪、地圖背景）載入並解碼，保留在 `__warm.keep`；接著在讀取畫面底下先建一次商店和培養幹員頁再藏起來。讀取畫面會等它完成（最多 15 秒），進度算在讀取條 90%→99%。新增常用圖片時，把網址加進 `__warm` 的清單。
- 重盾、機動盾職業立繪從 1–2.4 MB 的 PNG 改成 900 高的 webp（約 60–160 KB）。
- 底部分頁切換時（`gnavGo`）關閉商店或培養幹員頁不再先重畫大廳（`GNSW`），避免切一次頁畫兩次。
- 讀取文字每次都隨機挑一句，不會連續重複。

## v170 底部分頁卡死修正
- 手機底部分頁的按鈕原本用了和大廳導覽一樣的 id（t-lib、t-cop…），`renderTitle` 裡的 `go('t-lib',…)` 會把底部按鈕的點擊換成大廳版本，結果從商店點作戰檔案時商店不會關、畫面卡在商店。底部分頁按鈕現在只用 `data-gn`，不要再給它們 id。
- 用底部分頁切換時，商店／培養幹員頁直接關掉，不播淡出動畫（`GNSW`）。

## v171
- 職前訓練：新手教學卡改用女新兵半身（`COPART[0]`），衝鋒兵卡的圖縮小（`.trnCd[data-w=smg]`，蹲姿顯得比別人大）。

## v172 介面音效（真實錄音）
- `snd/*.mp3`：Kenney Interface Sounds（CC0），對照表在 `snd/CREDITS.txt`。SFX 一開始就抓檔，玩家第一次點擊（音訊解鎖）後解碼；沒解碼完會退回原本的合成音。
- 點任何按鈕會依按鈕種類自動選音：分頁類 `tab`、返回/關閉 `back`、主要按鈕 `ok`、訓練關卡格 `open`、其他 `tap`（規則在 SFX 底部的 pointerdown）。購買幹員/技能 `SFX.buy()`，培養幹員加減點 `SFX.click()`（`tick`）。音量在 `SMP`。
- 下一步：戰場音效（腳步、槍聲、破牆、道具）也換成錄音素材。

## v173
- 入門關（`L.t===0`）沒有戰爭迷霧：`noFog()` 讓玩家一直看得到守衛（煙霧仍會遮），迷霧遮罩不畫，守衛開場就現身、沒有誘餌。
- 作戰檔案圖鑑不列新兵（recruit_*），總數變 60。
- 手機底部分頁按鈕：蓋掉全域 `button:hover` 的白邊和左側白色內陰影，點的時候不再閃白線。

## v174
- 訓練關卡（lvStart）進場鏡頭：`lvIntroCam(hero)` 從主角正面低角度特寫（半徑 2.3、仰角 .16）開始，繞一圈多並拉高，目標點從主角滑到棋盤中心，最後停在 `setView('top')` 的俯視位置。
- 透過 `R3.intro` 的 `ta`（起始目標）與 `r0`（起始半徑）欄位擴充 introStep；`lock:1` 讓過場中其他 flyTo 不打斷，使用者拖曳仍可中斷。

## v175
- 玩家設定面板 `.psettings` z-index 70 → 130，蓋在底部選單 #gnav（125）之上，手機上最下面的設定不再被擋。
- 音效解鎖：iOS 的觸控 pointerdown/touchstart 不算使用者手勢，AudioContext 一直是 suspended。改成 touchend/pointerup/click 也會呼叫 init()，並在手勢內播一個 1 樣本的靜音 buffer；回到前景時重新 resume（處理 interrupted）。
- iPhone 靜音開關打開時 Web Audio 本來就不會出聲。

## v176
- 介面音效換成戰術感的機械聲（保險、卡榫、槍機、皮套、無線電雜訊），來源仍是 Kenney CC0（UI/RPG/Impact/Sci-Fi Audio），疊加合成低頻悶響，細節見 snd/CREDITS.txt。檔名沒變，fetch 加 `?v=176` 避開快取。
- Kenney 檔案可從 media.githubusercontent.com/media/series-ai/jam-ready-assets/HEAD/kenney-*/audio/Audio/*.ogg 取得（raw 是 LFS 指標）。

## v177
- 底部選單切換時（gnavGo 的 closeAll）一併移除成就/好友面板 #achp（z-index 90 在 #gnav 下方，原本切頁後成就面板還蓋在畫面上）。

## v178 Foley 音效與音樂（使用者桌面 Foley 資料夾）
- snd/fx：返回 back、點擊對戰 battle（#t-rank/#t-pve/#t-board/#t-lvgo/.trnGo）、部署人員 deploy1-3（setup 放幹員）、狙擊 sniper（w==='sn' 射擊）、盾牌 shield（w 為 sh/hs）、手榴彈 nade_pin/nade_hit、爆炸 boom1/2（SFX.boom 優先用錄音）、燃燒 fire（ignite/goyoBurn）、封門窗 barricade、軟牆 wall（destroyCell 依格子種類）、攝影機 camera（doDestroy 摧毀道具）。
- snd/mus：MUS 模組用單一 <audio>：大廳 lobby1-5 隨機輪播；SCREEN 為 queue/wait/find 時 queue；MF 選角與 setup 階段 prep；訓練關卡與教學 mission；一般對戰 play 階段仍用合成緊張配樂。音樂開關沿用 SFX.mOn。

## v179
- 線上對戰帶培養幹員：鎖定陣容時把自己的培養幹員數值打包成 snapshot（copSnap → pick.cop），host 合併雙方後在 addTeams 套用（COPNET → copApplySnap，存在 G.copNet 讓 guest 在 netApply 時也套用）；mkUnit 看到 PROF.copU 就直接套用單位欄位。排隊 30 秒後的電腦對手（rankBotGo）也一樣。
- 護送人質改成跟封門一樣的浮動按鈕 #escBtn（綠色），只有站在人質旁邊、還能做目標行動時才出現；側欄只在教學（G.tut2）保留。
- opArt 對 recruit 卡：訓練關卡顯示該職業的圖（lvArt），對手的培養幹員顯示對手職業圖，不再借用自己的培養幹員圖。

## v180
- 成就面板 #achp z-index 90 → 130，蓋在底部選單上，不再被切掉。
- 任務頁：返回鍵拿掉，改成右上角 X（.tkX，沿用 id t-back）；手機上面板固定在頂列（頭像、圖示、在線人數）下方、底部選單上方，列距縮小，iPhone 也一頁放得下。
- 手機大廳左側拿掉「訓練任務」（底部選單已有訓練）；活動方塊改用 img/ui/event.webp，圖上壓「準備中」。

## v181
- 培養幹員取名（#cpNm）：注音/拼音輸入法組字中（compositionstart～compositionend、isComposing、keyCode 229）不計字數也不截斷，選字完成後才套用 12 寬度上限（中文字算 2）；組字中按 Enter 不會送出。

## v182
- 教學最後一步「作戰檔案」的目標改成 `#gnav [data-gn=lib],#t-lib`（手機大廳已經沒有 #t-lib，原本整個畫面被遮住點不到）。
- 教學中（G.tut2）鏡頭不再旋轉：aimCam/followCam 固定朝北（與 setView('angle') 同方向）、仰角改 70° 比較接近俯視，只會平移；射擊特寫在教學裡關閉。

## v183
- 結束行動：行動點和移動點都用完時自動朝面向（u.fd）監視並結束（owFinish），不再強制選箭頭。教學遊戲階段（TU.ph==='game'）維持舊流程。
- 新浮動按鈕（左下，在封門/護送/掃描位置上方疊放，間隔 70px）：「完成」#doneBtn（目前啟動中的幹員，朝面向監視後結束）；「轉向」#turnBtn（自己任何一名在場幹員都可用，包含已行動完、沒行動點的；監視中的幹員轉向會一起改監視方向 owd）。
- 右側行動列拿掉「轉向」「監視」（教學遊戲階段仍保留）。

## v184
- 浮動「轉向」只給目前啟動中的幹員、或本回合已經行動過的幹員（u.activated）；還沒動的幹員不能免費轉向。

## v185
- 底部選單切換（gnavGo closeAll）會一併關掉玩法說明 #manual、規則書 #rbook、幹員圖鑑 #opsel，在規則頁點「大廳」可以回去。
- 成就面板 .bscroll 加 overflow-x:hidden、touch-action:pan-y，只能上下捲，不會左右晃。

## v186
- 作戰檔案幹員圖鑑：篩選「已擁有」改成「未擁有」（LIBF='not'）；未擁有的頭像灰階（brightness .35 → .7，看得清楚）；全部擁有時顯示「全部幹員都已擁有」。

## v187
- 新手教學選陣營/任務/地圖時（TU.ph==='pre'），防守方、炸彈任務、銀行以外的地圖都停用並變灰（.tuOff），只能照教學選。

## v188
- 底部選單（手機 #gnav、桌機 .lobNav）「幹員」改名「培養」。
- 新手教學結尾（TU_POST）拿掉作戰檔案/規則：改成點「培養」→ 介紹培養幹員 → 說明依培養方向可轉職成職業兵種（桌機在這步按下一步會關掉 #cop）→ 點「訓練」→「自主訓練」結束教學。

## v189
- 關螢幕或切換 App（visibilitychange hidden / pagehide / freeze）時，背景音樂立刻暫停（不淡出，背景計時器會被節流），AudioContext 也 suspend；回來時再恢復。

## v195 培養幹員不能靠退出逃避陣亡＋撤離
- 開打（`G.phase==='play'`，非教學、非訓練關卡）時，自己的培養幹員（`myCopU()`，合作時只看自己的）被鎖成出戰中：`ECO.copOut={i,gen,nm,gid,t0,t,safe?}`（跟雲端存檔走，每 90 秒更新 `t`）。`gid` 單機是 `G._gid`、線上是 `'n'+NET.code`（`copGid`）。每 2 秒 `copBeat` 把心跳寫進 localStorage `r6bg.copRc`（`t`、單機在自己回合時的 `netSer()` 快照 `snap`、線上的房間資訊 `net`、幹員倒下 `dead`）。`finish` → `copEnd` 會 `copUnlock()`。
- 按「離開」（`homeGo`）會提醒「離開的話，培養幹員也算陣亡」，確定就 `copDie`（進學長姐，`q` 記原因，名冊顯示「陣亡 · 中途離開」）。已撤離的幹員離開不會死（`copEnd([])` 算存活）。
- 關網頁／斷線：回到選單時 `copRecover` 檢查鎖：心跳 3 分鐘內（`COPRC_MS`）跳 `#copRc`「對戰中斷」倒數，可「回到對戰」（`copResume`：單機用快照還原並在電腦回合時接著 `runAI`；線上重新 `netInit`、讀 `games/<code>` 後 `netApply`＋`netSubscribe`），或放棄。逾時、快照沒有、或斷線前已倒下就陣亡（`copDieDlg`）。別台裝置上的鎖沒有本機心跳，雲端 `t` 超過 5 分鐘才判死。開新對戰時若還有舊鎖，舊的直接判死。
- 撤離（`#evacBtn`，紫色 #a56bff，位置同封門，若封門/護送/掃描在就往上疊一格）：只有自己的培養幹員；花 1 行動（`obj`）開始（`evacStart`：`u.evac`、借用 `u.defusing` 讓他不能動、不自動掩護），撐過敵方下一個階段，在 `endPhase` 裡 `evacPhaseEnd` 把他移出棋盤（`u.evacd`、`alive=false`、`x=-1`），`fxEv({k:'evac'})` 播 `evacBeam`（紫色光柱從地面往上越長越快、光條往上竄、角色變細變透明消失，`SFX.evac`）。`copEnd` 把 `evacd` 當存活。頭像列顯示 `.ob.evac`。測試 stub：`tests/borrowed-skill-progress.cjs`、`tests/defuser-victory.cjs`。

## v200 線上同步加速＋共用計時
- `netPush` 把 `netSer()` 用 `CompressionStream('gzip')`＋base64 壓成 `'z1:'…`（`netZip`，約 150KB→3KB），走 `NET.zq` 依序寫；收端 `netRecv` 先 `netUnzip` 再交給 `netOnGame`（`NET.rq` 依序、解完再比 `seq`）。沒有 `z1:` 前綴的照舊收。`copResume` 讀檔也要先 `netUnzip`。
- `games/<code>` 的 merge 寫入改用訂閱快取 `NET.doc` 合併後 `set`，不再先讀 retained（省 ≥250ms）。`netDirty` 延遲 350→150ms（交棒/結束 40ms）。
- 線上計時：`startPhase` 寫 `G.clkEnd=Date.now()+PHT`、`G.clkBy=NET.me`；每 200ms 以 `clkNow(G.clkBy)` 算剩餘，`NET.off`（對方時鐘−自己，取 `d.ts-Date.now()` 的最大值）校正。切頁/背景不再暫停、擲骰也不停。回到前景（dt>3s）先等 2.5s（`NET.hold`）讓新狀態進來。
- `netStall`：對方階段時間到又 8 秒沒動靜，等待方替他 `endPhase`（PvP）；合作仍走 `coopStall`（也改成 8 秒）。

## v201 新舊版相容
- `NETV=2`：只有雙方都宣告 ≥2 才壓縮（`NET.zip`）。合作看隊伍文件 `ptMe().nv`（`PT.mate.nv`，舊版會跳提醒），PvP 看 `games/` 的 `hostNv`/`guestNv`。改連線格式時要升 `NETV`，並保留舊格式的收發。
- 合作的 `games/<pid>` 會跨場重用：`NET.since=PT.t0`（隊長時鐘），`netRecv` 丟掉 `ts` 比它早的文件。

## v202 WebRTC 直連
- `netSubscribe` 會呼叫 `rtcStart(code)`：host 建 DataChannel、等 ICE 收完（最多 2.5s）把完整 SDP 寫到 `rtc/<code>/o`（`sid`），guest 訂閱後回答到 `rtc/<code>/a`。看到新的 `sid` guest 會整個重建。STUN 用 Google／Cloudflare，沒有 TURN。
- `netPush` 有 `NET.dc` 就先從直連送 `{code,seq,by,state,ts}`，同時照寫 `games/<code>`（備援、斷線回復用）；收端都走 `netRecv`，重複的靠 `seq` 擋掉。直連時 `netDirty` 延遲 40ms（交棒 10ms）。`netLeave` 會 `rtcClose()`。

## v203 爆炸卡頓
- 場景裡固定有一盞 `R3.fxL` 點光源（平常亮度 0）。爆炸特效用 `fxLight(色,距離,衰減,x,y,z)` 借用它，**不要再 `new PointLight` 加進場景**：光源數一變，three.js 會把地圖上所有材質重新編譯（約 28 個 shader），破牆／手榴彈時手機會卡一兩秒。
- `floorCanvas` 的地板花紋（`buildTex` + PBR 圖樣）以格子大小快取在 `FTEX`，之後每次破牆重建地圖從 ~180ms 降到 ~30ms；它也會還原 2D 用的 `TEX/TEXKEY`。

## v204 4v4 合作選角改版
- `cpRender` 改成 `#cpk.cq`：grid areas `top / L(兩人隊伍) C(幹員/裝備分頁) M(地圖) I(幹員資訊 wzOpDetail) / B`；≤860px 改成直排（`order`），底部按鈕固定。點幹員格只會切換資訊，按資訊卡的「加入我的小隊」才會選。地圖用 `mapPlan(k)`（平面圖＋房間名稱，不畫炸彈點）。
- 裝備：`PT.gear`／`PT.mateGear`（每人 2 個，存在 pt 文件的 `gear`）。開局時 `G.cinv={h,g}`，`G[k]` 是全隊合計。玩家這邊的裝備數量和消耗一律用 `gq(u,k)`／`gdec(u,k)`（電腦方的單位和非合作模式會回到 `G[k]`）。
- 炸彈點：隊長按下開始選角時，`preSites(map)` 先抽好房間存進 `PT.cfg.sites`；`cpLaunch` 用 `FORCESITES` 讓 `randSites` 選同一組。防守方在選角畫面看得到（`cpSites`），進攻方顯示「目標未知」。
- 部署輪流進行：`G.depBy` 依序是 'h'→'g'→'go'。`coopOwner()` 在部署階段回傳 `depBy`，`unplaced()` 只算輪到的人的幹員，`coopDepNext` 負責交棒；輪到 'go' 時由隊長執行 `startPlay`（`coopAfterApply`）。部署時不能選隊友的幹員。

## v206 技能說明表格
- 幹員道具／職業技能／職業特性的名稱與說明可以用表格改：`data/skills.csv`（欄位看表頭 `id`、`技能名稱`、`技能說明`；空白格＝用程式內建文字）。若 `SKILL_SHEET` 填了 Google 試算表「發布到網路」的 CSV 網址，就優先讀它，讀不到才讀 repo 的 CSV。
- 開頁時先套用 localStorage `r6skills` 的上一份表格，再非同步抓最新的（`skApply`）。寫入目標：`GDX[id][0]`／`OPS.gd`（已實作）、`OPC.zh.x`（未實作，會自動加【尚未實作】）、`OPS.pd`（Rook、Tachanka 被動）、`CSK[k].n/d`、`WPN[k].fx`（id 寫成 `trait_k`）。只改和內建不同的格子；表格移除某列時會還原內建。
- 改程式內的技能文字後，記得同步更新 `data/skills.csv`，不然表格會把它蓋回去。

## v207 成就表格
- 成就的圖示、名稱、條件文字也可以用表格改：`data/achievements.csv`（表頭 `id`、`分類`、`圖示`、`成就名稱`、`達成條件`；`分類` 只是給人看的），或填 `ACH_SHEET`（Google 試算表發布 CSV）。`achApply` 直接改 `ACHM[id]` 的 `ic/n/d`；達成門檻 `goal` 和判定不在表格裡。localStorage 鍵 `r6ach`。載入共用 `tblLoad(key,urls,apply)`。
- 英日文翻譯（`I18X`）是用中文原文當鍵，表格改過的中文在英日文介面會顯示中文。新增或改程式內成就文字時同步更新 CSV。

## v209 骰面子彈（commit 標成 v208，和訓練選單的 v208 #125 同時上線）
- 3D 射擊骰的點數圖示從準星改成子彈（`dieBullet`，在 `dieFace` 裡）：1 點＝一顆斜放 45°、2 點＝兩顆直立、3 點＝三顆直立；0 點仍是「—」。深色剪影加骰子顏色的接縫。手榴彈骰（`grenade`）維持手榴彈圖示。2D 結果列的小方塊仍顯示數字。

## v210 成就改版（使用者的成就表）
- 73 個成就的名稱、條件、分類照使用者的表更新（`ACH` 與 `data/achievements.csv` 同步）；分類：刁鑽＝`x:1`，長期目標＝有 `goal` 且沒 `x`。`main` 改長期目標（`goal:20,k:'mainN'`＝同一幹員最多出場數），`opsAll` 的門檻是 `OPSN`（所有非新進人員幹員的 base 數），`hunter` 改成解鎖 10 個其他成就後打開成就頁（`k:'achN'`），`hk3` 改計 `c.hkS`（無傷救出人質的勝場）。
- 新追蹤：`G._rl` 我方對敵射擊的擲骰總和與是否擊殺（`shootUnit`）、`G._fd` 我方傷到隊友、`G._gt` 我方用過的道具種類。用在 sharp、storm、zero、zen、spray、ff3、retreat、gad20、ff。
- 救出人質的判定看 `G.why` 是否「人質已安全撤離」；任務結算（tourist）看「人質已安全撤離／拆彈器／炸彈已被拆除」；thenwhat＝防守方以「拆彈器已被破壞」獲勝且進攻方仍有人活著。中途離開不再給 retreat。lose5 要在累計 5 敗後贏一場。
- 圖示：使用者要改成圖片（表裡寫 `<id>.png`），圖片還沒給，暫時仍用 emoji。

## v211 移除 Flores 與 Thunderbird
- 使用者要求把這兩名幹員拿掉：`OPCARDS`、`data/skills.csv`、技能說明、`GT`/`GA`/AI/3D 外觀、`SCRIPTED`/`NOBTN`/`SETUPOPS`、`GSH` 都刪了；`PAIDCORE` 改成空集合。`opsAll` 門檻 `OPSN` 自動少 2。
- 圖片檔（`img/*/flores.webp`、`thunderbird.webp`）和 `OPICONS`/`AIMM`/`FACEM`/`I18X` 裡的舊鍵保留，避免玩家舊頭像失效；不影響遊戲。
## v212 成就徽章圖片
- 73 張金屬徽章（使用者給的 `achievement-icons-metal-v1.zip`，1254px PNG）去邊、縮成 256px webp 放 `img/ach/<id>.webp`（共約 1.1 MB）。`ACHIMG` 列出有圖的 id；**沒有圖的成就會從 `ACH` 移除**（使用者指定）。新增成就時要一起放圖並加進 `ACHIMG`。
- `achIc(a,px)` 回傳圖片（沒圖才用 emoji）：任務結束頁「成就達成」、解鎖提示、成就頁詳情都用它；成就頁的徽章 `achBadge` 有圖時直接用圖（未解鎖沿用 `.bdS` 灰階）。
- `data/achievements.csv` 的「圖示」欄寫 `<id>.png` 只是對照用；`achApply` 遇到檔名會略過，不會把檔名當文字顯示。

## v213 移除閃電骰
- 使用者要求閃電骰完全移除：卡片骰組的 `*` 不再轉小寫（`ensureOp`），`PROF` 內建骰組全部轉大寫，`shotPool` 一律 `toUpperCase()`，有掩護時不再拿掉任何骰子（只扣掩護點數）。幹員卡 `hexDice` 不畫閃電、詳情頁拿掉閃電骰說明、新手教學 Ash 射擊說明（中英日）改掉閃電敘述。原版規則全文（`rulesmd`）沒動。

## v214 套用使用者的新技能表
- `data/skills.csv` 換成使用者的新表（多了血量、骰組、次數等欄，載入器只讀 id／技能名稱／技能說明）；說明欄的換行在 `skApply` 轉成 `<br>`。
- 數值：Finka 中距離骰改 [O,R,R]；Thermite 次數 3、Lion 2、Iana 2。
- Sledge 大錘不花行動點、可連續使用、不再附贈射擊（`useGadget` 對 sledge 不扣次數也不 `useAct`）。
- Fuze 集束炸彈每個目標 2 顆手榴彈骰；Doc 回 3 血、2 次；Oryx 撞牆後 +2 移動；Wamai Mag-NET 攔截一次就消失；Gridlock 尖刺只停止移動、不結束啟動。
- Finka 不再自動救人（`finkaSave` 直接回傳 false）；技能隨時可用，就算大家都滿血。
- Iana 拿掉被動（不再免標記、不再讓射她的人少一顆骰），改成 Gemini 分身：`GT.iana` 是 5 步內可走的格子，`ianaClone` 沿路走，120°／10 格視野看到的隱藏敵人會現身（不標記），碰到掩護射擊的敵人就被打掉（用掉那名敵人的掩護射擊）。

## v216 遊戲內規則頁換成使用者重寫的新手玩法
- `#manual` 的內容（分頁 `#mtabs` 與 `#sheetbody`）換成使用者提供的「新手玩法」全文，共 9 節加開頭的三件事，分頁改成 10 個（`m-start`、`m-win`、`m-turn`、`m-setup`、`m-play`、`m-fire`、`m-hit`、`m-mark`、`m-acts`、`m-ui`），大廳入口改寫「9 個章節」。
- 配圖都用遊戲裡現成的東西：回合列用 `.tracker` 的樣式重畫一份（`.rqTrk`），菱形用 `.rqDia`，行動按鈕與道具用 `data-ua`／`data-eq`（`openManual` 會填圖），骰面用 `[data-die]`，在 `openManual` 裡用 `dieFace()` 畫出六個面（`data-g` 是手榴彈骰）。
- 和使用者原文不同的地方（都是照遊戲實際規則修正）：監視是前方 120° 扇形，不是半圓；共享視野射擊仍需射手與目標之間沒有牆或煙霧擋住；每次啟動只能射擊一次；座標範圍依地圖而定；手榴彈骰列的是破片手榴彈的 1、1、1、2、2、2（Fuze 的集束炸彈骰是 0、1、1、2、2、3）。
- 英文、日文介面的規則頁還沒有新版翻譯，切換語言時這頁會顯示中文。

## v217 機槍兵的免費黃骰真的會擲
- 培養頁和轉職框一直寫機槍兵「三段各多 1 顆免費黃骰」，但 `copDice` 原本直接回傳 `c.d`，實際擲骰沒有這顆。現在 `copDice` 對 `w==='mg'` 每段多接一顆 `Y`：對戰（`copPrep` 的 `PROF.d`）、線上快照、訓練關主角（`lvHero`）、選角卡、平均值與評分都會算進去。
- 這顆骰不算在每段 4 顆、合計 10 顆的上限內（`copSpent`、`bMax`、`dTot` 仍只看 `c.d`）。機槍兵特性文字改成說明這件事。
## v218 共享視野可隔牆射擊、手榴彈骰統一
- `shootables0` 的共享視野分支（v192）改用 `los(...,true)`：隊友／無人機／攝影機看得到、在射程內的敵人，可以隔著軟牆、路障射擊（承重牆、加固牆仍擋），穿過的牆照樣用 `thruWall` 算掩護。
- `GRENADE_DIE` 改成 `[0,1,1,2,2,3]`，破片手榴彈和 Fuze 集束炸彈用同一種骰面。
- 規則頁拿掉座標說明；鐵牆圖示用遊戲裡的加固牆貼圖 `WALLIMG_SRC.reinf`（`openManual` 填入）。

## v219 規則頁微調
- 「讓我看看規則怎麼說」成就改成規則頁捲到最底才給（`#manual` 上的 scroll 監聽，`openManual.rd` 只綁一次），不再一打開就給。
- 規則頁：拿掉「新手玩法」標題和「以下介紹通用玩法…」那句，大標前的圖示全部拿掉；視野扇形圖示的弧線半徑改成 27，上半不再被切掉；回合段的說明文字改放在回合列下方（`.rqShow.col`）。

## v220 幹員資訊頁精簡、技能說明統一格式
- `data/skills.csv` 所有幹員與職業技能的說明改成三行：「次數：…／距離：…／效果：…」（職業特性不動），刪掉判定、結算等細節。
- 幹員資訊頁（`renderOpSelect` 的 `.osG`）：只顯示技能名稱和 `skGet(id).d`（不再有「遊戲版效果：」字樣），拿掉英文名稱、使用次數那行、白色的原版卡片文字和「顯示英文原文」按鈕；能力值拿掉破壞力和裝置次數；攜帶裝備不再寫卡片次數。

## v221 軟牆變薄、窗戶規則
- 軟牆 3D 厚度 .3 → .18，2D 也同比例變薄（`drawWallShadow`、軟牆 `armRects`）。顏色不變。
- `winOpen(c)`：窗戶格已經沒有路障（被破壞或部署時拆掉）。破壞窗戶路障後 `buildFrame` 會保留窗台（矮牆），部署時拆掉的窗戶也一樣。
- 射擊穿過開著的窗戶算 1 點掩護（`protection`）。
- 窗戶可以穿過但不能停：`reach` 把窗戶格標成 `pass`；`step` 進窗戶格時，剩餘移動點至少要比進入成本多 1，不然不進（AI 的路徑行走也加了同樣的條件，避免卡死迴圈）。Amaru 的鉤爪（v222 起）飛到窗戶後直接落到窗內相鄰的空格，不停在窗戶上；窗內沒有空格才留在窗戶格。
- 翻窗動作：幹員在窗戶格時，`f.vault` 讓模型抬高並側傾（`rotation.z`），玩家看得到的移動會在窗戶格多停 260ms。
- 規則頁補上「窗戶可以翻過去但不能停」和掩護表的「穿過窗戶 −1」。

## v223 Iana 分身會標記
- `ianaClone` 看到的敵人除了現身，也會被標記（`e.spotted=1`，`NOLOC` 的幹員例外），技能表說明同步改成「看到的敵人會現身並被標記」。

## v224 Capitão 火燒兩回合、資訊頁拿掉盒別
- `ignite(x,y,by,life=2)` 多了 `life` 參數；Capitão 的燃燒箭用 8（8 個階段＝2 回合），其他起火來源不變。說明改成「持續 2 回合」。
- 幹員資訊頁拿掉 `osBatch`（核心盒、第幾年這類盒別標籤）。

## v225 配對成功過場改成無人機 HUD
- 配對成功到選角前的過場改成跟排隊畫面 `#dq` 同一套無人機夜視 HUD（`.mflow.mh`，`mfHud` 建外框：夜視地圖底、掃描線、四角框、左上狀態字、右上 REC 計時）。`mfVs`：先紅色準星「發現對手」0.9 秒，再左右兩張檔案卡（`mfCard`：左邊自己 FRIENDLY、右邊對手 HOSTILE 有紅色鎖定準星與 LOCKED，框線顏色依陣營），中間 VS，下方 30 格綠色讀取條。角色圖原始只有 360px 寬，卡片最寬 330px 不放大避免糊。`mfSlot` 改成監視器切鏡頭：夜視畫面在各地圖間越切越慢，停在 `MF.mk` 時轉成彩色、金框 LOCKED，下方顯示地圖、任務、你是哪方，1.9 秒後進 `mfPick`（會拿掉 `.mh`）。地圖大圖 `mfMapImg`：銀行、俱樂部會所、領事館用新的 `img/map/<k>_hd.webp`（1920×1080，從原始 JPG 重壓），咖啡館沒有高解析原圖仍用 `kafe.webp`。

## v226 任務圖示不壓扁
- `.mfMi>img` 加 `object-fit:contain`：炸彈圖是 160×320 直式，原本被硬撐成正方形，人質圖也一樣。

## v227 人質改成 3D 模型
- 棋盤上的人質從紙板立牌（`standee('hostageFig')`）改成 3D 公仔 `makeHostageFig()`：跪姿、橄欖綠蒙眼布、銀色膠帶封嘴、黑長髮（後面一片 + 兩側垂到胸前）、髒污白色長袖短版上衣、深藍破洞內搭褲、白球鞋、雙手反綁在背後（麻繩）。衣服貼圖由 `hostTex('top'|'legs')` 用 canvas 畫。模型建一次放在 `R3.hostFig`，`hostage3D` 每次 `clone()`，轉向鏡頭；被帶著走時（`h.by`）縮成 .55 倍、不畫黃色六角框。
- 任務標籤、配對過場、選任務畫面用的 `GIMG.hostageFig`（`WZI.hostage`）換成這個 3D 模型的渲染圖（340×714，去掉底座）。舊的照片已移除。

## v228 視線內動靜強制特寫
- 牆或門（路障）被破壞時（`destroyCell` → `fxEv({k:'wall'})` → `fxPlay`），`evCamQ` 判斷：玩家這方看得到那一格（`visCells(G.player)` 含幹員扇形、攝影機、無人機；該格或旁邊的地板格亮著），而且是對手造成、或自己造成但在畫面外，就把鏡頭飛到那裡（`evCam`，60 毫秒內的多格合併成中心點），約 1 秒後飛回原視角。
- 特寫期間其他 `flyTo` 不會打斷，會記在 `R3.evc.pend`，結束時改飛去那裡；射擊／捕獸夾特寫開始時用 `evCamOff()` 取回原視角當 `cineSave`。教學（`G.tut2`）不觸發。`fxEv` 事件加上 `ts`，連線重連時超過 15 秒的舊事件不觸發。
- 注意：`edgeAlert` 檢查的 `SCREEN!=='game'` 永遠成立（`SCREEN` 不會是 'game'），螢幕邊緣紅光目前其實不會出現；遊戲畫面要用 `document.body.dataset.scr==='game'` 判斷。

## v229 回合開始鏡頭、射擊特寫看得到人
- `turnCam()`：輪到自己這方的新階段（`tick3D` 比對 `R3.turnKey`＝`round:phaseIdx`），等射擊／捕獸夾特寫、v228 動靜特寫、`.sintro` 都結束後（`R3.turnPend`），鏡頭飛到一名還能行動的幹員（`unspent`，合作模式只挑自己的；優先離看得到的敵人最近，已選的幹員優先），保持目前羅盤方向、仰角 52°，距離依畫面寬高與面板遮住的部分算到周圍半徑約 6.3 格都在畫面內（手機會拉得比較遠，霧也跟著推遠）。部署結束第一個階段仍由 `playCam` 處理，教學不觸發。
- 射擊特寫原本「看不到人」的原因：第一人稱（預設）本來就把開槍者模型藏起來；隔牆射擊時被打穿的軟牆／路障刻意保留不透明（`keep`），鏡頭只看到牆；戰爭迷霧看不到的單位在特寫時也不畫；`cineClear` 只淡出靜態牆與家具，部署盾牌等道具（`R3.dynG`）會擋住。
- 修正：拿掉 `keep`，打穿的牆也淡成半透明；`cineClear` 加上 `R3.dynG`；特寫期間 `R3.cineShow` 讓開槍者與目標一定畫出來；`R3.cineClr` 記住淡出參數，特寫中牆被打出洞重建靜態場景時再淡一次；`shotCamEnd` 結束時立刻 `update3D()`，開槍者不會等到下次重繪才出現。

## v230 電腦版射擊特寫目標卡不壓面板
- `shotIntro` 的目標角色卡（`.siT`）：右側面板在畫面右半時，卡片右緣對齊面板左邊 −8px（原本貼齊視窗右邊、壓在面板上）。手機（面板在下方）不變。

## v231 選玩法畫面的人質用回原圖
- `GIMG.hostageFig` 換回原本的人質照片（340×628），選任務、任務標籤、配對過場這些 2D 畫面都用原圖；只有進遊戲後棋盤上的人質是 3D 模型（`makeHostageFig`，不讀這張圖）。

## v233 職業技能圖
- 在 v232 基礎上，七職業 `WPN[w].ic` 改用使用者指定的原圖 `img/ui/class-skills-v233.jpg`，`CLASS_ART_BOX` 以 SVG 視窗分別顯示徽章、排除圖下文字；技能收藏、戰鬥技能按鈕與轉職視窗共用。技能數值與規則未改。
- 檢查：`node tests/class-icons.cjs`；`tests/class-icons.html` 提供原圖裁切與 40px 小尺寸預覽。

## v236 監視、轉向、屋外現形與進攻 AI
- `riposte` 不再要求 `_actMoved`；動作完成即可觸發。移動參數仍獨立，衝鋒兵鎖骰被動仍只對移動反應生效。補上玩家／AI 奔跑、AI 安裝拆彈器與拆捕獸夾的 `afterAct`。
- `flowBtnUpd` 讓未啟動的己方幹員也可以免費轉向，不必先移動。
- `defenderOutside` 讓屋外防守方可見並解除隱藏；煙霧仍優先遮蔽。`outsideCam` 在進攻方觀看敵方階段時跟隨屋外行動者，階段結束恢復 `enemyView` 保存的原視角；射擊特寫期間延後還原，避免互搶。
- `aiAttacker` 每次啟動固定威脅圖並沿已選路線推進；任務狀態改變才重新選路，不再追著隊長往返。進屋即略過入口集合點；隊友佔格改尋路繞行；有 1 行動也可奔跑。人質局找不到路不再誤轉向炸彈點。
- 回歸測試：`tests/combat-flow-v236.cjs`、`tests/movement-intel.cjs`、`tests/smoke-vision.cjs`、`tests/class-skill-slots.cjs`。

## v237 排行榜
- `boardHTML` 改成固定外框、兩分類按鈕、上下捲動前 50 名與常駐我的排名。前三名人物層與文字層分離，第一名人物最前、所有名次文字在人物之上。
- `board/<uid>_<slot>` 補 `i/w/dead:false`；陣亡名冊同步到 `board/<uid>_fallen_<ts>_<slot>`（`dead:true`）。所屬玩家用 `meName()`，不可把 `ECO.alum[].by`（擊殺者）當玩家。舊玩家要進新版才補圖片與陣亡記錄；舊資料沒有職業時用新兵圖。
- `lbRows()` 預設現役，保持大廳前三名行為。`lbMyRank(tab)` 在完整排行找自己的最高名次，不受 50 名上限影響。`tests/leaderboard.cjs` 為邏輯測試，`tests/leaderboard.html` 為不連雲端的虛構資料 UI 測試。

## v238 護盾翻越
- 部署護盾與 Goyo 燃燒盾可翻越：`vaultAt` 共用翻窗抬身側傾姿勢與 260ms 停留，進入耗 2 移動點並預留落地一步，不能選護盾格當終點。玩家與 AI 路徑都支援，無人機規則不變。
- Goyo 不再因敵人靠近自動引燃，破壞／爆炸引燃照舊。`tests/shield-vault.cjs` 覆蓋兩種盾、落地點數、AI 尋路及姿勢旗標。

## v239 射線掩護
- `protection` 改用 `segCells` 精確格線（排除端點與只擦角的格子），刪除鄰格牆壁的額外 1 點掩護。站在 `obst && stand` 的目標不享有家具掩護，穿牆、窗框、部署盾牌與角色盾牌效果不變。
- `tests/cover-ray.cjs` 驗證射線外鄰牆、站桌上、家具與牆疊加、窗框、盾牌朝向。規則頁同步更新。
