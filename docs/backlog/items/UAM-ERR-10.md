---
title: "[UAM-ERR-10] System Setting empty: ซ่อน footer "Showing 0 to 0" + paginator เมื่อไม่มีข้อมูล"
labels: ["chore", "err", "P3", "wave-5"]
---

# UAM-ERR-10 — System Setting empty: ซ่อน footer "Showing 0 to 0" + paginator เมื่อไม่มีข้อมูล

| ฟิลด์ | ค่า |
|---|---|
| Code | `UAM-ERR-10` |
| ประเภท | 🧹 chore |
| Priority | **🟢 P3** |
| 🌊 Wave (ลำดับการทำ) | 5 |
| ⛓️ Depends on | [UAM-ERR-05](UAM-ERR-05.md) |
| 🔗 Issue | #135 |
| 🧪 Test case | — |

## 📝 Description
พบตอนทำ UAM-ERR-05 (PR #134): ตาราง System/Menu/S2S ตอน empty ยังแสดง footer "Showing 0 to 0 of 0 entries" และ paginator (⛔ ต้องให้ PM ยืนยันก่อนทำ: gap-spec ระบุซ่อน paginator เฉพาะ phone ใน UAM-RSP-02)

## 🐞 Actual result (ปัจจุบัน)
empty ของ System/Menu/S2S ยังมี footer + paginator (ยืนยันโดย QA TC-ERR-006 2026-12-02)

## ✅ Expected result
ตามคำตัดสินของ PM ว่า desktop ควรซ่อน footer/paginator ตอน empty หรือไม่

## ☑️ Acceptance criteria
- ☑️ PM ยืนยันพฤติกรรม desktop ก่อนเริ่ม
- ☑️ unit test ของ empty ตามคำตัดสิน · ตรง artboard `UsersEmpty`/gap-spec
- ☑️ ใช้เฉพาะฟิลด์เดิม payload ไม่เปลี่ยน · ผ่าน CI
