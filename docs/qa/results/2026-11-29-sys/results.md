# QA 2026-11-29 — System Setting drawers (UAM-SYS-02, UAM-SYS-03, UAM-SYS-04)

| | |
|---|---|
| Test case | TC-SYS-003, TC-SYS-004, TC-SYS-005 (SYS-02) · TC-SYS-006 (SYS-03) · TC-SYS-007 (SYS-04) |
| Commit ที่ทดสอบ | `9759e53` (develop) — build จาก checkout นี้ ไม่มีโค้ดแอปถูกแก้ |
| Build | `ng build` (production) + `ng build --configuration demo` — ทั้งคู่สำเร็จ (มี warning budget `user-editor-page.scss` เกิน 203 B ที่ budget 4 kB; ไม่ใช่ error) |
| Browser | Chromium (Playwright 1.63) desktop 1440×900 |
| ที่มาข้อมูล | **production build + mock** (Playwright `page.route` ตอบจาก in-memory API ชุดเดียวกับ demo; เห็น request/payload จริง) และ **demo build** (interceptor ในโปรเซส) — ไม่ได้ทดสอบกับ backend จริง |
| สคริปต์ | `docs/qa/results/2026-11-29-harness/` (sys.js) รันซ้ำได้ |
| UnitTest ที่ HEAD | `ng test --watch=false`: 64 ไฟล์ / 541 test ผ่าน |

## ข้อสรุป

- **UAM-SYS-02 / 03 / 04: ผ่านบน production build + mock** (ทุก step ของ TC-SYS-003..007 ผ่าน; payload ของ add-system / update-system / add-menu-screen / add-system-to-system / update-system-to-system มี key ตรงกับ fixture ทุกชุด และ `accessTokenTime` เป็น number)
- TC-SYS-005 ข้อ 2 (ปิด drawer โดยมีการแก้ที่ยังไม่บันทึก): ผลจริง = ปิดทันที ไม่มี dialog ไม่ส่ง request เขียน → **ผ่านแบบมีข้อยกเว้น (Known deviation ตามที่ TC ระบุ)**
- ข้อมูลเพิ่มที่ไม่มีใน TC: เพิ่มคู่ S2S ซ้ำ (A→B ที่มีอยู่แล้ว) → ขึ้น inline error "This connection already exists…" drawer ไม่ปิด (ตรง `err-targetSystemUUId`)
- **FIND-1 (demo build เท่านั้น, ไม่ใช่ความบกพร่องของ story):** ใน demo build ฟอร์ม Add System / Add Menu ไม่สามารถบันทึกได้ เพราะ `src/demo/demo-api.ts` ไม่มีข้อมูล `get-generalData?type=systemType` (dropdown System type ว่าง ทั้งที่เป็นช่องบังคับ) และ `get-icons` ทุกไอคอนมี category `demo` ขณะที่ drawer กรอง `Systems` / `Menu` (ตัวเลือกไอคอนว่าง ทั้งที่ icon บังคับ) — ใน prod build + mock ที่ใส่ข้อมูลสองอย่างนี้ ทุก step ผ่าน จึงสรุปว่าปัญหาอยู่ที่ข้อมูล demo (ดู step ที่ไม่ผ่านด้านล่าง; ทั้ง 2 เป็น demo build)
- ข้อสังเกต (นอกขอบเขตเคสนี้): ตาราง System to System ไม่มีคอลัมน์ Token time (มีเฉพาะใน drawer) — TC-SYS-001 ข้อ 2 เขียนว่า "S2S มี accessTokenTime" ให้ PM ตรวจว่าหมายถึงตารางหรือ drawer (ไม่ได้นับเป็น fail ของงานนี้)
- ไอคอนแถวเดิมในตารางระบบเป็นภาพแตกใน prod+mock — เกิดจาก mock ไอคอนของ QA (id/หมวดไม่ตรงกับ `imageId` ใน fixture) ไม่ใช่บั๊กแอป

## ยังไม่ได้ทดสอบ / ข้อจำกัด
- phone viewport (TC ระบุ desktop)
- backend จริง (payload เทียบ fixture/mock เท่านั้น ตามขอบเขต TC)
- ปุ่ม Edit จาก drawer โหมด view ของ System (ทดสอบผ่านปุ่ม Edit ในตารางแทน)

## สรุปผลต่อ test case (นับจากทุก step/build/viewport ที่รัน)

| TC | step ทั้งหมด | ผ่าน | ไม่ผ่าน |
|---|---|---|---|
| TC-SYS-003 | 12 | 12 | 0 |
| TC-SYS-004 | 7 | 6 | 1 |
| TC-SYS-005 | 7 | 7 | 0 |
| TC-SYS-006 | 13 | 12 | 1 |
| TC-SYS-007 | 14 | 14 | 0 |

รวม 53 step: ผ่าน 51, ไม่ผ่าน 2

### Step ที่ไม่ผ่าน

| TC | build/viewport | step | ผลจริง |
|---|---|---|---|
| TC-SYS-004 | demo/desktop1440 | 1c System type dropdown has options | type options=0, icon options=0 (demo mock has no systemType rows and icons are category 'demo', not 'Systems') -> cannot complete Add in demo build |
| TC-SYS-006 | demo/desktop1440 | 1c Menu icon options present | icons=0 (demo icons are category 'demo', menu drawer filters 'Menu') -> cannot complete Add in demo build |

## ผลจริงทุก step

คอลัมน์ "ผลจริง" ตัดที่ 420 ตัวอักษร — ข้อความเต็มอยู่ใน `results.json` · ภาพอยู่โฟลเดอร์เดียวกัน

| TC | build/vp | step | คาดหวัง | ผลจริง | ผล | หลักฐาน |
|---|---|---|---|---|---|---|
| TC-SYS-003 | prod/desktop1440 | 1 click View row 1 -> drawer opens, URL has drawer query | drawer visible + URL ?drawer=… | /setting/system-setting?drawer=system&mode=view&id=00000000-0000-4000-8000-000000000001 visible=true | ผ่าน | [prod-sys003-drawer-view.png](prod-sys003-drawer-view.png) |
| TC-SYS-003 | prod/desktop1440 | 1b drawer shows row 1 details | shows System ID/Owner etc. | Active \| System ID \| 00000000-0000-4000-8000-000000000001 \| System type \| Web Application \| Owner \| Test Owner \| Description \| Example \| Sys | ผ่าน |  |
| TC-SYS-003 | prod/desktop1440 | 2 reload keeps drawer open | same URL + drawer visible | /setting/system-setting?drawer=system&mode=view&id=00000000-0000-4000-8000-000000000001 visible=true | ผ่าน |  |
| TC-SYS-003 | prod/desktop1440 | 3 browser Back closes drawer | drawer closed, table visible | /setting/system-setting drawer=false table=4 | ผ่าน | [prod-sys003-after-back.png](prod-sys003-after-back.png) |
| TC-SYS-003 | prod/desktop1440 | 4a deep link via direct navigation (same session) | drawer opens | /setting/system-setting?drawer=system&mode=view&id=00000000-0000-4000-8000-000000000001 visible=true | ผ่าน |  |
| TC-SYS-003 | prod/desktop1440 | 4b deep link in fresh tab (no session) -> login -> returnUrl | login?returnUrl then drawer opens | login=/login?returnUrl=%2Fsetting%2Fsystem-setting%3Fdrawer%3Dsystem%26mode%3Dview%26id%3D00000000-0000-4000-8000-000000000001 ; after login=/setting/system-setting?drawer=system&mode=view&id=00000000-0000-4000-8000-000000000001 visible=true | ผ่าน | [prod-sys003-deeplink-after-login.png](prod-sys003-deeplink-after-login.png) |
| TC-SYS-004 | prod/desktop1440 | 1 click Add -> drawer add mode | drawer add (URL mode=add), empty fields | /setting/system-setting?drawer=system&mode=add name="" | ผ่าน |  |
| TC-SYS-004 | prod/desktop1440 | 1b Save with empty required fields | validation errors, no write request | errors=7 writes=0 | ผ่าน | [prod-sys004-validation.png](prod-sys004-validation.png) |
| TC-SYS-004 | prod/desktop1440 | 2 Save -> success toast, drawer closed, new row, counter +1 | toast; drawer closed; row QA System Z; counter 4->5 | toast=["System created\nAccess token: 30 min · Refresh token: 60 min. You can change t drawer=false row=true counter System 4 -> System 5 | ผ่าน | [prod-sys004-after-save.png](prod-sys004-after-save.png) |
| TC-SYS-004 | prod/desktop1440 | 3 payload keys equal add-system.request fixture | keys identical | POST /v1/Systems/add-system keys=[accessTokenTime,description,imageId,ownerName,refreshTokenTime,status,systemName,type,url] fixture=[accessTokenTime,description,imageId,ownerName,refreshTokenTime,status,systemName,type,url] | ผ่าน |  |
| TC-SYS-005 | prod/desktop1440 | 1 edit Owner + Save -> table shows new value + Updated changes | Owner = QA Owner EDITED; Updated date/by present | drawer=false row="QA System Z 9b03169b-6cb4-4545-b240-ca43093cb713 QA Owner EDITED Web Application Active 29 Nov 2026 " (before "QA System Z 9b03169b-6cb4-4545-b240-ca43093cb713 QA Owner Web Application Active 29 Nov 2026 ") | ผ่าน | [prod-sys005-after-edit.png](prod-sys005-after-edit.png) |
| TC-SYS-005 | prod/desktop1440 | 1b update payload keys equal update-system.request fixture | keys identical | PUT /v1/Systems/update-system keys=[accessTokenTime,createdBy,createdDate,description,id,imageId,ownerName,refreshTokenTime,status,systemId,systemName,type,updatedBy,updatedDate,url] fixture=[accessTokenTime,createdBy,createdDate,description,id,imageId,ownerName,refreshTokenTime,status,systemId,systemName,type,updatedBy,updatedDate,url] | ผ่าน |  |
| TC-SYS-005 | prod/desktop1440 | 2 close drawer with unsaved edit (Cancel) | Known deviation: closes immediately, no discard dialog, no write request | drawer=false dialogs=0 writes=0 owner-unsaved-persisted=false | ผ่าน | [prod-sys005-dirty-cancel.png](prod-sys005-dirty-cancel.png) |
| TC-SYS-005 | prod/desktop1440 | 2b Esc with unsaved edit | same as Cancel (closes, no write) | drawer=false dialogs=0 | ผ่าน |  |
| TC-SYS-006 | prod/desktop1440 | 1a Menu tab -> Add opens menu drawer w/ functional field | menu drawer, functional buttons present | /setting/system-setting?drawer=menu&mode=add#menu fn buttons=3 | ผ่าน | [prod-sys006-add.png](prod-sys006-add.png) |
| TC-SYS-006 | prod/desktop1440 | 1b Save empty -> validation | errors shown | errors=4 | ผ่าน |  |
| TC-SYS-006 | prod/desktop1440 | 1c add saves; row appears with functional | row QA Menu Z; functional shown | selected=add,view row="Menu name System Functions Status Updated Actions QA Menu Z Example System A add, view Active 29 Nov 2026 " | ผ่าน | [prod-sys006-after-add.png](prod-sys006-after-add.png) |
| TC-SYS-006 | prod/desktop1440 | 1d add-menu payload keys equal fixture; functional value | keys identical | /v1/Menus/add-menuScreen keys=[description,functional,imageId,screenName,status,systemId,url] fixture=[description,functional,imageId,screenName,status,systemId,url] functional="[add,view]" fixture.functional="[add,view,edit]" | ผ่าน |  |
| TC-SYS-006 | prod/desktop1440 | 2 View shows functional (read-only) | drawer view mode lists chosen functions | /setting/system-setting?drawer=menu&mode=view&id=1002#menu text="Active Menu ID 1002 System Example System A Menu URL /qa-z Description d Functions add, view Updated 29 Nov 2026 by demo" | ผ่าน | [prod-sys006-view.png](prod-sys006-view.png) |
| TC-SYS-006 | prod/desktop1440 | 3a View -> Edit pre-selects saved functional | functional = add,view | pre-selected=add,view | ผ่าน |  |
| TC-SYS-006 | prod/desktop1440 | 3b Edit functional + Save -> reopened shows updated functional | functional=add,view,edit | view="Active Menu ID 1002 System Example System A Menu URL /qa-z Description d Functions add, view, edit Updated 29 Nov 2026 by demo" | ผ่าน | [prod-sys006-after-edit-view.png](prod-sys006-after-edit-view.png) |
| TC-SYS-006 | prod/desktop1440 | 3c update-menu payload functional | functional matches selection add,view,edit | PUT /v1/Menus/update-menuScreen functional="[add,view,edit]" | ผ่าน |  |
| TC-SYS-007 | prod/desktop1440 | 1a S2S Add opens drawer with accessTokenTime field | s2s drawer + access token field | /setting/system-setting?drawer=s2s&mode=add#system-to-system text="Source system * Select a system Example System A Example System B Example System C Example System D QA System Z Target system * Select a system Example System A Example System B Example System C Examp" | ผ่าน | [prod-sys007-add.png](prod-sys007-add.png) |
| TC-SYS-007 | prod/desktop1440 | 1b Save empty -> validation errors | err-source/target/accessTokenTime | errors=3 | ผ่าน |  |
| TC-SYS-007 | prod/desktop1440 | 1b2 (extra) add duplicate pair A->B (already exists) | inline error "already exists", drawer stays open | drawer=true err="This connection already exists. Choose a different source or target." | ผ่าน | [prod-sys007-duplicate-pair.png](prod-sys007-duplicate-pair.png) |
| TC-SYS-007 | prod/desktop1440 | 1c Save add -> drawer closes, new row C->D, counter +1 | drawer closed; 3 rows; counter 3 | drawer=false rows=3 tab="System to System 3" row="Example System C Example System D Active 29 Nov 2026 " | ผ่าน | [prod-sys007-after-add.png](prod-sys007-after-add.png) |
| TC-SYS-007 | prod/desktop1440 | 1d add S2S payload keys equal fixture; accessTokenTime is number | keys identical | /v1/SystemToSystem/add-system-to-system keys=[accessTokenTime,sourceSystemUUId,status,targetSystemUUId] fixture=[accessTokenTime,sourceSystemUUId,status,targetSystemUUId] accessTokenTime=45 (number); fixture 30 (number) | ผ่าน |  |
| TC-SYS-007 | prod/desktop1440 | 2 View of newly added row shows Token time 45 min | Token time 45 min | text="Active Source system Example System C Target system Example System D Token time 45 min Updated 29 Nov 2026 by demo" | ผ่าน | [prod-sys007-view.png](prod-sys007-view.png) |
| TC-SYS-007 | prod/desktop1440 | 3 Edit accessTokenTime -> saved & shown on reopen | was 45, now 99 | view="Active Source system Example System C Target system Example System D Token time 99 min Updated 29 Nov 2026 by demo" | ผ่าน | [prod-sys007-after-edit.png](prod-sys007-after-edit.png) |
| TC-SYS-007 | prod/desktop1440 | 3b update S2S payload keys equal fixture | keys identical | PUT /v1/SystemToSystem/update-system-to-system keys=[accessTokenTime,id,sourceSystemUUId,status,targetSystemUUId] fixture=[accessTokenTime,id,sourceSystemUUId,status,targetSystemUUId] atTime=99 | ผ่าน |  |
| TC-SYS-003 | demo/desktop1440 | 1 click View row 1 -> drawer opens, URL has drawer query | drawer visible + URL ?drawer=… | /setting/system-setting?drawer=system&mode=view&id=00000000-0000-4000-8000-000000000001 visible=true | ผ่าน | [demo-sys003-drawer-view.png](demo-sys003-drawer-view.png) |
| TC-SYS-003 | demo/desktop1440 | 1b drawer shows row 1 details | shows System ID/Owner etc. | Active \| System ID \| 00000000-0000-4000-8000-000000000001 \| System type \| Web Application \| Owner \| Test Owner \| Description \| Example \| Sys | ผ่าน |  |
| TC-SYS-003 | demo/desktop1440 | 2 reload keeps drawer open | same URL + drawer visible | /setting/system-setting?drawer=system&mode=view&id=00000000-0000-4000-8000-000000000001 visible=true | ผ่าน |  |
| TC-SYS-003 | demo/desktop1440 | 3 browser Back closes drawer | drawer closed, table visible | /setting/system-setting drawer=false table=4 | ผ่าน | [demo-sys003-after-back.png](demo-sys003-after-back.png) |
| TC-SYS-003 | demo/desktop1440 | 4a deep link via direct navigation (same session) | drawer opens | /setting/system-setting?drawer=system&mode=view&id=00000000-0000-4000-8000-000000000001 visible=true | ผ่าน |  |
| TC-SYS-003 | demo/desktop1440 | 4b deep link in fresh tab (no session) -> login -> returnUrl | login?returnUrl then drawer opens | login=/login?returnUrl=%2Fsetting%2Fsystem-setting%3Fdrawer%3Dsystem%26mode%3Dview%26id%3D00000000-0000-4000-8000-000000000001 ; after login=/setting/system-setting?drawer=system&mode=view&id=00000000-0000-4000-8000-000000000001 visible=true | ผ่าน | [demo-sys003-deeplink-after-login.png](demo-sys003-deeplink-after-login.png) |
| TC-SYS-004 | demo/desktop1440 | 1 click Add -> drawer add mode | drawer add (URL mode=add), empty fields | /setting/system-setting?drawer=system&mode=add name="" | ผ่าน |  |
| TC-SYS-004 | demo/desktop1440 | 1b Save with empty required fields | validation errors, no write request | errors=7 writes=0 | ผ่าน | [demo-sys004-validation.png](demo-sys004-validation.png) |
| TC-SYS-004 | demo/desktop1440 | 1c System type dropdown has options | >=1 option | type options=0, icon options=0 (demo mock has no systemType rows and icons are category 'demo', not 'Systems') -> cannot complete Add in demo build | **ไม่ผ่าน** | [demo-sys004-no-type-options.png](demo-sys004-no-type-options.png) |
| TC-SYS-005 | demo/desktop1440 | 1 edit Owner + Save -> table shows new value + Updated changes | Owner = QA Owner EDITED; Updated date/by present | drawer=false row="Example System B 00000000-0000-4000-8000-000000000002 QA Owner EDITED Web Application Active 29 Nov 2026 " (before "Example System B 00000000-0000-4000-8000-000000000002 Test Owner Web Application Active 15 Jan 2025 ") | ผ่าน | [demo-sys005-after-edit.png](demo-sys005-after-edit.png) |
| TC-SYS-005 | demo/desktop1440 | 2 close drawer with unsaved edit (Cancel) | Known deviation: closes immediately, no discard dialog, no write request | drawer=false dialogs=0 writes=0 owner-unsaved-persisted=false | ผ่าน | [demo-sys005-dirty-cancel.png](demo-sys005-dirty-cancel.png) |
| TC-SYS-005 | demo/desktop1440 | 2b Esc with unsaved edit | same as Cancel (closes, no write) | drawer=false dialogs=0 | ผ่าน |  |
| TC-SYS-006 | demo/desktop1440 | 1a Menu tab -> Add opens menu drawer w/ functional field | menu drawer, functional buttons present | /setting/system-setting?drawer=menu&mode=add#menu fn buttons=3 | ผ่าน | [demo-sys006-add.png](demo-sys006-add.png) |
| TC-SYS-006 | demo/desktop1440 | 1b Save empty -> validation | errors shown | errors=4 | ผ่าน |  |
| TC-SYS-006 | demo/desktop1440 | 1c Menu icon options present | >=1 icon | icons=0 (demo icons are category 'demo', menu drawer filters 'Menu') -> cannot complete Add in demo build | **ไม่ผ่าน** | [demo-sys006-no-icons.png](demo-sys006-no-icons.png) |
| TC-SYS-006 | demo/desktop1440 | 2 (demo fallback) View existing menu shows functional | functional shown | text="Active Menu ID 1 System Example System A Menu URL /screen-1 Description Example Functions add, view, edit Updated 11 Feb 2025 by System" | ผ่าน | [demo-sys006-view-existing.png](demo-sys006-view-existing.png) |
| TC-SYS-006 | demo/desktop1440 | 3 (demo fallback) Edit functional + save + reopen | pre=add,view,edit -> sel=add,view | view="Active Menu ID 1 System Example System A Menu URL /screen-1 Description Example Functions add, view Updated 29 Nov 2026 by demo" | ผ่าน | [demo-sys006-edit-existing.png](demo-sys006-edit-existing.png) |
| TC-SYS-007 | demo/desktop1440 | 1a S2S Add opens drawer with accessTokenTime field | s2s drawer + access token field | /setting/system-setting?drawer=s2s&mode=add#system-to-system text="Source system * Select a system Example System A Example System B Example System C Example System D Target system * Select a system Example System A Example System B Example System C Example System D " | ผ่าน | [demo-sys007-add.png](demo-sys007-add.png) |
| TC-SYS-007 | demo/desktop1440 | 1b Save empty -> validation errors | err-source/target/accessTokenTime | errors=3 | ผ่าน |  |
| TC-SYS-007 | demo/desktop1440 | 1b2 (extra) add duplicate pair A->B (already exists) | inline error "already exists", drawer stays open | drawer=true err="This connection already exists. Choose a different source or target." | ผ่าน | [demo-sys007-duplicate-pair.png](demo-sys007-duplicate-pair.png) |
| TC-SYS-007 | demo/desktop1440 | 1c Save add -> drawer closes, new row C->D, counter +1 | drawer closed; 3 rows; counter 3 | drawer=false rows=3 tab="System to System 3" row="Example System C Example System D Active 29 Nov 2026 " | ผ่าน | [demo-sys007-after-add.png](demo-sys007-after-add.png) |
| TC-SYS-007 | demo/desktop1440 | 2 View of newly added row shows Token time 45 min | Token time 45 min | text="Active Source system Example System C Target system Example System D Token time 45 min Updated 29 Nov 2026 by demo" | ผ่าน | [demo-sys007-view.png](demo-sys007-view.png) |
| TC-SYS-007 | demo/desktop1440 | 3 Edit accessTokenTime -> saved & shown on reopen | was 45, now 99 | view="Active Source system Example System C Target system Example System D Token time 99 min Updated 29 Nov 2026 by demo" | ผ่าน | [demo-sys007-after-edit.png](demo-sys007-after-edit.png) |
