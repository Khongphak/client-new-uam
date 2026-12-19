---
title: "[UAM-ERR-11] dialog error (ERR-03) ซ้อนทับ error state ของตาราง — ปุ่ม Try again อาจกดไม่ได้"
labels: ["bug", "err", "P2", "wave-5"]
---

# UAM-ERR-11 — dialog error (ERR-03) ซ้อนทับ error state ของตาราง — ปุ่ม Try again อาจกดไม่ได้

| ฟิลด์ | ค่า |
|---|---|
| Code | `UAM-ERR-11` |
| ประเภท | 🐞 bug |
| Priority | **🟡 P2** |
| 🌊 Wave (ลำดับการทำ) | 5 |
| ⛓️ Depends on | [UAM-ERR-03](UAM-ERR-03.md), [UAM-ERR-05](UAM-ERR-05.md) (เกี่ยวข้อง UAM-ERR-08 #98, UAM-AUT-05 #127) |
| 🔗 Issue | #140 |
| 🌿 Branch | `fix/UAM-ERR-11-dialog-vs-error-state` (แตกจาก `develop`) |
| 🧪 Test case | — |

## 📝 Description
พบตอน QA TC-ERR-006 (`docs/qa/results/2026-12-02-err-05/`) ✅ **ผู้ใช้ตัดสินแล้ว (2026-12-19): แบบ ก** — เมื่อหน้ามี error state ของตัวเอง (ตาราง ERR-05) **ข้ามการเปิด dialog ของ ERR-03** ให้เห็นข้อความ error ชุดเดียวและกด Try again บนการ์ดได้; หน้า/การกระทำที่ไม่มี error state ของตัวเอง (เช่น บันทึกใน drawer ล้ม) ยังเปิด dialog ตามเดิม

## 🐞 Actual result (ปัจจุบัน)
ตาราง System/Menu เมื่อ API ล้ม (500 / RESULT_CODE 50001) แสดงทั้ง error state ของตาราง ("Could not load the list … Try again") และ dialog กลางของ ERR-03 ("Something went wrong …") พร้อมกัน; ต้องยืนยันเพิ่มว่าปุ่ม Try again ของการ์ดถูก mask ของ dialog บังจนกดไม่ได้หรือไม่ (QA ยังไม่ได้ทดสอบการกด)

## ✅ Expected result
โหลดรายการล้ม → เห็นเฉพาะการ์ด "Could not load the list … Try again" (ไม่มี dialog/mask) และกด Try again ได้; error ของการกระทำอื่นยังแสดง dialog

## ☑️ Acceptance criteria
- ☑️ Dev เทียบ artboard ERR-03/ERR-05 (`docs/design-spec`) ก่อนลงมือ — ถ้าสเปกขัดกับคำตัดสิน ให้หยุดและแจ้ง PM
- ☑️ มีกลไกให้หน้าที่มี error state ของตัวเองบอกว่าไม่ต้องเปิด dialog (ไม่เปลี่ยน logic retry/refresh/logout เดิม)
- ☑️ unit test: รายการล้ม → ไม่เปิด dialog; action อื่นล้ม → เปิด dialog; ปุ่ม Try again กดได้
- ☑️ QA ทดสอบ TC-ERR-006 ซ้ำ (desktop + phone) · payload ไม่เปลี่ยน · ผ่าน CI
