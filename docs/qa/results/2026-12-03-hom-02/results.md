# QA — TC-HOM-002 (UAM-HOM-02, PR #142): Home loading / empty / error

- วันที่: 2026-12-03 · QA · Viewport: desktop 1440x900 (นับผล) + phone 390x844 (ข้อมูลเสริม ไม่นับ)
- Env: HEAD `1fa4653` (= develop @ `e867e34` PR #142 + commit แก้ TC ข้อ 2-3; โค้ดแอปตรง develop), production build (`npm run build`, warning budget `user-editor-page.scss` +203 bytes ที่ทราบแล้ว ไม่เกี่ยวข้อง), เสิร์ฟที่ :4303, Chromium 1243 (Playwright), mock = `src/demo/demo-api.ts` (bundle ใหม่จาก HEAD เป็น `demoapi.cjs`) ผ่าน `page.route` + route เฉพาะ `v1/Home/get-userSystems` ที่จำลอง ช้า / ว่าง / HTTP 500 / HTTP 200 + `statusCode 50001`
- Role (บัญชี demo): `dev.user`=DEVELOPER, `admin.user`=ADMIN ทดสอบครบทุกขั้น; `audit.user`=AUDIT, `plain.user`=USER ทดสอบขั้น 1-2 (ขั้น 3 ไม่ได้ทำกับสอง role หลัง เพราะ error flow ไม่ขึ้นกับ role)
- Harness: `hom02.js` (+ `lib.js`, `h.js`, `srv.js`, `demoapi.cjs`), ผลดิบ `results.json`, log `run.log`; รัน: `node srv.js <dist/browser> 4303 &` แล้ว `NODE_PATH=/opt/node-tools/node_modules CHROME_BIN=... node hom02.js .`
- ผลรวมจากการรันจริง: 46 PASS / 0 FAIL (ทุก assertion ใน results.json)

## สรุป: ผ่านทั้ง 3 ขั้น (desktop, DEVELOPER และ ADMIN; ขั้น 1-2 ผ่านครบ 4 role)

| # | Expected | ผลจริง | ผล | หลักฐาน |
|---|---|---|---|---|
| 1 | API ช้า: skeleton | หน่วง response 3.5 วินาที: `/home` แสดง h1 "Welcome back, Demo", ข้อความรอง "Loading your systems…", `home-skeleton` 1 ชุด การ์ด skeleton 6 ใบ, ไม่มี `home-grid`, ไม่มี dialog; เมื่อ API ตอบ skeleton หาย แสดง list 4 ระบบ ("4 systems you can open") — เหมือนกันทั้ง DEVELOPER/ADMIN/AUDIT/USER | ผ่าน | [DEVELOPER](desktop1440-DEVELOPER-1-skeleton.png) · [ADMIN](desktop1440-ADMIN-1-skeleton.png) · [AUDIT](desktop1440-AUDIT-1-skeleton.png) · [USER](desktop1440-USER-1-skeleton.png) · หลังตอบ [DEVELOPER](desktop1440-DEVELOPER-1b-after-slow.png) |
| 2 | ไม่มีระบบ: empty "No systems yet" + ข้อความแนะนำ + ปุ่ม Contact IT Support | API คืน `data: []`: `home-empty` แสดงหัวข้อ "No systems yet", ข้อความ "You don’t have a role in any system. Ask your manager or IT Support to request access for you.", ปุ่ม/ลิงก์ "Contact IT Support" (`home-support`, `href=mailto:ITSupport@philliplife.com`), ข้อความรอง "You have no systems yet.", ไม่มี grid, ไม่มี dialog — ทั้ง 4 role | ผ่าน | [DEVELOPER](desktop1440-DEVELOPER-2-empty.png) · [ADMIN](desktop1440-ADMIN-2-empty.png) · [AUDIT](desktop1440-AUDIT-2-empty.png) · [USER](desktop1440-USER-2-empty.png) |
| 3 | API ล้ม: error "We couldn’t load your systems" + ปุ่ม Try again (กด retry แล้วโหลดใหม่) | ทดสอบ 2 รูปแบบ x 2 role = 4 ชุด (HTTP 500 / RESULT_CODE 50001 x DEVELOPER / ADMIN) ผลเหมือนกันทุกชุด — ดูรายละเอียดด้านล่าง | ผ่าน | ดูด้านล่าง |

### รายละเอียดขั้น 3 (ทุกชุดผลเหมือนกัน)

| ขั้นย่อย | ผลจริง | หลักฐาน (ตัวอย่าง DEVELOPER; ADMIN ชื่อไฟล์เดียวกัน) |
|---|---|---|
| 3a error state ตอน dialog ERR-03 เปิดอยู่ | `home-error` แสดง "We couldn’t load your systems" + "The server didn’t send the list. Try again. If it keeps happening, contact IT Support." + ปุ่ม "Try again" (`home-retry`); dialog ERR-03 "Something went wrong" เปิดพร้อมกัน (HTTP 500 แสดง "500 · boom", 50001 แสดง "50001 · Simulated DB error") | [HTTP 500](desktop1440-DEVELOPER-3a-http500-error-dialog-open.png) · [50001](desktop1440-DEVELOPER-3a-rc50001-error-dialog-open.png) |
| 3a' กดปุ่ม Try again ของหน้า ตอน dialog เปิด (หลักฐาน #140, ไม่นับ fail) | **กดไม่ได้**: `elementFromPoint` กึ่งกลางปุ่ม = `P.message` ของ dialog (ไม่ใช่ปุ่ม); Playwright click timeout 2.5 วินาที เพราะ subtree ของ `u-http-error-dialogs` intercept pointer events; จำนวน request ไป get-userSystems ไม่เพิ่ม (1 → 1) | ข้อความใน `results.json` (ไม่มีภาพเฉพาะ; ดูภาพ 3a ว่า dialog บังปุ่ม) |
| 3b กด Close ที่ dialog | dialog ปิด; error state ยังแสดงพร้อมปุ่ม Try again; ไม่มี request ใหม่เอง | [HTTP 500](desktop1440-DEVELOPER-3b-http500-after-close.png) · [50001](desktop1440-DEVELOPER-3b-rc50001-after-close.png) |
| 3c (เสริม) กด Try again ขณะ API ยังล้ม | ยิง request ซ้ำ 1 ครั้ง, error state คงอยู่, dialog ERR-03 ขึ้นใหม่ (ต้อง Close อีกรอบ) | [HTTP 500](desktop1440-DEVELOPER-3c-http500-retry-still-failing.png) |
| 3d กด Try again หลัง Close (API กลับมาปกติ) | ยิง request ซ้ำ 1 ครั้ง, error หาย, กลับเป็น list 4 ระบบ ("4 systems you can open"), ไม่มี dialog | [HTTP 500](desktop1440-DEVELOPER-3d-http500-after-retry-list.png) · [50001](desktop1440-DEVELOPER-3d-rc50001-after-retry-list.png) · [ADMIN 500](desktop1440-ADMIN-3d-http500-after-retry-list.png) · [ADMIN 50001](desktop1440-ADMIN-3d-rc50001-after-retry-list.png) |
| 3e (เสริม) กด Try again ใน dialog ERR-03 (API กลับมาปกติ) | dialog ปิด, หน้า reload (`location.reload()` ตามโค้ด) แล้วเป็น list 4 ระบบ | [ภาพ](desktop1440-DEVELOPER-3e-dialog-try-again.png) |

## ข้อมูลเสริม: phone 390 (DEVELOPER, ไม่นับผ่าน/ไม่ผ่าน)
ขั้น 1, 2, 3a-3d ได้ผลเหมือน desktop (ภาพ `phone390-DEVELOPER-*.png`): skeleton, empty, error + dialog, ปุ่ม Try again หลังกด Close กลับเป็น list. ที่ phone ก็ถูก dialog บังปุ่ม Try again ของหน้าเช่นกัน (3a' ใน results.json)

## ข้อสังเกต / สิ่งที่ไม่ได้ทดสอบ
- **#140 ยืนยันซ้ำ**: ขณะ dialog ERR-03 เปิด ปุ่ม Try again ของหน้าถูก overlay บัง (ผู้ใช้ต้อง Close ก่อน) ทั้ง desktop และ phone ทั้ง HTTP 500 และ 50001 — ตรงกับหมายเหตุใน TC ไม่นับ fail
- ปุ่ม "Try again" ใน dialog ERR-03 reload ทั้งหน้า (ไม่ใช่ reload เฉพาะ resource) — เป็นพฤติกรรมตามโค้ด `HttpErrorDialogs.retry()` รายงานเป็นข้อมูล ไม่ใช่ข้อบกพร่องของ HOM-02
- ข้อสังเกต harness (ไม่ใช่บั๊กแอป): `data-testid=dlg-close` / `dlg-retry` อยู่ที่ host ของ `p-button` ซึ่งกว้างเต็มแถวที่ phone การคลิกกึ่งกลาง host จึงพลาดตัวปุ่มจริง; harness คลิกที่ `button` ภายใน. ถ้าต้องการให้ test id คลิกได้ตรง ๆ เป็นข้อเสนอเล็กให้ PM พิจารณา (ไม่กระทบการตัดสินผล)
- ไม่ได้ทดสอบ: backend จริง (mock ทั้งหมด; response 50001 จำลองเป็น HTTP 200 + statusCode 50001 ตามสัญญา envelope), เทียบ pixel กับ artboard HomeEmpty/HomeError (ตรวจเฉพาะข้อความ/องค์ประกอบ), super admin, AUDIT/USER ในขั้น 3, ข้อความ "message จาก server" (TC ระบุว่าไม่มี), เบราว์เซอร์อื่นนอกจาก Chromium, a11y (screen reader) ของ skeleton/state
- ไม่ได้กรอกผลลงตารางใน `docs/testing/test-cases/HOM.md` (PM ดูแล) และไม่ได้ติด label / คอมเมนต์ issue / commit (ตามคำสั่ง)

## ข้อเสนอ
ไม่มี fail จึงไม่มีข้อเสนอตีกลับ/issue ใหม่; เสนอให้ติด `status:done` ให้ UAM-HOM-02 (ผู้ใช้/PM เป็นผู้ติด). ติดตามเรื่อง overlay บังปุ่มที่ #140 ต่อไป
