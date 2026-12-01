---
title: "[UAM-ROL-06] Role editor: โหลดเมนู/ไอคอนครั้งเดียวต่อ system ใช้ร่วมขั้น 2 และ 3"
labels: ["chore", "rol", "P3", "wave-9"]
---

# UAM-ROL-06 — Role editor: โหลดเมนู/ไอคอนครั้งเดียวต่อ system ใช้ร่วมขั้น 2 และ 3

| ฟิลด์ | ค่า |
|---|---|
| Code | `UAM-ROL-06` |
| ประเภท | 🧹 chore |
| Priority | **🟢 P3** |
| 🌊 Wave (ลำดับการทำ) | 9 |
| ⛓️ Depends on | [UAM-ROL-03](UAM-ROL-03.md) |
| 🔗 Issue | #125 |
| 🧪 Test case | — |

## 📝 Description
พบตอนทำ UAM-ROL-03 (PR #124): ขั้น Menus & groups และขั้น Permissions โหลด `get-menuScreens-bySystemId` และ `get-icons` แยกกัน

## 🐞 Actual result (ปัจจุบัน)
สลับขั้น 2 ↔ 3 แล้วเรียก API ชุดเดิมซ้ำ

## ✅ Expected result
โหลดครั้งเดียวต่อ system เก็บใน `RoleEditorStore` ใช้ร่วมสองขั้น ล้างเมื่อเปลี่ยน system

## ☑️ Acceptance criteria
- ☑️ unit test: สลับขั้นไป-กลับไม่เรียก API ซ้ำ
- ☑️ unit test: เปลี่ยน system แล้วโหลดใหม่
- ☑️ ใช้เฉพาะฟิลด์ใน `shared/interfaces/**` ปัจจุบัน และ payload ไม่เปลี่ยน
- ☑️ ผ่าน lint/build/test ใน CI
