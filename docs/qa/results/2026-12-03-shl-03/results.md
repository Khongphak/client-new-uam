# QA — TC-RBAC-007 (UAM-SHL-03, PR #137): `/setting` แสดงการ์ดเฉพาะเมนูที่มีสิทธิ์

- วันที่: 2026-12-03 · QA · Viewport: desktop 1440x900 (เคสกำหนด desktop)
- Env: `origin/develop` @ `50c6c36` (PR #137; working tree ตรง develop, diff = ว่าง), production build (`npm run build`, มี warning budget `user-editor-page.scss` +203 bytes ที่ทราบแล้ว ไม่เกี่ยวกับ SHL-03), เสิร์ฟที่ :4303, Chromium 1243 (Playwright), mock = `src/demo/demo-api.ts` ผ่าน `page.route` (+ systemType/icons ใน `lib.js`)
- บัญชี demo → UAM role: `dev.user`=DEVELOPER, `admin.user`=ADMIN, `audit.user`=AUDIT, `plain.user`=USER (ล็อกอินผ่านหน้า login จริง แล้วพิมพ์ URL `/setting` ตรง ๆ)
- Harness: `shl03.js` (+ `lib.js`, `h.js`, `srv.js`, `demoapi.cjs` bundle จาก `src/demo/demo-api.ts` ปัจจุบัน), ผลดิบ `results.json`

## สรุป: ผ่านทั้ง 4 ขั้น

| # | Expected | ผลจริง | ผล | หลักฐาน |
|---|---|---|---|---|
| 1 | DEVELOPER เปิด `/setting`: URL ยังเป็น `/setting` เห็นการ์ด System Setting เท่านั้น | URL = `/setting` (ไม่ redirect); การ์ด 1 ใบ: "System Setting — Manage systems, menus and system-to-system links" (href `/setting/system-setting`); sidebar มี Home + System Setting (ไม่มี User & Permission/Report) | ผ่าน | [desktop1440-1-developer-setting.png](desktop1440-1-developer-setting.png) |
| 2 | ADMIN เปิด `/setting`: เห็น System Setting และ User & Permission | URL = `/setting`; การ์ด 2 ใบตามลำดับ: System Setting, User & Permission ("Manage roles and users") | ผ่าน | [desktop1440-2-admin-setting.png](desktop1440-2-admin-setting.png) |
| 3 | กดการ์ด System Setting ไปหน้า System Setting | ทดสอบทั้ง 2 role: DEVELOPER และ ADMIN กดแล้ว URL = `/setting/system-setting`, h1 "System Setting", ตาราง `table-system` แสดง | ผ่าน | [3a DEVELOPER](desktop1440-3a-developer-click-system-setting.png), [3b ADMIN](desktop1440-3b-admin-click-system-setting.png) |
| 4 | ผู้ใช้ไม่มีสิทธิ์ลูกใดเลยเปิด `/setting`: แสดงหน้า 403 | ทดสอบ AUDIT และ USER: ทั้งคู่ถูกนำไป `/forbidden` แสดงหน้า "403 You don’t have access to this page" + ปุ่ม Back to Home / Contact IT Support; ไม่มีการ์ดใดแสดง | ผ่าน | [AUDIT](desktop1440-4-audit-setting-403.png), [USER](desktop1440-4-plain-setting-403.png) |

ข้อมูลเสริม (ไม่นับผ่าน/ไม่ผ่าน): ADMIN กดการ์ด User & Permission ไป `/setting/users-setting` ได้ ([ภาพ](desktop1440-3c-admin-click-user-permission.png)).

## หมายเหตุ / สิ่งที่ไม่ได้ทดสอบ
- ขั้น 4 ผลคือ URL เปลี่ยนเป็น `/forbidden` (guard redirect ไป 403 page ตาม role-guard) ไม่ใช่ 403 ที่ URL `/setting` — เนื้อหาตรง "แสดงหน้า 403"; รายงานตามจริงเผื่อ PM ต้องการให้ TC ระบุ URL
- ขั้น 4 ใช้ AUDIT และ USER (role ที่ ACCESS_POLICY ไม่ให้ system-setting/user-permission); ไม่ได้ทดสอบ super admin (`systemAdmin`) และไม่ได้ทดสอบ phone 390 (นอกขอบเขตเคส), การเทียบ pixel กับ artboard ไม่ได้ทำ
- ผล mock ไม่ใช่ backend จริง: role มาจาก `userProfile.uamRole` ของ demo-api
- ไม่ได้กรอกผลลงตารางใน `docs/testing/test-cases/RBAC.md`: ธรรมเนียมของ repo คือคงตารางว่าง (PM ดูแลโฟลเดอร์ testing) ผลอยู่ที่ไฟล์นี้
- ไม่ได้ติด label / คอมเมนต์ issue / commit (ตามคำสั่ง)

## ข้อเสนอ
ไม่มี fail จึงไม่มีข้อเสนอตีกลับ/issue ใหม่; เสนอให้ติด `status:done` ให้ issue UAM-SHL-03 (ผู้ใช้/PM เป็นผู้ติด)
