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
พบตอน QA TC-ERR-006 (`docs/qa/results/2026-12-02-err-05/`) ⛔ ต้องให้ PM/ผู้ใช้ตัดสินพฤติกรรมที่ต้องการก่อนทำ

## 🐞 Actual result (ปัจจุบัน)
ตาราง System/Menu เมื่อ API ล้ม (500 / RESULT_CODE 50001) แสดงทั้ง error state ของตาราง ("Could not load the list … Try again") และ dialog กลางของ ERR-03 ("Something went wrong …") พร้อมกัน; ต้องยืนยันเพิ่มว่าปุ่ม Try again ของการ์ดถูก mask ของ dialog บังจนกดไม่ได้หรือไม่ (QA ยังไม่ได้ทดสอบการกด)

## ✅ Expected result
ตามคำตัดสิน เช่น เปิดแค่อย่างใดอย่างหนึ่งเมื่อหน้ามี error state ของตัวเอง หรือคงทั้งสองแต่ปุ่ม retry ต้องกดได้

## ☑️ Acceptance criteria
- ☑️ PM/ผู้ใช้ตัดสินพฤติกรรมที่ต้องการ (อ้างอิงสเปก ERR-03/ERR-05)
- ☑️ QA ยืนยันสถานะปัจจุบันของปุ่ม Try again
- ☑️ unit test ตามคำตัดสิน · payload ไม่เปลี่ยน · ผ่าน CI
