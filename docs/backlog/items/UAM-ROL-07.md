---
title: "[UAM-ROL-07] ตัดสิน: parentId ของเมนูที่ย้ายกลุ่มใน update-role (client คงค่าเดิม)"
labels: ["bug", "rol", "P2", "wave-9"]
---

# UAM-ROL-07 — ตัดสิน: parentId ของเมนูที่ย้ายกลุ่มใน update-role (client คงค่าเดิม)

| ฟิลด์ | ค่า |
|---|---|
| Code | `UAM-ROL-07` |
| ประเภท | 🐞 bug |
| Priority | **🟡 P2** |
| 🌊 Wave (ลำดับการทำ) | 9 |
| ⛓️ Depends on | [UAM-ROL-05](UAM-ROL-05.md) |
| 🔗 Issue | #139 |
| 🌿 Branch | `fix/UAM-ROL-07-update-role-parent-id` (แตกจาก `develop`) |
| 🧪 Test case | — |

## 📝 Description
พบตอน QA TC-ROL-008 (`docs/qa/results/2026-12-01-rol-08/2026-12-01-UAM-ROL-05.md` หัวข้อ "ประเด็นพิเศษ — parentId") ⛔ ต้องตัดสินจากสัญญา backend (API spec ที่ผู้ใช้ระบุ) ก่อนทำ — ห้ามเดา ห้ามอิงโค้ดเก่า

## 🐞 Actual result (ปัจจุบัน)
โหมดแก้ไข role (`update-role`): เมื่อย้ายเมนูไปกลุ่มอื่น client คง `parentId`/`roleMenuId` เดิมที่โหลดมาของเมนูนั้นเสมอ (เช่น Example Screen เดิมอยู่ Group A parentId 2 ย้ายไป Group B ยังส่ง `parentId=2`) ตำแหน่งใหม่แสดงด้วยการซ้อนใน `groupMenus` เท่านั้น; โหนดที่เพิ่มใหม่ส่งเฉพาะ `sortOrder,imageGroupId,menuId,permission` (ไม่มี `roleId/roleMenuId/parentId`) — ยังไม่ยืนยันกับ backend

## ✅ Expected result
ตามคำตัดสินจากสัญญา backend: ถ้า backend ใช้ `parentId` เป็นตัวกำหนดกลุ่ม client ต้องเขียนค่าใหม่ให้ตรงกลุ่มปลายทาง; ถ้าใช้การซ้อนใน `groupMenus` ปิด issue พร้อมบันทึกไว้ใน UAM-ROL-05

## ☑️ Acceptance criteria
- ☑️ ผู้ใช้/PM ยืนยันพฤติกรรม backend ต่อ `parentId` ของเมนูที่ย้ายกลุ่มและโหนดใหม่ก่อนเริ่ม
- ☑️ ถ้าต้องแก้: ใช้เฉพาะฟิลด์เดิม + unit test + อัปเดต TC-ROL-008
- ☑️ ผ่าน CI
