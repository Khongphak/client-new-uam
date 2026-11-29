# QA harness 2026-11-29 (สคริปต์ที่ใช้สร้างผลใน `2026-11-29-*`)

ใช้ซ้ำเพื่อ reproduce ผล — ไม่ใช่บอท E2E ของโปรเจกต์ (`e2e-bot/`); ผลบอทต้องมาจากการรันจริงใน `e2e-bot/` ตาม PHASES.md

```bash
# 1) build สองแบบ แล้ว serve (SPA fallback) — demo :4301, production :4302
npx ng build --configuration demo --output-path /tmp/qa-demo
npx ng build --output-path /tmp/qa-prod
node srv.js /tmp/qa-demo/browser 4301 &  node srv.js /tmp/qa-prod/browser 4302 &
# 2) mock ของ production build = src/demo/demo-api.ts (in-memory) ผ่าน Playwright page.route (lib.js: prodMock)
npx esbuild src/demo/demo-api.ts --bundle --platform=node --format=cjs --outfile=demoapi.cjs --loader:.json=json
# 3) รัน (ต้องมี playwright + Chromium; ผลลง results.json + png ในโฟลเดอร์ที่ระบุ)
node sys.js out-sys ; node rol.js out-rol ; node usr.js out-usr ; node err.js out-err ; node aut.js out-aut
```

ข้อควรระวัง: `lib.js` เติมข้อมูล `get-generalData?type=systemType` และ `get-icons` (category `Systems`/`Menu`) ให้ production+mock เพราะ demo-api ไม่มี (FIND-1) และ override ผลล้มเหลว (40102/abort/5000x/422) ต่อเคส — `err.js` กับ `aut.js` เขียน `results.json` ชื่อเดียวกัน ต้องชี้คนละโฟลเดอร์
