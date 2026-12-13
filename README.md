# 君禾診所 Harmonia Clinic 官方網站

純靜態網站，不需要資料庫也不需要後台。文章寫成 Markdown，跑一次 `npm run build`
就會產生整個網站——包含首頁上的文章卡片（**直接寫進 HTML**，不是用 JavaScript 讀 JSON 生出來的）。

---

## 一分鐘上手

```bash
npm run build     # 產生網站到 dist/
npm run dev       # 建置 + 開本機預覽 http://localhost:4321
```

---

## 資料夾說明

| 路徑 | 放什麼 |
| --- | --- |
| `site.config.mjs` | **診所基本資料**：電話、地址、看診時間、頁籤、Supabase 金鑰 |
| `content/articles/*.md` | **文章原稿**。一個檔案 = 一篇文章 = 一個網址 |
| `content/article-dates.json` | 自動產生的日期紀錄，**不要手動改，但要一起 commit** |
| `assets/img/` | 照片（HERO 圖、文章圖） |
| `assets/css/style.css` | 全站樣式 |
| `src/pages/*.mjs` | 固定頁面的內容（治療項目、本院特色、地理位置…） |
| `tools/build.mjs` | 網站產生器 |
| `dist/` | 產生出來的網站，**不進 git**，由 CI 自動建置 |

---

## 一、新增一篇文章

```bash
npm run new -- winter-flu "冬天的流感疫苗，什麼時候打最好？"
```

會產生 `content/articles/20260805-winter-flu.md`，網址就是 `/20260805-winter-flu/`。

打開檔案，最上面那段是文章資訊：

```yaml
---
title: 冬天的流感疫苗，什麼時候打最好？   # 文章標題
slug: 20260805-winter-flu                # 網址（改了網址就會變，通常不用動）
author: 黃佳君 醫師                       # 作者，會顯示在文章與卡片上
authorRole: 麻醉科．疼痛科專科醫師          # 作者頭銜，一律寫這個（見 CLAUDE.md 第一節）
tag: 健康知識                             # 分類標籤
date: 2026-08-05                          # 發佈日期
hero: /assets/img/hero-winter-flu.jpg     # HERO 照片
heroAlt: 護理師正在準備疫苗                # 圖片說明（給看不到圖的人聽的，請務必填）
heroCaption: 流感疫苗建議每年接種一次       # 圖片下方的小字（可留空）
excerpt: 這段會出現在首頁卡片上，60～100 字。
---
```

底下用 Markdown 寫內文，支援：`## 小標題`、`- 清單`、`1. 編號`、`**粗體**`、
`[連結](網址)`、`> 引言`、`---` 分隔線、表格。

**摺疊區不用自己做。** `## 常見問題`（每題用 `###`）與 `## 研究細節與限制` 這兩節，
建置時會自動變成可以點開收合的摺疊區。文章裡**不要寫 `<details>` 這類 HTML**，
轉換程式會把它當成純文字顯示出來。規則與範圍見 `CLAUDE.md` 第十二節。

寫完：

```bash
npm run build
```

首頁與文章頁的卡片就會自動多一張，排在最前面。

### 照片怎麼放

把照片放進 `assets/img/`，檔名對應 front matter 裡的 `hero:` 欄位即可。

- 建議尺寸 **1600×900**（16:9），JPG 或 WebP
- 檔案控制在 300KB 以內，手機載入才快
- **照片還沒準備好也沒關係**：build 會自動換成預設圖，版面不會壞掉，
  終端機會提醒你「找不到圖片 ⋯⋯」

文章頁的 HERO 圖片會**等比例縮放，寬度剛好等於內文寬度**，不會超出去。

### 原始檔放哪裡

`assets/img/` 裡放的是**處理過的上線版**（已縮小、已清除 EXIF）。
沒處理過的原始檔——手機直出的照片、AI 生成的原始輸出、設計師給的高解析檔——
一律放在 repo **外面**：

```
~/Pictures/君禾診所-原圖/
    衛教插圖/    診所空間/    醫師與證書/    logo與識別/
```

檔名用「上線後的檔名 + `_原圖_寬x高`」，例如
`bma-clot-fibrin_原圖_2752x1536.jpeg` 對應上線的 `assets/img/bma-clot-fibrin.jpg`。

**為什麼不放在 repo 裡**：一是原圖動輒好幾 MB，進了 git 會把版本庫撐大而且刪不掉；
二是這個 repo 是公開的，手機照片內含 GPS 座標，推上去等於公開診所或住家位置。

**為什麼要留**：上線版是為了網頁載入速度壓過的，回不去。哪天要印海報、
做大圖或換一個需要更高解析度的版面，手上只有 1200 px 的上線版就不夠用了。

---

## 二、修改一篇文章

直接改 `content/articles/` 底下的 `.md`，然後 `npm run build`。

系統會自動：

1. 偵測到內容變了 → 把「最後更新日」改成**今天**
2. 文章頁與卡片上出現「更新 2026.08.05」標記

如果想讓某篇文章固定顯示某個更新日期，在 front matter 加一行
`updated: 2026-08-01` 就會以你寫的為準。

> **改文章不會影響排序。**
> 列表一律照「發佈日」排，新的在前；最後更新日只是顯示用的標記。
> 也就是說，你今天回頭修八月那篇，它**不會**跳到最前面，還是待在原來的位置。
> 這是刻意的——不然讀者會以為有新文章，點進去卻是看過的舊文。
> 要讓一篇文章排到前面，只能改它的 `date`（發佈日）。

---

## 三、改診所資料（電話、地址、時間）

改 `site.config.mjs`，全站頁首、頁尾、地圖、SEO 會一起更新。

各頁面的**內容文字**在下面這些檔案，一頁一個檔：

| 頁籤 | 網址 | 檔案 |
| --- | --- | --- |
| 首頁 | `/` | `src/pages/home.mjs` |
| 治療項目 | `/services/` | `src/pages/services.mjs` |
| 自體骨髓及PRP再生注射 | `/regeneration/` | `src/pages/regeneration.mjs` |
| 本院特色（診療設備與服務） | `/features/` | `src/pages/features.mjs` |
| 醫師介紹 | `/doctors/` | `src/pages/doctors.mjs` |
| 衛教文章 | `/articles/` | `src/pages/articles.mjs` |
| 地理位置 | `/location/` | `src/pages/location.mjs` |

檔案最上面都有一段 `★ 請改成診所實際的⋯⋯` 的註解，照著改就好。

### 新增一個頁籤要動三個地方

1. `src/pages/新頁.mjs` — 寫頁面內容，匯出一個回傳 `{ title, description, active, canonical, slug, body }` 的函式
2. `tools/build.mjs` — `import` 進來、加一行 `await emit('網址', page(新頁()))`、在 sitemap 的 `urls` 補一筆
3. `site.config.mjs` 的 `nav` — 加上頁籤

> **頁籤名稱不要太長。** 導覽列是一整列橫排，太長會擠到左上角的診所名稱。
> 目前 1000px 以下會切換成漢堡選單（`assets/css/style.css` 的 `@media (max-width: 1000px)`），
> 若之後頁籤再變多或名稱再變長，這個斷點要跟著往上調。

### Logo 與配色

| 檔案 | 用在哪 |
| --- | --- |
| `assets/img/logo-banner.jpg` | 首頁最上方的 banner（正方形，**等比例顯示，不裁切也不拉伸**） |
| `assets/img/logo-mark.png` | 每一頁左上角的小標誌（透明背景，只有圖案） |
| `assets/img/favicon.svg` | 瀏覽器分頁的小圖示 |

全站配色以 logo 為基準，定義在 `assets/css/style.css` 最上面的 `:root`：

- `--brand: #9cab80` — **logo 背景的橄欖綠**。首頁 banner 兩側的留白就是靠它跟圖片無縫接起來，
  所以**換 banner 圖時，如果新圖底色不一樣，一定要同時改這個值**，否則會看到一條色差。
- `--green-900 / 700 / 500 / 100 / 050` — 同色相的深淺版本，深色供文字使用（對比度都通過無障礙標準）。
- `--accent: #d18f40` — 琥珀橘，**只做裝飾**（小標籤前的短線、可點卡片 hover 的邊框、頁尾標題底線）。
- `--gold-600: #8a6a2f` — 需要用暖色的**文字**（小標籤、醫師頭銜）一律用這個深金。

目前各色用在哪：

| 元素 | 顏色 |
| --- | --- |
| 首頁 banner 底、banner 兩側留白 | `--brand` |
| 標題、頁尾底 | `--green-900` |
| 按鈕、連結、選中的頁籤 | `--green-700` |
| 邊框、hover | `--green-500` |
| 圖示底、區塊淡底 | `--green-100` / `--green-050` |
| 小標籤前的短線、卡片 hover 邊框、頁尾標題底線 | `--accent` |
| 小標籤與醫師頭銜的字 | `--gold-600` |

**兩條不能破的規則**（文字要看得清楚，對比度至少 4.5）：

1. **`--accent` 不能拿來寫字**。亮橘放白底只有 2.72，白字放橘底也是 2.72。要暖色的字就用 `--gold-600`。
2. **`--accent` 不能貼在 `--brand` 上**。兩者亮度幾乎相同（0.336 對 0.378），對比只有 1.11，會糊成一片。

另有備用的 `.section--brand`：想讓某個區塊整片用品牌綠，把該 `<section>` 的
`section--paper` 換成 `section--brand` 即可（**這個底色上只能放深色字**，配套規則已寫好）。

### 醫療文案的寫法原則

衛教內容一律**只描述「這是什麼、過程如何」，不寫療效、不寫成功率**，適不適合一律導回
「由醫師門診評估後說明」，自費項目要標明。這是醫療廣告規範下最安全的寫法。
任何新增的療效相關敘述，**上線前請醫師確認過**。

---

## 四、瀏覽計數器（Supabase）

每篇文章有各自的計數器，首頁也有自己的。首頁卡片上顯示的數字，就是那篇文章的實際瀏覽數。

### 設定步驟

1. 到 [supabase.com](https://supabase.com) 建立一個免費專案
2. 左側 **SQL Editor → New query**，把 `supabase/schema.sql` 整份貼上，按 **Run**
3. 最上方的 **Connect** 按鈕 → **App Frameworks**，複製兩個值：
   - `SUPABASE_URL`（Project URL）
   - `SUPABASE_PUBLISHABLE_KEY`（新版介面的名稱；舊版叫 `anon` `public` key，用途相同）
   - **不要用 `service_role` / `secret` 那一把**，那是後台專用、不能公開的
4. 貼進 `site.config.mjs`：

```js
export const supabase = {
  url: 'https://你的專案.supabase.co',
  anonKey: 'eyJhbGciOi...',
};
```

5. `npm run build`，數字就會出現。

**沒設定也不會壞**：計數器區塊會自動隱藏，網站其他部分完全正常。

### 關於安全性

`anon key`（新版叫 publishable key）是 Supabase 設計來公開放在前端的金鑰，放進 git 是正常做法。
真正的防線是 `schema.sql` 裡的 RLS 政策：外部只能「讀次數」和「呼叫函式 +1」，
無法竄改或刪除資料。

同一個瀏覽階段（sessionStorage）只會計算一次，重新整理不會灌水。

### 免費方案的注意事項

專案若連續一週完全沒有請求，Supabase 會自動暫停，要到後台按一下才會恢復。
暫停期間數字不會增加，但網站其他部分完全正常。

### 聯絡按鈕被點幾次

同一張表也記「電話、LINE、線上掛號、看診時間、導航」各被點幾次，按月分開累計，
只有次數，沒有任何訪客資料。名稱是 `tap-年月-按鈕-位置-頁面`：

- 按鈕：`phone` 電話、`line` LINE、`booking` 線上掛號、`hours` 看診時間、`map` 導航
- 位置：`bar` 手機底部快捷列、`footer` 頁尾、`page` 內文
- 點了不等於打通電話或掛號成功；同一次瀏覽、同一顆按鈕只算一次
- 本機預覽不會送出，只有正式網站才計數

```sql
select slug, views from public.page_views where slug like 'tap-202612-%' order by views desc;
```

### 想看目前數字或歸零

到 Supabase 左側 **SQL Editor** 執行：

```sql
select slug, views, updated_at from public.page_views order by views desc;
delete from public.page_views where slug = 'connection-test';  -- 刪掉測試列
update public.page_views set views = 0;                        -- 全部歸零
```

---

## 五、部署

推上 `main` 之後，Cloudflare 會自動重新建置：

| 平台 | 網址 | 怎麼觸發 |
| --- | --- | --- |
| Cloudflare（正式站） | https://harmoniaclinic.net | Cloudflare 偵測到 GitHub 有新 commit，自動拉下來重建 |

Cloudflare 端的建置設定：

| 項目 | 值 |
| --- | --- |
| Build command | `node tools/build.mjs` |
| Build output directory | `dist` |
| Node 版本 | 由 repo 根目錄的 `.node-version`（20）決定 |

> Cloudflare 目前是用新版的 **Workers + 靜態資源**（不是舊的 Pages 專案），
> 所以舊的 Workers 網址結尾是 `.workers.dev` 而不是 `.pages.dev`。兩者對這個網站來說功能相同。
>
> **網域（2026-11-25 補記）**
>
> | 項目 | 值 |
> | --- | --- |
> | 網域 | `harmoniaclinic.net` |
> | 註冊商 | Cloudflare Registrar（直接在 Cloudflare 註冊，不經第三方） |
> | 註冊日 | 2026-08-15 |
> | **到期日** | **2027-08-15** |
> | 自動續約 | **已開啟**（2026-11-25 於後台確認） |
> | 名稱伺服器 | `clyde.ns.cloudflare.com`、`erin.ns.cloudflare.com` |
>
> 到期日是公開註冊紀錄上的日期，隨時可以用 `whois harmoniaclinic.net` 自己再確認一次。
> 自動續約已在 Cloudflare 後台 **Domains → Registrations** 開啟（2026-11-25 確認，狀態 Active），
> 到期前會自動扣款，不需要手動操作。
> 但**扣款失敗一樣會讓網域過期，網站會整個打不開**，所以每年八月前後仍要確認一次
> 那裡的付款方式還有效。要查目前狀態就到同一個頁面看 Auto-renew 開關與 Expires 日期。
>
> 舊的 `harmonia-clinic.cc-huang32.workers.dev` 還能用，但會由 `worker.js` 以 301 轉到
> `harmoniaclinic.net`，`www` 開頭的網址也一樣。對外公布請一律用 `harmoniaclinic.net`。
>
> 原本另有一份 GitHub Pages 備援副本（`cchuang32.github.io/harmonia-clinic/`），
> 2026-09-22 已關閉並刪除 `.github/workflows/deploy.yml`：它沒有實際用途，
> 偶爾 GitHub 端出錯還會跳出失敗通知，讓人誤以為官網壞了。
> `tools/build.mjs` 仍支援 `BASE_PATH`，但目前沒有地方用到。

所以日常流程就是：

```bash
npm run build          # 本機確認一下
git add -A
git commit -m "新增文章：冬天的流感疫苗"
git push
```

推完之後 Cloudflare 大約要 **1～2 分鐘**才重建完成，期間打開網站看到的還是舊版，
不用重推。想確認新版上線了沒，可以直接查頁面內容：

```bash
curl -s https://harmoniaclinic.net/ | grep -o '要找的那句話'
```

---

## 六、文章網址規則

一篇文章 = 同一個網域底下的一個獨立網址：

```
https://你的網域/20260802-introduction/
https://你的網域/20260728-blood-pressure-at-home/
```

之後要接自己的子網域（例如 `blog.你的網域.tw`），在 Cloudflare Pages 的
**Custom domains** 加上去即可，文章網址的格式不會變。
