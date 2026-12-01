---
title: "[UAM-DEMO-04] Demo: เติมข้อมูล systemType และไอคอน category Systems/Menu ใน demo-api"
labels: ["chore", "demo", "P3", "wave-5"]
---

# UAM-DEMO-04 — Demo: เติมข้อมูล systemType และไอคอน category Systems/Menu ใน demo-api

| ฟิลด์ | ค่า |
|---|---|
| Code | `UAM-DEMO-04` |
| ประเภท | 🧹 chore |
| Priority | **🟢 P3** |
| 🌊 Wave (ลำดับการทำ) | 5 |
| ⛓️ Depends on | [UAM-DEMO-01](UAM-DEMO-01.md) |
| 🔗 Issue | #126 |
| 🧪 Test case | — (พบจาก QA รอบ 4 FIND-1) |

## 📝 Description
เฉพาะ demo build ไม่กระทบ production — พบจาก QA รอบ 4 (`docs/qa/results/2026-11-29-sys/`, `2026-11-29-rol/`)

## 🐞 Actual result (ปัจจุบัน)
`src/demo/demo-api.ts` ไม่มี `get-generalData?type=systemType` และไอคอนทุกอันอยู่ category `demo` ทั้งที่ drawer กรอง `Systems`/`Menu` → ใน demo build Add System/Menu save ไม่ได้ และเลือกไอคอนกลุ่มใน role editor ไม่ได้

## ✅ Expected result
demo build มี systemType และไอคอน category ที่ UI กรอง ใช้ Add System/Menu และเลือกไอคอนได้

## ☑️ Acceptance criteria
- ☑️ unit test: demo API ตอบ systemType และไอคอนครบ `Systems`/`Menu`
- ☑️ `npm run check:no-demo` ผ่าน
- ☑️ ใช้เฉพาะฟิลด์ใน `shared/interfaces/**` ปัจจุบัน และ payload ไม่เปลี่ยน
- ☑️ ผ่าน lint/build/test ใน CI
