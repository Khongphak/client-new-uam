---
title: "[UAM-SHL-03] กติกาของ route `/setting` (คงหน้าการ์ดเดิม กรองตามสิทธิ์)"
labels: ["feature", "shl", "P2", "wave-5"]
---

# 🧭 UAM-SHL-03 — กติกาของ route `/setting` (คงหน้าการ์ดเดิม กรองตามสิทธิ์)

| ฟิลด์ | ค่า |
|---|---|
| Code | `UAM-SHL-03` |
| ประเภท | ✨ feature |
| Priority | 🟡 **P2** (score 58) |
| ⭐ Value / 🔓 Unblocks / 💪 Effort | 3 / 3 / 2 pts |
| 🌊 Wave (ลำดับการทำ) | 5 |
| 🌿 Branch | `feature/UAM-SHL-03-setting-route-rule` (แตกจาก `develop`) |
| ⛓️ Depends on | [UAM-SHL-02](UAM-SHL-02.md) |
| 🚧 Blocks | — |

## 📝 Description
ดีไซน์ตัดหน้าการ์ด Setting ออก จึงต้องกำหนดว่า `/setting` ทำอะไร

**ผู้ใช้ตัดสินแล้ว (2026-11-11, ยืนยันซ้ำ 2026-12-03):** `/setting` **คงหน้าการ์ดเดิม** ไม่ redirect ไปหน้าลูกแรก; หน้าตาใช้การ์ดแบบหน้า Home เดิม (`u-sys-grid` / `u-sys-card` ใน `uam.css`) ไม่มี artboard ใหม่ — กรองการ์ดตามสิทธิ์ (DEVELOPER เห็น System Setting; ADMIN เห็น System Setting + User & Permissions; super admin เห็นทั้งหมด ตามนโยบายสิทธิ์กลาง/design-spec "สิทธิ์ตาม route")

## 🎯 Design reference
- Artboard: ไม่มี artboard ของหน้านี้ — ใช้การ์ดแบบหน้า Home (`u-sys-grid`/`u-sys-card`); README หัวข้อสิทธิ์ตาม route
- ที่มาของ requirement (ชื่อ path ของระบบเดิม — **อ้างอิงที่มาเท่านั้น ห้ามอ่าน/คัดลอก/ยึดโครงสร้างตาม** ดู CLAUDE.md §1 ข้อ 2): `setting-page.component.ts`, routing ของ `/setting`

## 🐞 Actual result (ปัจจุบัน)
ยังไม่มีกติกา (หน้าการ์ดเดิมถูกตัดออกจากดีไซน์)

## ✅ Expected result
`/setting` แสดงหน้าการ์ดของเมนูย่อยที่ผู้ใช้มีสิทธิ์เท่านั้น (ไม่ redirect) กดการ์ดแล้วไปหน้าลูกนั้น; ผู้ใช้ที่ไม่มีสิทธิ์ลูกใดเลยเข้า `/setting` → 403 (UAM-ERR-02); ผู้ไม่มีสิทธิ์เข้า route ลูกโดยตรง → 403 เหมือนเดิม

## 🛠️ แนวทางการแก้ไข
- เพิ่ม route `/setting` + หน้าการ์ด ใช้คอมโพเนนต์/สไตล์ `u-sys-grid` `u-sys-card` ที่มีอยู่ กรองการ์ดด้วย access policy กลาง (UAM-SHL-02) ห้ามเขียนเงื่อนไขสิทธิ์ซ้ำ
- เมนูย่อยใน sidebar ยังกรองตาม role (UAM-SHL-02) เก็บ fragment/deep link เดิมให้ใช้ได้

## ☑️ Acceptance criteria
- ☑️ ผู้ใช้ยืนยันกติกาแล้ว (คงหน้าการ์ด ไม่ redirect)
- ☑️ ตรงกับ artboard ที่อ้างถึง (desktop และ phone ถ้ามี)
- ☑️ ใช้เฉพาะฟิลด์ใน `shared/interfaces/**` ปัจจุบัน
- ☑️ Payload ที่ส่งหลังบ้านไม่เปลี่ยน (ผ่าน UAM-QA-01)
- ☑️ ผ่าน lint/build/test ใน CI

> 💡 หมายเหตุ: ช่อง "Actual result" เขียนจากสเปก/พฤติกรรมที่ระบุในเอกสารดีไซน์ ไม่ใช่จากโค้ด — ยืนยันกับแอปใหม่ใน repo นี้และสัญญา API เท่านั้น (**ห้ามเปิดอ่านโค้ดเก่า**) ถ้าไม่ชัดให้ถาม PM
