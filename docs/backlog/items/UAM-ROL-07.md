---
title: "[UAM-ROL-07] แก้: parentId ของเมนูที่ย้ายตำแหน่งใน update-role ต้องตรงพาเรนต์ใหม่"
labels: ["bug", "rol", "P2", "wave-9"]
---

# UAM-ROL-07 — แก้: parentId ของเมนูที่ย้ายตำแหน่งใน update-role ต้องตรงพาเรนต์ใหม่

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
พบตอน QA TC-ROL-008 (`docs/qa/results/2026-12-01-rol-08/2026-12-01-UAM-ROL-05.md` หัวข้อ "ประเด็นพิเศษ — parentId") ✅ **ผู้ใช้ตัดสินแล้ว (2026-12-19): เป็น bug** — `parentId` ต้องเป็นพาเรนต์โดยตรง ณ ตำแหน่งที่วาง ตามหลักย้ายไฟล์/โฟลเดอร์ไปไว้ในโฟลเดอร์อื่น (ดูระดับภายในกลุ่มปลายทางด้วย: วางใต้ Group B ตรงๆ → พาเรนต์คือ Group B; วางใต้กลุ่มย่อยของ Group B → พาเรนต์คือกลุ่มย่อยนั้น) ห้ามคง `parentId` ของตำแหน่งเก่า; สัญญา: `parentId` = `roleMenuId` ของพาเรนต์, 0 = root (`docs/api-contract/uam-api-contract.md`, `RoleMenuItem`)

## 🐞 Actual result (ปัจจุบัน)
โหมดแก้ไข role (`update-role`): เมื่อย้ายเมนูไปกลุ่มอื่น client คง `parentId`/`roleMenuId` เดิมที่โหลดมาของเมนูนั้นเสมอ (เช่น Example Screen เดิมอยู่ Group A parentId 2 ย้ายไป Group B ยังส่ง `parentId=2`) ตำแหน่งใหม่แสดงด้วยการซ้อนใน `groupMenus` เท่านั้น; โหนดที่เพิ่มใหม่ส่งเฉพาะ `sortOrder,imageGroupId,menuId,permission` (ไม่มี `roleId/roleMenuId/parentId`) — ยังไม่ยืนยันกับ backend

## ✅ Expected result
เมนู/กลุ่มที่ย้ายส่ง `parentId` = `roleMenuId` ของพาเรนต์ใหม่ทุกระดับ (ย้ายข้ามกลุ่ม ข้ามระดับ หรือย้ายกลุ่มที่มีลูก ลูกต้องชี้พาเรนต์ถูก); `groupMenus` ซ้อนตรงกับ `parentId` เสมอ

⚠️ ให้ Senior ตรวจก่อนลงมือ: พาเรนต์ที่เพิ่งสร้างใน session นี้ยังไม่มี `roleMenuId` — สัญญายังไม่ระบุวิธีอ้างพาเรนต์แบบนี้ ถ้าไม่ระบุให้หยุดและถาม PM/ผู้ใช้ ห้ามเดา

## ☑️ Acceptance criteria
- ☑️ ย้ายข้ามกลุ่ม/ข้ามระดับ/ย้ายกลุ่มที่มีลูก → payload `update-role` ส่ง `parentId` ถูกทุกระดับ
- ☑️ unit test + contract test ครอบคลุมสามกรณีข้างบน; ใช้เฉพาะฟิลด์เดิม payload ไม่เปลี่ยนรูป
- ☑️ อัปเดต TC-ROL-008
- ☑️ ผ่าน CI
