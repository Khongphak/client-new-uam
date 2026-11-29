# QA 2026-11-29 — Role editor (UAM-ROL-01, UAM-ROL-02)

| | |
|---|---|
| Test case | TC-ROL-001 (ROL-01) · TC-ROL-002, TC-ROL-003, TC-ROL-004 (ROL-02) |
| Commit ที่ทดสอบ | `9759e53` (develop) — ไม่มีโค้ดแอปถูกแก้ |
| Build | production + demo (สร้างสำเร็จทั้งคู่) |
| Browser / viewport | Chromium (Playwright 1.63); TC-ROL-001 ทั้ง desktop 1440 และ phone 390; TC-ROL-002..004 desktop 1440 ตาม TC |
| ที่มาข้อมูล | production build + mock (in-memory API ชุดเดียวกับ demo, เพิ่มข้อมูลไอคอน) และ demo build |
| สคริปต์ | `docs/qa/results/2026-11-29-harness/` (rol.js) |

## ข้อสรุป

- **UAM-ROL-01: ผ่าน** — desktop เป็น p-steps 3 ขั้น (Role info / Menus & groups / Permissions), phone เป็น progress bar "Step 1 of 3" (`aria-valuenow=1`) และซ่อน p-steps; ข้อมูลยังอยู่หลังกด Back; ช่องบังคับว่างแล้ว Next → อยู่ที่ขั้น 1 พร้อม error "Select a system." / "Enter a role name." (ขั้น 3 Permissions ยังเป็น placeholder ของ UAM-ROL-03 ตามคาด)
- **UAM-ROL-02: ผ่านบน production build + mock; ใน demo build มี 1 step ไม่ผ่านเพราะข้อมูล demo (FIND-1)**
  - เมนูใช้ครั้งเดียว: เพิ่มเมนู A แล้ว A หายจากรายการ ("1 of 2 not used yet"), ลบแล้วกลับมา
  - ซ้อนกลุ่มสูงสุด 2 ชั้น: ทางเลือก "Add sub group" ไม่มีบนกลุ่มชั้น 2, และ "Move to" ของกลุ่มไม่เสนอกลุ่มชั้น 2 เป็นปลายทาง
  - ลากวาง (HTML5 DnD ผ่าน Playwright `dragTo`: ครึ่งล่างของแถวกลุ่ม = ใส่เข้ากลุ่ม), ปุ่ม Move up/down, ⋯ → Move to... ใช้คีย์บอร์ด (Enter) ได้โดยไม่ลาก, วางที่ end-zone = ระดับบนสุด
  - **FIND-1 (demo เท่านั้น):** TC-ROL-003 ข้อ 3 (ตั้งไอคอนกลุ่ม) ใน demo build ไม่มีตัวเลือกไอคอนเลย เพราะ `get-icons` ของ `demo-api.ts` ใช้ category `demo` ขณะที่ editor กรอง `Menu` — ใน prod+mock ที่ใส่ไอคอน category `Menu` เลือกได้และแสดง selected
- ข้อมูลเพิ่ม: ไม่ได้ทดสอบ drag ด้วยนิ้ว/touch, ไม่ได้ทดสอบ keyboard-only drag; payload ของ Role (TC-ROL-006) เป็นของ UAM-ROL-04 ไม่อยู่ในรอบนี้

## ยังไม่ได้ทดสอบ / ข้อจำกัด
- ขั้นตอน Permissions (UAM-ROL-03), บันทึก Role (UAM-ROL-04), Edit role (UAM-ROL-05)
- TC-ROL-002..004 บน phone (TC ระบุ desktop)
- ไม่ได้เทียบกับ backend จริง

## สรุปผลต่อ test case (นับจากทุก step/build/viewport ที่รัน)

| TC | step ทั้งหมด | ผ่าน | ไม่ผ่าน |
|---|---|---|---|
| TC-ROL-001 | 16 | 16 | 0 |
| TC-ROL-002 | 4 | 4 | 0 |
| TC-ROL-003 | 8 | 7 | 1 |
| TC-ROL-004 | 8 | 8 | 0 |

รวม 36 step: ผ่าน 35, ไม่ผ่าน 1

### Step ที่ไม่ผ่าน

| TC | build/viewport | step | ผลจริง |
|---|---|---|---|
| TC-ROL-003 | demo/desktop1440 | 3 set group icon from app icon picker | icon options=0 selected="" |

## ผลจริงทุก step

คอลัมน์ "ผลจริง" ตัดที่ 420 ตัวอักษร — ข้อความเต็มอยู่ใน `results.json` · ภาพอยู่โฟลเดอร์เดียวกัน

| TC | build/vp | step | คาดหวัง | ผลจริง | ผล | หลักฐาน |
|---|---|---|---|---|---|---|
| TC-ROL-001 | prod/desktop1440 | 1 Add role -> p-steps 3 steps (desktop) | p-steps shows Role info / Menus & groups / Permissions | /setting/users-setting/roles/new steps="1 Role info 2 Menus & groups 3 Permissions" progress-bar-visible=false | ผ่าน | [prod-desktop1440-rol001-step1.png](prod-desktop1440-rol001-step1.png) |
| TC-ROL-001 | prod/desktop1440 | 3 Next with required fields empty | stays on step 1, errors shown | step-info-visible=true err-system="Select a system." err-name="Enter a role name." | ผ่าน | [prod-desktop1440-rol001-errors.png](prod-desktop1440-rol001-errors.png) |
| TC-ROL-001 | prod/desktop1440 | 2 fill + Next -> step 2; Back keeps data | step 2 tree visible; after Back: Example System B / QA Role X / qa desc | step2=true ; after Back system="Example System B" name="QA Role X" desc="qa desc" | ผ่าน | [prod-desktop1440-rol001-back-kept.png](prod-desktop1440-rol001-back-kept.png) |
| TC-ROL-001 | prod/desktop1440 | (info) step 3 reachable (content is UAM-ROL-03 placeholder) | step 3 opens | permissions-placeholder-visible=true text="Permissions Permissions are set in a later backlog item (UAM-ROL-03)." | ผ่าน | [prod-desktop1440-rol001-step3.png](prod-desktop1440-rol001-step3.png) |
| TC-ROL-002 | prod/desktop1440 | 1 add menu A (Example Screen) to structure | A in tree; A disabled/hidden in pool | pool before=[Example Screen,Report Screen] after=[Report Screen] tree= -Example Screen pool-text="1 of 2 not used yet" (before "2 of 2 not used yet") | ผ่าน | [prod-desktop1440-rol002-added.png](prod-desktop1440-rol002-added.png) |
| TC-ROL-002 | prod/desktop1440 | 2 remove A from role -> selectable again | A back in pool | tree=(empty) pool=[Example Screen,Report Screen] | ผ่าน | [prod-desktop1440-rol002-removed.png](prod-desktop1440-rol002-removed.png) |
| TC-ROL-003 | prod/desktop1440 | 1 create group then sub group (level 2) | G1 top, G2 nested one level | add-sub offered on level-1 group=true; tree= [G]G1 /    [G]G2 | ผ่าน | [prod-desktop1440-rol003-level2.png](prod-desktop1440-rol003-level2.png) |
| TC-ROL-003 | prod/desktop1440 | 2 attempt level-3 group | "Add sub group" not offered on level-2 group (cannot create) | add-sub on level-2 group count=0; options="Rename \| or \| change \| icon \| Move \| up \| Move \| down \| Move \| to \| Top \| level \| Delete \| group" | ผ่าน | [prod-desktop1440-rol003-no-level3.png](prod-desktop1440-rol003-no-level3.png) |
| TC-ROL-003 | prod/desktop1440 | 2b Move-to destinations for a group never include a level-2 group | G3 can move into G1 at most (not G2, would be level 3) | G3 move-to destinations=[G1] | ผ่าน | [prod-desktop1440-rol003-g3-dests.png](prod-desktop1440-rol003-g3-dests.png) |
| TC-ROL-003 | prod/desktop1440 | 3 set group icon from app icon picker | icon radio options shown; choosing one marks it selected | icon options=3 selected="menu-icon-5" | ผ่าน | [prod-desktop1440-rol003-icon.png](prod-desktop1440-rol003-icon.png) |
| TC-ROL-004 | prod/desktop1440 | 1 drag menu into group | Example Screen is under G1 (indented deeper than G1) | tree= [G]G1 /    -Example Screen /  -Report Screen | ผ่าน | [prod-desktop1440-rol004-drag-into-group.png](prod-desktop1440-rol004-drag-into-group.png) |
| TC-ROL-004 | prod/desktop1440 | 2 Move up/down button changes order | order changes (up) | top-level order before=[G1,Report Screen] after=[Report Screen,G1] | ผ่าน | [prod-desktop1440-rol004-move.png](prod-desktop1440-rol004-move.png) |
| TC-ROL-004 | prod/desktop1440 | 3 ⋯ -> Move to... group via keyboard (no drag) | Report Screen moves into G1 | Example Screen move-to options=[Top level]; used keyboard Enter on ⋯ then on "G1"; tree= [G]G1 /    -Example Screen /    -Report Screen | ผ่าน | [prod-desktop1440-rol004-moveto.png](prod-desktop1440-rol004-moveto.png) |
| TC-ROL-004 | prod/desktop1440 | 4 drop menu at top level (end zone) | Report Screen at top level (pad = min) | tree= [G]G1 /    -Example Screen /  -Report Screen | ผ่าน | [prod-desktop1440-rol004-toplevel.png](prod-desktop1440-rol004-toplevel.png) |
| TC-ROL-001 | prod/phone390 | 1 Add role -> progress bar on phone | progress bar (Step 1 of 3), p-steps hidden | steps-visible=false progress="Role info Step 1 of 3" aria-valuenow=1 | ผ่าน | [prod-phone390-rol001-step1.png](prod-phone390-rol001-step1.png) |
| TC-ROL-001 | prod/phone390 | 3 Next with required fields empty | stays on step 1, errors shown | step-info-visible=true err-system="Select a system." err-name="Enter a role name." | ผ่าน | [prod-phone390-rol001-errors.png](prod-phone390-rol001-errors.png) |
| TC-ROL-001 | prod/phone390 | 2 fill + Next -> step 2; Back keeps data | step 2 tree visible; after Back: Example System B / QA Role X / qa desc | step2=true ; after Back system="Example System B" name="QA Role X" desc="qa desc" | ผ่าน | [prod-phone390-rol001-back-kept.png](prod-phone390-rol001-back-kept.png) |
| TC-ROL-001 | prod/phone390 | (info) step 3 reachable (content is UAM-ROL-03 placeholder) | step 3 opens | permissions-placeholder-visible=true text="Permissions Permissions are set in a later backlog item (UAM-ROL-03)." | ผ่าน | [prod-phone390-rol001-step3.png](prod-phone390-rol001-step3.png) |
| TC-ROL-001 | demo/desktop1440 | 1 Add role -> p-steps 3 steps (desktop) | p-steps shows Role info / Menus & groups / Permissions | /setting/users-setting/roles/new steps="1 Role info 2 Menus & groups 3 Permissions" progress-bar-visible=false | ผ่าน | [demo-desktop1440-rol001-step1.png](demo-desktop1440-rol001-step1.png) |
| TC-ROL-001 | demo/desktop1440 | 3 Next with required fields empty | stays on step 1, errors shown | step-info-visible=true err-system="Select a system." err-name="Enter a role name." | ผ่าน | [demo-desktop1440-rol001-errors.png](demo-desktop1440-rol001-errors.png) |
| TC-ROL-001 | demo/desktop1440 | 2 fill + Next -> step 2; Back keeps data | step 2 tree visible; after Back: Example System B / QA Role X / qa desc | step2=true ; after Back system="Example System B" name="QA Role X" desc="qa desc" | ผ่าน | [demo-desktop1440-rol001-back-kept.png](demo-desktop1440-rol001-back-kept.png) |
| TC-ROL-001 | demo/desktop1440 | (info) step 3 reachable (content is UAM-ROL-03 placeholder) | step 3 opens | permissions-placeholder-visible=true text="Permissions Permissions are set in a later backlog item (UAM-ROL-03)." | ผ่าน | [demo-desktop1440-rol001-step3.png](demo-desktop1440-rol001-step3.png) |
| TC-ROL-002 | demo/desktop1440 | 1 add menu A (Example Screen) to structure | A in tree; A disabled/hidden in pool | pool before=[Example Screen,Report Screen] after=[Report Screen] tree= -Example Screen pool-text="1 of 2 not used yet" (before "2 of 2 not used yet") | ผ่าน | [demo-desktop1440-rol002-added.png](demo-desktop1440-rol002-added.png) |
| TC-ROL-002 | demo/desktop1440 | 2 remove A from role -> selectable again | A back in pool | tree=(empty) pool=[Example Screen,Report Screen] | ผ่าน | [demo-desktop1440-rol002-removed.png](demo-desktop1440-rol002-removed.png) |
| TC-ROL-003 | demo/desktop1440 | 1 create group then sub group (level 2) | G1 top, G2 nested one level | add-sub offered on level-1 group=true; tree= [G]G1 /    [G]G2 | ผ่าน | [demo-desktop1440-rol003-level2.png](demo-desktop1440-rol003-level2.png) |
| TC-ROL-003 | demo/desktop1440 | 2 attempt level-3 group | "Add sub group" not offered on level-2 group (cannot create) | add-sub on level-2 group count=0; options="Rename \| or \| change \| icon \| Move \| up \| Move \| down \| Move \| to \| Top \| level \| Delete \| group" | ผ่าน | [demo-desktop1440-rol003-no-level3.png](demo-desktop1440-rol003-no-level3.png) |
| TC-ROL-003 | demo/desktop1440 | 2b Move-to destinations for a group never include a level-2 group | G3 can move into G1 at most (not G2, would be level 3) | G3 move-to destinations=[G1] | ผ่าน | [demo-desktop1440-rol003-g3-dests.png](demo-desktop1440-rol003-g3-dests.png) |
| TC-ROL-003 | demo/desktop1440 | 3 set group icon from app icon picker | icon radio options shown; choosing one marks it selected | icon options=0 selected="" | **ไม่ผ่าน** | [demo-desktop1440-rol003-icon.png](demo-desktop1440-rol003-icon.png) |
| TC-ROL-004 | demo/desktop1440 | 1 drag menu into group | Example Screen is under G1 (indented deeper than G1) | tree= [G]G1 /    -Example Screen /  -Report Screen | ผ่าน | [demo-desktop1440-rol004-drag-into-group.png](demo-desktop1440-rol004-drag-into-group.png) |
| TC-ROL-004 | demo/desktop1440 | 2 Move up/down button changes order | order changes (up) | top-level order before=[G1,Report Screen] after=[Report Screen,G1] | ผ่าน | [demo-desktop1440-rol004-move.png](demo-desktop1440-rol004-move.png) |
| TC-ROL-004 | demo/desktop1440 | 3 ⋯ -> Move to... group via keyboard (no drag) | Report Screen moves into G1 | Example Screen move-to options=[Top level]; used keyboard Enter on ⋯ then on "G1"; tree= [G]G1 /    -Example Screen /    -Report Screen | ผ่าน | [demo-desktop1440-rol004-moveto.png](demo-desktop1440-rol004-moveto.png) |
| TC-ROL-004 | demo/desktop1440 | 4 drop menu at top level (end zone) | Report Screen at top level (pad = min) | tree= [G]G1 /    -Example Screen /  -Report Screen | ผ่าน | [demo-desktop1440-rol004-toplevel.png](demo-desktop1440-rol004-toplevel.png) |
| TC-ROL-001 | demo/phone390 | 1 Add role -> progress bar on phone | progress bar (Step 1 of 3), p-steps hidden | steps-visible=false progress="Role info Step 1 of 3" aria-valuenow=1 | ผ่าน | [demo-phone390-rol001-step1.png](demo-phone390-rol001-step1.png) |
| TC-ROL-001 | demo/phone390 | 3 Next with required fields empty | stays on step 1, errors shown | step-info-visible=true err-system="Select a system." err-name="Enter a role name." | ผ่าน | [demo-phone390-rol001-errors.png](demo-phone390-rol001-errors.png) |
| TC-ROL-001 | demo/phone390 | 2 fill + Next -> step 2; Back keeps data | step 2 tree visible; after Back: Example System B / QA Role X / qa desc | step2=true ; after Back system="Example System B" name="QA Role X" desc="qa desc" | ผ่าน | [demo-phone390-rol001-back-kept.png](demo-phone390-rol001-back-kept.png) |
| TC-ROL-001 | demo/phone390 | (info) step 3 reachable (content is UAM-ROL-03 placeholder) | step 3 opens | permissions-placeholder-visible=true text="Permissions Permissions are set in a later backlog item (UAM-ROL-03)." | ผ่าน | [demo-phone390-rol001-step3.png](demo-phone390-rol001-step3.png) |
