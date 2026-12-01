---
title: "[UAM-FND-08] Toast บนจอ phone 390 ล้นขอบซ้าย (u-toast)"
labels: ["bug", "fnd", "P3", "wave-5"]
---

# UAM-FND-08 — Toast บนจอ phone 390 ล้นขอบซ้าย (u-toast)

| ฟิลด์ | ค่า |
|---|---|
| Code | `UAM-FND-08` |
| ประเภท | 🐞 bug |
| Priority | **🟢 P3** |
| 🌊 Wave (ลำดับการทำ) | 5 |
| ⛓️ Depends on | [UAM-FND-04](UAM-FND-04.md) |
| 🔗 Issue | #130 |
| 🧪 Test case | — |

## 📝 Description
พบตอนทำ UAM-ROL-04 (PR #129): toast ที่หลังบันทึก role ล้นขอบซ้ายบนจอ 390 เป็นสไตล์ของ `u-toast` เดิม

## 🐞 Actual result (ปัจจุบัน)
บนจอ 390 toast ล้นขอบซ้าย ข้อความถูกตัด

## ✅ Expected result
toast อยู่ในกรอบจอ phone ตาม artboard `SysCreatedToastPhone` ใช้ tokens ของ `uam.css`

## ☑️ Acceptance criteria
- ☑️ ตรง artboard `SysCreatedToastPhone` (แนบ screenshot phone 390)
- ☑️ ไม่ล้นขอบ/ไม่มี scroll แนวนอนที่ 390
- ☑️ ไม่เปลี่ยน API ของ `u-toast` ที่หน้าอื่นใช้
- ☑️ ผ่าน lint/build/test ใน CI
