【Netlify 跨裝置帳號同步部署說明】

1. 解壓縮本 ZIP 檔，裡面包含：
   - index.html（已保留原始全部 588 題題庫與選項，一字未改）
   - package.json（宣告 @netlify/blobs 雲端儲存套件）
   - netlify/functions/sync.js（驗證帳號密碼與存取進度的後端程式）

2. 設定環境變數（在 Netlify 後台設定帳號密碼）：
   - 登入 Netlify → 進入你的網站 → Site configuration → Environment variables
   - 新增兩個變數：
     * Key: SYNC_USER   Value: 你自訂的帳號（例如：myaccount）
     * Key: SYNC_PASS   Value: 你自訂的密碼（例如：12345678）

3. 部署方式：
   - 注意：因為包含 netlify/functions 與 package.json，建議使用「Git 倉庫連結部署」或「Netlify CLI (`netlify deploy --prod`)」，Netlify 才會自動安裝 @netlify/blobs 並編譯 Functions（純網頁拖曳資料夾通常不會執行 npm install）。
   - 部署完成後，在手機與電腦開啟網站，左側輸入 SYNC_USER 與 SYNC_PASS 登入即可自動同步。
