---
title: "[UAM-AUT-05] ตัดสิน: Logout ที่ API ล้ม ควรแสดง error dialog ทับหน้า login ไหม"
labels: ["design", "aut", "P3", "wave-5"]
---

# UAM-AUT-05 — ตัดสิน: Logout ที่ API ล้ม ควรแสดง error dialog ทับหน้า login ไหม

| ฟิลด์ | ค่า |
|---|---|
| Code | `UAM-AUT-05` |
| ประเภท | 🎨 design |
| Priority | **🟢 P3** |
| 🌊 Wave (ลำดับการทำ) | 5 |
| ⛓️ Depends on | [UAM-AUT-04](UAM-AUT-04.md) |
| 🔗 Issue | #127 |
| 🧪 Test case | TC-AUT-010 (ต้องแก้ตามคำตัดสิน) |

## 📝 Description
✅ **ผู้ใช้ตัดสินแล้ว (2026-12-19): ไม่ต้องแสดง error dialog** — Logout ที่ API ล้มให้ล้าง session แล้วไป `/login` เงียบๆ (พบจาก QA รอบ 4 ไม่กระทบผล AUT-04)

## 🐞 Actual result (ปัจจุบัน)
Logout ที่ `POST auth/logout` ล้ม: ล้าง session แล้วไป `/login` แต่มี error dialog พร้อม "Try again" ขึ้นทับหน้า login

## ✅ Expected result
Logout ล้ม → ไปหน้า login โดยไม่มี dialog; แก้ TC-AUT-010 ให้ตรง

## ☑️ Acceptance criteria
- ☑️ unit test: logout API ล้ม → ล้าง session + ไป `/login` ไม่มี dialog
- ☑️ อัปเดต TC-AUT-010
- ☑️ ใช้เฉพาะฟิลด์ใน `shared/interfaces/**` ปัจจุบัน และ payload ไม่เปลี่ยน
- ☑️ ผ่าน lint/build/test ใน CI
