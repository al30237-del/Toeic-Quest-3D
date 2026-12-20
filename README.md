# TOEIC QUEST 英語冒險者 3D
## 開始冒險
解壓縮後以 Chrome 或 Edge 開啟 index.html。保留資料夾結構即可離線遊玩。單檔版已包含相同的程式、圖像與引擎。3D 需要 WebGL，瀏覽器停用圖形加速時可由下方地圖進入平面答題。聽力由作業系統語音提供，可改文字題。

選角色、輸入暱稱，再按「開始冒險」。3.0 的新手村「星語村」是可以自由探索的立體村莊：

- 移動：WASD／方向鍵，Shift 奔跑；手機用左下搖桿；也可以直接點地面，角色會自動尋路。
- 鏡頭：拖曳畫面旋轉、滾輪或雙指縮放；「視角」每次轉 45 度，「定位」回到起點；「🔊」切換音樂與音效。
- 互動：靠近村民、寶箱、告示板或訓練木樁時，畫面會出現互動按鈕，按 E（或點按鈕）即可。頭上有「!」的村民有新委託，「?」代表可以回報。
- 對話：英文台詞附中文與 🔊 發音。有些委託是英翻中、中翻英或聽力小測驗，答錯的單字一樣會進錯題本。
- 任務：右側任務欄顯示進度，小地圖標示村民、寶箱與水晶。完成委託可得經驗、金幣，皮皮的委託還會送你裝備。
- 寶箱：村裡有 5 個寶箱，每個只能開一次；黃金寶箱需要完成村長的委託。
- 單字水晶：走到金色水晶旁自動拾取並朗讀單字，給 5 經驗和 8 金幣。每關三顆，每顆只能取得一次。

按 E 走向星門，靠近後再次按 E 進入關卡資訊，也可直接按「挑戰」。答題攻擊，答錯受傷。戰鬥中露娜施放魔法彈、凱爾揮劍突進、小桃拉弓射箭，魔物會受擊、反擊與倒下。每答對三題可用一次技能，每場重新蓄力。露娜下次命中傷害加倍，凱爾回復 35% 最大生命，小桃下次命中造成 1.7 倍傷害並破盾。技能需自行點選。每場戰鬥結束時按下一步領取寶箱。購買或獲得的武器、防具、飾品會改變 3D 角色外觀，可在「角色」頁拖曳預覽。

十個主線關卡都有專屬場景，每關有自己的地標、村民與委託（共 25 個任務、50 個寶箱）：
- 第一章：星語村（噴泉、風車、市集）、星光草原（營地、巨石陣、羊圈）、辦公室森林（林間辦公區、小溪木橋）、機場天空島（跑道、客機、浮空島）、會議城堡（城牆塔樓、會議長桌）。
- 第二章：月光港灣（夜晚的海、碼頭、帆船、旋轉燈塔）、水晶礦坑（發光水晶、礦車軌道）、齒輪科技塔（轉動齒輪、機台、特斯拉線圈）、熔岩工廠（熔岩河、煙囪、噴氣口）、星海王座（柱廊、王座、星空）。
每關的守護者委託會帶你收集水晶、擊敗魔物並開啟黃金寶箱；另有依該關單字分類出題的對話測驗，或尋找失物的委託。特別副本與文法之塔沿用星門谷場景。
畫面較慢的裝置會自動降低解析度與陰影。

## 存檔與備份
進度由 localStorage 在同一瀏覽器同一路徑儲存。自動保存角色、裝備、題庫、錯題、排程、戰績與水晶。重新開啟會返回地圖，未完成的戰鬥、位置及牌組不會保存。若多分頁資料不同，舊分頁會停止寫入。請留意頁面儲存狀態。

清除資料、使用私密模式、移動檔案、換瀏覽器或改用網站都可能無法沿用原本的本機進度。請從「角色」匯出 JSON。v1.1 版可在相同位置匯出，再於 3D 選角頁匯入。沿用存檔格式版本 1，新增可選 state.relics 陣列與 3.0 的 state.world（寶箱、任務、找到的失物、跟隨的夥伴）。2.0 存檔可直接匯入，任務會從頭開始。匯入會取代目前進度。CSV 只交換題庫。

## 專案與部署
遊戲無後端、無帳號、無外部執行時下載。可直接將 index.html、assets、styles、src、data、vendor 保持相對位置部署至靜態網站。建議固定網址，讓本機儲存來源保持一致。若使用內容安全政策，3D 及介面需要載入同源腳本、圖片、行內樣式。單檔版額外需要行內腳本與 data 圖片。

各 JS 檔依 index.html 順序載入，共用頁面作用域，以支援 file 協定。修改後可直接開啟 index.html 驗證。使用 Node.js 在專案根目錄執行以下指令，重新產生單檔版。

    node build.cjs

單檔產物為 TOEIC-QUEST-3D.html。建置會檢查 JS 語法、內嵌 WebP、CSS、引擎與授權。遊戲執行不需要 Node.js。Three.js r160 採 MIT 授權，詳見 vendor/THREE-LICENSE.txt。

## 擴充方式
- data/stages.js 決定主線順序。複製一筆資料，設定唯一英數 id、chapter、pos、monster、monsterHp、monsterAtk、categories、bonusXp 及 bonusCoins。前一筆通關後開放，避免改動舊 ID。新章節也要在 data/world.js 加上 CHAPTERS 與對應的 assets 圖檔，保持每章至少一關。
- data/zones.js 描述星語村與星光草原，data/chapters.js 描述其餘八關（用 guardian、quizQuest、collectQuest 小工具產生村民與任務）。區域，以關卡 id 為鍵。props 內每筆是一個道具（house、tree、pine、lamp、fountain、well、stall、windmill、fence、bridge、board、dummy、gate 等，見 src/props.js），另含 paths、river、chests、relics、npcs 與 arena。新增章節場景時複製 village 結構並改用新的關卡 id，沒有區域資料的關卡會沿用星門谷。
- data/npcs.js 設定村民外觀（與 src/rig.js 角色同一套欄位）和對話腳本，script 依序比對條件（new、at、done、follow）並執行動作（start、advance、quiz、pickup、deliver、tab）。data/quests.js 設定任務步驟（talk、relics、clear、quiz、carry、collect）與獎勵；quiz 可加 categories 限定單字分類，collect 的失物寫在區域的 items。
- data/biomes.js 設定星門谷各關地面、三層植被、天空霧色、星門與主光。互動、鏡頭與戰鬥演出在 src/world.js。水晶獲獎在 src/relics.js，位置順序也是存檔索引，新增時請附加在尾端。
- data/heroes.js 管理立繪與主動技能。角色被動數值在 src/core.js 和各獎勵函式。3D 角色外觀、動畫與裝備外觀在 src/rig.js（HERO_LOOKS、WEAPON_THEMES、ARMOR_THEMES），魔物在 src/creatures.js，平面備援在 src/monsters.js。技能在 src/skills.js，命中、護盾、連擊與結算在 src/combat.js，顯示在 src/battle-view.js。
- 音樂主題與音效在 src/sound.js 的 THEMES 與 FX，特效在 src/fx.js。
- data/words.js 每筆依序為英文、中文、詞性、音標、例句、例句翻譯、分類。既有存檔保存完整單字快照，需要另以 CSV 匯入新增單字。data/grammar.js 的 answer 採從零起算的原始選項索引。特殊副本在 data/dungeons.js，新增入口也要更新 src/map.js。
- 裝備、任務、成就分別在 data/equipment.js、daily.js、achievements.js。新增計數指標時同步修改 src/core.js、觸發事件及 src/save-format.js。改動必填存檔欄位時請保留舊版轉換路徑。
- src/events.js 集中處理按鈕、表單、檔案，src/layout.js 切換頁面，src/storage.js 管理自動保存。請勿把未信任的外來資料直接插入 HTML。

## 瀏覽器測試
開發測試使用 Playwright 1.62.1，電腦需有相對應瀏覽器。以下指令僅給開發者使用。

    npm install --no-save playwright@1.62.1
    node tests/play.cjs index.html chrome
    node tests/features.cjs index.html chrome
    node tests/play.cjs index.html msedge

測試以獨立瀏覽器環境離線執行。play.cjs 包含選角、拾取、星門、技能、勝利、重載、匯出與重設、匯入、鎖關、窄螢幕、舊關回訪及主線和文法塔；features.cjs 包含村民對話、任務推進、對話測驗、寶箱與金鎖、貓咪跟隨、戰鬥動作與技能、任務存檔、舊存檔匯入、錯誤存檔拒絕與手機觸控介面。部分戰鬥測試注入固定隨機值、預設血量與正確答案，以驗證流程。正式檔案未注入測試資料。實體手機、硬體效能及語音聽感仍需實機確認。
