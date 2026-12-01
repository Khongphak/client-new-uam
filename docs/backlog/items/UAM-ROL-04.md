---
title: "[UAM-ROL-04] Role editor: บันทึก/แมป payload + ตรวจ regression"
labels: ["feature", "rol", "P1", "wave-9"]
---

# 🛡️ UAM-ROL-04 — Role editor: บันทึก/แมป payload + ตรวจ regression

| ฟิลด์ | ค่า |
|---|---|
| Code | `UAM-ROL-04` |
| ประเภท | ✨ feature (ขยายจาก 🧪 test เมื่อ 2026-12-01 ตามคำตัดสินผู้ใช้) |
| Priority | 🟠 **P1** (score 77) |
| ⭐ Value / 🔓 Unblocks / 💪 Effort | 5 / 3 / 3 pts |
| 🌊 Wave (ลำดับการทำ) | 9 |
| 🌿 Branch | `feature/UAM-ROL-04-role-editor-save` (แตกจาก `develop`) |
| ⛓️ Depends on | [UAM-ROL-03](UAM-ROL-03.md), [UAM-QA-01](UAM-QA-01.md) |
| 🚧 Blocks | [UAM-ERR-06](UAM-ERR-06.md), [UAM-RSP-01](UAM-RSP-01.md) |

## 📝 Description
ยืนยันว่าโครงใหม่ผลิต payload เหมือนเดิมทุกกรณี (เพิ่ม/แก้ไข/ย้ายกลุ่ม/ลบ)

**ขยายขอบเขต (ผู้ใช้ตัดสิน 2026-12-01):** พบหลัง UAM-ROL-03 ว่า Role editor บน `develop` ยังไม่มีปุ่ม Save role / โค้ดบันทึก (มีเพียง `RoleApi.add/update` และ `toTree`) จึงตรวจ payload ผ่าน UI ไม่ได้ (QA TC-ROL-005 ยืนยัน) งานนี้จึงรวม: (1) ต่อปุ่ม **Save role** ในขั้น 3 ตาม artboard เข้ากับ `RoleApi.add` (`v1/Roles/add-role`) โหมดเพิ่ม (2) contract test ของ payload ครอบทุกกรณี (เพิ่ม/ย้ายกลุ่ม/ลบ/ปรับสิทธิ์) เทียบ fixture
- ไม่รวมโหมดแก้ไข/`update-role` (อยู่ใน [UAM-ROL-05](UAM-ROL-05.md)) และข้อความ error ชื่อซ้ำ (UAM-ERR-06)
- ปุ่ม Save: ปิดปุ่มระหว่างบันทึก, สำเร็จ → กลับรายการ Roles + toast ตาม artboard, ล้มเหลว → แสดงผ่าน error dialog กลาง (UAM-ERR-03) ไม่เปลี่ยน logic interceptor

## 🎯 Design reference
- Artboard: RoleEditor
- ที่มาของ requirement (ชื่อ path ของระบบเดิม — **อ้างอิงที่มาเท่านั้น ห้ามอ่าน/คัดลอก/ยึดโครงสร้างตาม** ดู CLAUDE.md §1 ข้อ 2): `user-roles-action`, services ของ role

## 🐞 Actual result (ปัจจุบัน)
—

## ✅ Expected result
contract test ผ่านทุกกรณี

## 🛠️ แนวทางการแก้ไข
- -

## ☑️ Acceptance criteria
- ☑️ ตรงกับ artboard ที่อ้างถึง (desktop และ phone ถ้ามี)
- ☑️ ใช้เฉพาะฟิลด์ใน `shared/interfaces/**` ปัจจุบัน
- ☑️ Payload ที่ส่งหลังบ้านไม่เปลี่ยน (ผ่าน UAM-QA-01)
- ☑️ มีปุ่ม Save role ในขั้น 3 (desktop + phone) ส่ง `add-role` เมื่อกด และ unit test ของ logic บันทึก
- ☑️ contract test ครบทุกกรณี (เพิ่ม/ย้ายกลุ่ม/ลบ/ปรับสิทธิ์) ตรง fixture
- ☑️ ผ่าน lint/build/test ใน CI

> 💡 หมายเหตุ: ช่อง "Actual result" เขียนจากสเปก/พฤติกรรมที่ระบุในเอกสารดีไซน์ ไม่ใช่จากโค้ด — ยืนยันกับแอปใหม่ใน repo นี้และสัญญา API เท่านั้น (**ห้ามเปิดอ่านโค้ดเก่า**) ถ้าไม่ชัดให้ถาม PM
