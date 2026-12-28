# Prompt Drive — ความคืบหน้าและข้อมูลส่งต่องาน

อัปเดตล่าสุด: **2026-12-28** · เขตเวลา: Asia/Bangkok

เอกสารนี้เป็นจุดเริ่มต้นของทุก session และต้องอัปเดตไปกับทุก commit ตาม [AGENTS.md](../AGENTS.md) ใช้ Git และโค้ดปัจจุบันตรวจสอบประกอบเสมอ

## ภาพรวมล่าสุด

- เป้าหมาย: เว็บเช่ารถสำหรับ portfolio ที่ผู้เข้าชมทดลอง flow ลูกค้าและแอดมินได้ครบ โดยใช้ demo payment
- สถานะ: flow หลักมีครบแล้ว อยู่ช่วงแก้ความถูกต้อง เก็บงาน และยืนยันความพร้อมของเว็บที่ deploy
- งานรอบปัจจุบัน: ทำ backlog ฝั่งโค้ดและรูปโปรไฟล์แล้ว; การตรวจ Login รอบล่าสุด API กลับมาตอบ JSON และบัญชีทดสอบ login สำเร็จ แต่ยังไม่ทราบสาเหตุ Cloudflare block ที่เกิดก่อนหน้า
- ประเมินความคืบหน้าสำหรับ scope portfolio ประมาณ **85–90%** ณ วันที่ตรวจ เป็นการประเมินคร่าว ๆ ตามขอบเขตฟีเจอร์
- ฐานของงาน frontend รอบนี้: `770e35f` — `Update booking flows, payment UI, and profile management` บน `feature/kay/update-small-UI`
- Backend เป็นอีก repo ชื่อ `car-rental-backend` ตรวจ HEAD ล่าสุดได้ `e45c40b` — `Update booking lifecycle, profile editing, and image uploads` บน `main` เมื่อ 2026-12-27
- Backend มี URL บน Render; frontend ที่ตรวจได้อยู่ที่ `localhost:3000` ยังไม่ยืนยัน URL ที่ deploy ผู้ใช้กำหนดแผนว่า **frontend จะใช้ Vercel** (2026-12-27) ไม่ได้สั่งให้ deploy ในรอบนี้
- บันทึกงาน frontend รอบนี้ใน commit เดียวกับเอกสารนี้ ส่วนงาน backend อยู่ใน repo แยก ยังไม่มีการ push หรือ deploy งานรอบนี้

สถาปัตยกรรม วิธีติดตั้ง และวิธีลองแอปอยู่ใน [README](../README.md) ไม่ต้องสร้างแอปหรือ API client ใหม่เพื่อทำงานต่อ

## ฟีเจอร์ที่มีในโค้ดแล้ว

| ส่วน | สิ่งที่มีแล้ว |
| --- | --- |
| บัญชีผู้ใช้ | Signup, Login, Logout, password criteria, แสดง/ซ่อนรหัสผ่าน, JWT ใน httpOnly cookie |
| ค้นหาและดูรถ | เลือกวันเวลา, ค้นหารถว่าง, กรองและเรียงรถ, รายละเอียดและแกลเลอรีรูป |
| การจอง | สร้าง booking, คำนวณราคาฝั่ง backend, ยกเลิก, หน้า details; confirmation อนุญาตเฉพาะ confirmed/completed |
| Demo payment | ทดลองสำเร็จ/ไม่ผ่าน, จ่ายซ้ำโดยใช้ booking เดิม, expiry picker, CVV แบบซ่อน, แสดงแบรนด์บัตร |
| Booking lifecycle | Backend มี pending hold 15 นาที, หน้าเว็บใช้ expiresAt/แสดงเวลาที่เหลือ/refresh เมื่อครบ; ยืนยัน concurrency กับ Nest/MongoDB ในเครื่องรอบนี้ |
| My Bookings | Tabs สถานะ, search, filter, sort, pagination, รูปรถและวันเวลา |
| Profile | แก้ชื่อและอีเมล, แสดงรูปปัจจุบัน/preview ก่อนอัปโหลด, รูปตรงกันใน Profile/navbar, fallback เมื่อไม่มีรูปหรือโหลดไม่ได้ |
| Admin | เพิ่ม/แก้ไข/ลบรถ, อัปโหลดหลายรูป, เลือกปก/นำรูปออก, เปลี่ยนสถานะรถและ booking |
| API และ UI | Timeout, error/retry, แปลง HTML/challenge เป็นข้อความที่อ่านได้, offline feedback, dark mode, shared Input/Select/datepicker/dialogs |

## งานที่เหลือ

สถานะที่ใช้: **TODO**, **IN_PROGRESS**, **BLOCKED**, **DONE** อัปเดตแต่ละแถวเมื่อเริ่มงานหรือมีหลักฐานยืนยันว่าเสร็จแล้ว

ลำดับ: **P0** = แก้ความถูกต้องก่อน · **P1** = เก็บก่อนส่งพอร์ต · **P2** = ปรับปรุงต่อเมื่อแกนหลักพร้อม

| ID | ลำดับ | สถานะ | งาน / หลักฐานปัจจุบัน | เงื่อนไขที่ถือว่าเสร็จ |
| --- | --- | --- | --- | --- |
| 11 | P0 | IN_PROGRESS | รอบก่อน Render ตอบ 429/challenge; รอบล่าสุด 2026-12-27 deployment checks ผ่าน 6/6 และ login ด้วยบัญชีทดสอบจริงสำเร็จ; ไม่ได้แก้กฎ hosting | ยังต้องหาสาเหตุ/ติดตามการบล็อกเป็นช่วง ๆ และทดสอบซ้ำผ่าน frontend จริงหลัง idle; การฟื้นตัวครั้งนี้ไม่ได้ยืนยันว่าจะไม่เกิดซ้ำ |
| 12 | P1 | DONE | คลิกรูปโปรไฟล์หรือดินสอมุมล่างขวาเพื่อเลือกไฟล์ มี preview ก่อนบันทึกและใช้รูปเดียวกันใน Profile/navbar | ผ่านใน browser กับ API model; upload validation ของ Nest ตรวจแยก; ยังไม่ยืนยันการอัปโหลดผ่าน deployed frontend |
| 13 | P1 | DONE | My Bookings search ใช้ shared Input; shared Select เปลี่ยนเป็น radius 10px เท่ากับ Pick-up field | Browser ตรวจ computed radius ของ search/Status/Sort, label ไม่ focus select และ backdrop ปิดได้ |
| 01 | P0 | DONE | หน้า confirmation redirect pending/cancelled ไป details; confirmed/completed แสดงผลสำเร็จได้ | Browser regression สำหรับ pending/cancelled/confirmed ผ่าน |
| 02 | P1 | BLOCKED | เอา guest demo ที่ยืนยันไม่ได้ออก; แสดง label เฉพาะตั้ง `NEXT_PUBLIC_DEMO_ACCOUNT`; README อธิบาย fixture ในเครื่องตรงกัน | ยังต้องกำหนดบัญชี demo ที่อนุญาตให้เผยแพร่; บัญชีทดสอบส่วนตัว login ผ่านแล้วแต่ไม่ได้นำมาเผยแพร่ |
| 03 | P1 | DONE | About/Footer ใช้ SITE_LINKS เดียวกัน อีเมลอิงช่องทางเดิมของเจ้าของ และ GitHub ตรงกับ repo จริง | ตรวจ remote และ GitHub repo API; ไม่มีอีเมลตัวอย่าง/ลิงก์ GitHub หน้าแรกในสองหน้านี้ |
| 04 | P1 | BLOCKED | ยังไม่พบ URL frontend ใน repo/GitHub; GitHub homepage ว่าง, deployments/statuses/check-runs ว่าง; Render Dashboard ต้องยืนยันบัญชี | แผนผู้ใช้: FE ใช้ Vercel, BE ใช้ Render; ยังไม่ได้ deploy FE หรือยืนยัน release/flow สาธารณะ และ cold start จริงยังไม่ได้ทดสอบ |
| 05 | P1 | DONE | Playwright runner/tests 10 ข้อใน repo และ GitHub Actions สำหรับ install/test/lint/build/browser; ผ่านในเครื่อง | Hosted CI ยังไม่รันสำหรับ commit นี้; browser ใช้ API model แยกจากข้อมูลจริง |
| 06 | P2 | DONE | ชนิดข้อมูล/mapper/action รับ expiresAt; แสดง deadline และ countdown, ปิดจ่าย/refresh เมื่อหมดเวลา | Unit 3 ข้อและ browser expiry ผ่าน; ไม่ประกาศ countdown ทุกวินาทีผ่าน live region |
| 07 | P2 | DONE | Admin แบ่งหน้าละ 20, ดึงรถซ้ำครั้งเดียวต่อหน้า และ cache allUsers ต่อ server render | Browser ทดสอบ 53 records เปิดหน้าที่ 3 ได้ 13 records; allUsers ถูกเรียกครั้งเดียวใน render แรก |
| 08 | P2 | DONE | Backend รับ search 100 ตัวอักษรแบบ literal ตามชื่อรถ/booking ID ก่อนนับและแบ่งหน้า; รักษา ownership/status และ stable sort | Nest/MongoDB + Postman ผ่าน; browser ยืนยันหนึ่ง request ต่อหน้าค้นหา และ fallback สำหรับ API เก่าที่ไม่มี meta.searchApplied; ต้อง deploy BE จึงใช้ server search จริง |
| 09 | P2 | DONE | ลบ car.mock.ts, booking.mock.ts, payment.mock.ts ที่ไม่ถูก import; คง simulation สำหรับ tests ไว้ | ตรวจ reference แล้ว; unit/lint/build/browser ผ่าน; รายงานเก่ายังคงเดิมตามวันที่ |
| 10 | P2 | IN_PROGRESS | Backend มี lifecycle/audit อ่านอย่างเดียว + tests 2 ข้อ; ตรวจ Cloudinary จริงพบ 0 ไฟล์ใน prompt-drive/ จึงไม่มี candidate ให้ลบ | รูป legacy นอก namespace ยังไม่แตะ; หากต้องล้างรูปเก่า ต้องยืนยันทุกจุดที่อ้างอิง/backup และ review public IDs ก่อนลบจริง ไม่มี auto-delete |

### จุดเริ่มต้นในโค้ด

- **01:** [หน้า confirmation](<../src/app/(dashboard)/bookings/[bookingId]/confirmation/page.tsx>) และ [booking service](../src/features/bookings/booking.service.ts)
- **02–03:** [demo account](../src/features/auth/auth.constant.ts), [Login](../src/features/auth/login-form.component.tsx), [About](<../src/app/(marketing)/about/page.tsx>), [Footer](../src/core/components/footer.component.tsx)
- **04–05:** [หลักฐานการทดสอบเดิม](full-test-2026-12-07.md), [verification results](verification-results.md), [package scripts](../package.json), [Postman](../postman/)
- **06:** [ชนิดข้อมูล booking](../src/core/types/booking.type.ts), [mapper](../src/features/bookings/booking.service.ts), [Booking Details](<../src/app/(dashboard)/bookings/[bookingId]/page.tsx>), [payment form](../src/features/bookings/booking-form.component.tsx)
- **07–08:** [Admin bookings](<../src/app/(dashboard)/admin/bookings/page.tsx>), [auth service](../src/features/auth/auth.service.ts), [My Bookings](<../src/app/(dashboard)/bookings/page.tsx>), [booking service](../src/features/bookings/booking.service.ts)
- **09–10:** mock ที่ไม่ใช้ถูกลบแล้ว; [image editor](../src/features/cars/car-image-editor.component.tsx), [profile](../src/features/auth/profile-card.component.tsx); ฝั่ง backend ดู `docs/image-lifecycle.md` และ `scripts/audit-cloudinary.cjs`
- **11–13:** [upstream errors](../src/core/utils/upstream-error.util.ts), [Avatar](../src/core/components/avatar.component.tsx), [shared Input](../src/core/components/input.component.tsx), [shared Select](../src/core/components/select.component.tsx), [browser tests](../tests/e2e/core-flows.spec.ts)

### ฟีเจอร์ต่อยอดที่ยังไม่อยู่ในงานจำเป็นก่อนส่งพอร์ต

- ลืมรหัสผ่าน / เปลี่ยนรหัสผ่าน / ยืนยันอีเมล
- อีเมลยืนยันการจองและแจ้งเตือน
- Dashboard สรุปการจองและรายได้สำหรับแอดมิน
- QR payment หรือ payment gateway แบบ sandbox; การรับเงินจริงต้องเป็นงานแยกที่กำหนดขอบเขตใหม่

## ผลตรวจที่ยืนยันล่าสุด

### 2026-12-27 — ตรวจ repo ในเครื่อง

| การตรวจ | ผล | ขอบเขต |
| --- | --- | --- |
| `npm test` | ผ่าน 40 ข้อ | Unit tests ใน frontend repo |
| `npm run lint` | ผ่าน | Frontend repository |
| `npx tsc --noEmit --incremental false` | ผ่าน | TypeScript; รอบนี้ใช้ Node 22.22.3 |
| `NEXT_E2E=1 npm run build` | ผ่าน | Production build ใน .next-e2e แยกจาก dev server |
| `npm run test:e2e` | ผ่าน 10 ข้อ | Chromium/Next dev/API model; ไม่ใช่ deployed backend |
| Backend build + unit | ผ่าน build, 42 tests/11 suites | ตรวจ source ชุดเดียวกับที่นำไปใช้ใน repo backend; TypeScript ใน repo จริงผ่านด้วย |
| Backend HTTP/MongoDB | ผ่าน 12 กลุ่ม | Nest จริง + replica set/fixture ในเครื่อง; ไม่มี Atlas writes |
| Saved local Postman flows | ผ่าน 18 requests/31 assertions | Nest จริง + fixture ในเครื่อง; รวม search และ ownership |
| Postman lint | ผ่าน flows 18 และ contract templates 4 requests, ไม่มี errors/warnings | Collections ที่เก็บใน repo |
| Deployed API probes | รอบล่าสุดผ่าน 6/6; รอบก่อนล้มเหลว 5/6 | GET cars 200 JSON หลังรอ 32.5 วินาที; empty login 400 JSON; ล่าสุดไม่มี challenge |
| Deployed login with supplied test account | ผ่าน | ได้ access token/user; ไม่พิมพ์หรือบันทึก credentials/token ลงไฟล์; ยังไม่ได้ตรวจผ่าน browser frontend จริงในรอบนี้ |
| Image audit helpers | ผ่าน 2 ข้อ | ป้องกันรูปที่ถูกอ้างอิง/รูปใหม่/นอก namespace จากการเป็น candidate |
| Read-only Cloudinary audit | สำเร็จ, listed 0 / candidates 0 | ค้นเฉพาะ prompt-drive/ ใน configured cloud; ไม่มี DB writes/asset deletes; ไม่รวม legacy root assets |
| Hosted CI / Vercel deploy / public user flow | ยังไม่ได้ทำ | งานยังไม่ commit/push/deploy; frontend URL ยังไม่ยืนยัน |

Browser suite รอบแรกมี assertion รูปแบบ URL/จำนวนแถวที่คาดผิด แก้เฉพาะ test ให้ตรง DOM/page size แล้วรันชุดล่าสุดครบ 10 ข้อผ่าน ส่วน lint เคยสแกน output ของ Next test build เพิ่ม ignore ของ generated directories แล้วรันใหม่ผ่าน ไม่ได้ลดกฎกับ source code

### หลักฐานเก่า

- [Full test วันที่ 2026-12-07](full-test-2026-12-07.md): มีผล build, backend, HTTP/MongoDB, Postman, Cloudinary และ browser checks พร้อมขอบเขตและข้อจำกัด
- [Verification results](verification-results.md): ประวัติการตรวจและข้อควรตรวจเมื่อ deploy
- [Booking lifecycle](booking-lifecycle.md): ข้อตกลงเรื่อง expiry, payment retry, availability และ transactions
- [แผนรอบก่อน](implementation-plan.md): งาน implementation ที่ทำไว้แล้ว เป็นเอกสารย้อนหลัง; ข้อความว่า uncommitted และจำนวน tests ในเอกสารนั้นอ้างถึงตอนบันทึก

อย่านำผลทดสอบเก่ามาอ้างว่า deployment ปัจจุบันผ่านแล้ว และอย่าอ้างไฟล์ใน `/tmp` เป็นชุดทดสอบที่เครื่องใหม่มีให้ใช้

## บริบทที่ session ใหม่ต้องรักษา

- ใช้ Next.js App Router + React + TypeScript + Tailwind; TanStack Query สำหรับ server state, Zustand สำหรับ theme, Axios สำหรับ HTTP ตาม [README](../README.md)
- Stack ที่ผู้ใช้ยืนยัน: BE NestJS/TypeScript บน Node, Atlas/Mongoose, JWT/Passport/bcrypt, Swagger, Cloudinary; BE Render, FE วางแผน Vercel
- JWT อยู่ใน httpOnly cookie; route handler `/api/*` อ่าน cookie แล้วส่ง Bearer ไป Nest API ส่วน auth และ booking ใช้ Server Actions
- วันที่แสดงตามเวลาไทย; query ไป API เป็น ISO UTC และส่ง `startDate`/`endDate` เป็นคู่ ห้ามลบ 7 ชั่วโมงซ้ำหลังใช้ `toISOString()`
- Payment เป็น demo และต้องจ่ายซ้ำผ่าน booking เดิมได้; อย่า retry payment mutation อัตโนมัติ
- Cloudinary credentials อยู่ใน environment ของ backend เท่านั้น ไม่ใส่ใน frontend หรือเอกสาร
- ข้อมูล fixture สำหรับทดสอบในเครื่องดูจาก README/คู่มือ backend; ไม่คัดลอกบัญชีส่วนตัวจากแชตลง Git
- ทำเฉพาะขอบเขตที่ผู้ใช้สั่ง ไม่เริ่มแก้ backlog ทั้งหมดเพราะอ่านเอกสารนี้ และไม่ติดตั้งเครื่องมือเพิ่มโดยไม่จำเป็น
- รักษาโครงสร้าง feature-based และ shared components; interactive UI ทุกตัวต้องมี `data-testid` ที่ชื่อชัดเจนและไม่ซ้ำใน view เดียวกัน
- ทำงานกับ backend แยก repo เมื่อได้รับโจทย์ที่เกี่ยวข้อง ตรวจสถานะ Git ของแต่ละ repo เอง ไม่สมมติว่ารวม commit/deploy ไปแล้ว

## เริ่ม session ใหม่อย่างไร

1. อ่าน [AGENTS.md](../AGENTS.md), เอกสารนี้ และ [README](../README.md)
2. รัน `git status --short --branch` กับ `git log -5 --oneline` ตรวจ branch/งานค้างจริงก่อนแก้ไฟล์
3. เทียบคำสั่งล่าสุดของผู้ใช้กับ backlog อย่ารื้อฟีเจอร์ที่ทำแล้วจากความเข้าใจในแชตเก่า
4. ดูสถานะล่าสุดก่อนเริ่ม: **01 เสร็จแล้ว**; งานถัดไปคือข้อ **11** ที่ติด provider จากนั้น **02/04** และตัดสินใจ scope รูป legacy ใน **10** อย่ารื้อฟีเจอร์ที่เสร็จจาก backlog เก่า
5. ใช้ commands ใน README สำหรับติดตั้งและรัน ตรวจ environment ของเครื่องปัจจุบัน และทดสอบเฉพาะขอบเขตที่เกี่ยวข้อง
6. ก่อน commit ทำตาม checklist ด้านล่าง แล้วส่งต่อผลและงานถัดไปให้ชัดเจน

### Skills ที่เกี่ยวข้อง

ใช้ skill ที่มีอยู่ใน session ตามงาน: `clean-code`, `datatest-rule` สำหรับ interactive UI และ `modern-web-guidance` สำหรับงาน UI/CSS; ใช้ `handoff` เมื่อจัดข้อมูลส่งต่อ และเลือก Postman skill ที่ตรงงานเมื่อเปลี่ยนหรือทดสอบ API อ่านข้อกำหนดจริงของ skill ก่อนใช้

## Checklist ก่อนทุก commit

- [ ] อัปเดตวันที่และสถานะปัจจุบันเมื่อมีสิ่งเปลี่ยน
- [ ] อัปเดตสถานะงานใน backlog ที่เกี่ยวข้อง โดยคง ID เดิมและงานที่ยังไม่เสร็จ
- [ ] เพิ่มบันทึกรอบงานด้านล่าง: เปลี่ยนอะไร, ตรวจอะไร/ผล, ไม่ได้ตรวจอะไร และทำอะไรต่อ
- [ ] ใช้ base commit ที่ตรวจเป็นจุดอ้างอิงได้ ไม่ต้องเดา hash ของ commit ที่ยังไม่ได้สร้าง
- [ ] Stage `docs/project-progress.md` ไปพร้อมกับงาน และตรวจ `git diff --cached --name-only` ว่ามีเอกสารนี้
- [ ] ระบุข้อจำกัดจริง ไม่เติมผลทดสอบที่ไม่ได้รัน และไม่ใส่ข้อมูลลับ

งานเล็กหรือ docs-only อัปเดตบันทึกสั้น ๆ หนึ่งรายการก็พอ ประวัติ commit ของเอกสารดูได้ด้วย `git log --oneline -- docs/project-progress.md`

กติกานี้ให้ agent อัปเดตเนื้อหาก่อน commit; Git ไม่สามารถสรุปความคืบหน้าทางความหมายแทนได้ ถ้า commit ด้วยตัวเองต้องอัปเดตเอกสารนี้ด้วย

## บันทึกรอบงาน

เพิ่มรายการใหม่ไว้ด้านบน ใช้รูปแบบ: วันที่ · สิ่งที่ทำ · ผลตรวจ/ข้อจำกัด · งานถัดไป

### 2026-12-28 — บันทึกงาน frontend และปรับตัวเลือกไฟล์รูป

- รวมงาน frontend จากรอบเก็บ backlog 01–13 รวมถึงการค้นหาและแบ่งหน้าการจอง วันหมดอายุ ระบบแสดงข้อผิดพลาดจาก API และชุดทดสอบ CI โดยคงสถานะงานที่ยังเปิดไว้ตามตาราง
- ข้อ 12: เอาช่อง Choose File ออกจากหน้าที่ผู้ใช้เห็น เลือกรูปโปรไฟล์โดยคลิกรูปหรือดินสอขนาดเล็กที่มุมล่างขวา ส่วน Admin ใช้ Browse และลากวางรูปรถได้
- ผลตรวจจากรอบแก้ UI: lint และ TypeScript ผ่านหลังย้ายไอคอน ส่วน Playwright ผ่าน 10/10 ก่อนปรับตำแหน่งและขนาดไอคอน โดยทดสอบคลิกรูปและ Browse จริงกับ API model ไม่ได้รัน production build หรือ browser suite ซ้ำหลังปรับไอคอน และยังไม่ได้ทดสอบการบันทึกรูปผ่านเว็บที่ deploy
- งานถัดไป: ติดตาม Render ตามข้อ 11 และยืนยันบัญชี demo กับ URL ของ Vercel ตามข้อ 02/04

### 2026-12-27 — ตรวจข้อความ service unavailable ตอน Login

- ผู้ใช้พบ `The service is temporarily unavailable. Please try again later.`; trace ยืนยันข้อความมาจาก `getUpstreamError` เมื่อ response มี `cf-mitigated: challenge`
- รัน saved deployment checks อีกครั้ง: 2 requests/6 assertions ผ่านทั้งหมด; cars 200 JSON ใช้เวลาประมาณ 32.5 วินาที และ login body ว่างถึง API validation ได้ 400 JSON
- ทดสอบ login จริงด้วยบัญชีที่ผู้ใช้ให้ไว้สำเร็จ ได้ token/user โดยตัดข้อมูลลับออกจาก output และไม่เก็บลง repo
- Postman `--body -` ในเครื่องส่งเครื่องหมายลบเป็น body จึงได้ JSON parse error ใน probe แรก; เปลี่ยนไปใช้ JSON body ตรงตาม API แล้วสำเร็จ ไม่ใช่ปัญหาบัญชี
- ยังไม่ได้แก้ application code, environment หรือค่าป้องกันบน Render ในรอบนี้ จัดข้อ 11 เป็น IN_PROGRESS เพื่อติดตามเหตุ block ชั่วคราว; ไม่สรุปว่าเวลา 32.5 วินาทียืนยัน cold start ได้โดยไม่มี provider logs
- ยังไม่ได้ยืนยัน login ผ่าน browser frontend ของผู้ใช้ในรอบนี้; แจ้งให้กด Log in ใหม่หลัง API กลับมา และเก็บข้อ 04 ไว้สำหรับ public deployment verification

### 2026-12-27 — เก็บ backlog, avatar, search และแผน deployment

- ผู้ใช้ยืนยัน avatar ต้องขึ้น Profile/navbar, radius ของ My Bookings ให้ใช้ shared fields และ FE อนาคตจะใช้ Vercel ตาม stack ใน README
- ปิดงานโค้ด 01/03/05/06/07/08/09/12/13; เตรียม label demo แบบ optional และตัวตรวจรูปอ่านอย่างเดียวใน 10 โดยไม่แตะ private credentials
- งาน backend 9 ไฟล์อยู่ใน repo จริงแล้ว: search DTO/service, car-name lookup, DTO/HTTP tests, คู่มือ readiness, image audit + tests/คู่มือ lifecycle ไม่ได้แก้ .env หรือ commit/backend deploy
- ผลตรวจล่าสุดตามตาราง: FE unit 40, browser 10, lint/TypeScript/production build ผ่าน; BE unit 42, HTTP/MongoDB 12 กลุ่ม และ Postman 18 requests/31 assertions ผ่าน
- Cloudinary audit จริงอ่านอย่างเดียวสำเร็จ 2026-12-27 08:01 UTC: namespace prompt-drive/ ว่าง ไม่มีรูปถูกลบ รูป legacy และการใช้นอกแอปยังไม่ยืนยัน
- Live Postman ตรวจซ้ำยัง 429/challenge; cf-ray ของ login รอบท้าย `a706d5debcc39102-BKK` และ cars `a706d5dc1dc29102-BKK` ใช้ประกอบการตรวจของเจ้าของ Render ได้ ไม่มีการแก้ hosting protections
- ตรวจ GitHub ไม่พบ URL/ประวัติ deploy FE; หน้า Render ต้องยืนยันบัญชี จึงไม่อนุญาตแอปหรือเปลี่ยน account ให้ผู้ใช้ ยังไม่สรุปว่าไม่เคย deploy
- ยังไม่รัน hosted CI, ไม่ทดสอบ upload ผ่าน deployed frontend, ไม่ยืนยัน public demo/cold start และไม่ได้ commit/push/deploy
- ตรวจลิงก์ relative ในเอกสารส่งต่อ 5 ไฟล์และ whitespace ทั้งสอง repo ผ่าน; ปิด Nest/MongoDB ที่สร้างชั่วคราวสำหรับ tests แล้ว dev server ของผู้ใช้ยังอยู่ตามเดิม
- ถัดไป: เจ้าของ Render ตรวจข้อ 11 ให้ API กลับมา JSON ก่อน จากนั้นยืนยันบัญชี demo และ deploy/ทดสอบ FE บน Vercel เมื่อผู้ใช้สั่ง งาน local พร้อมตรวจ diff/commit ต่อได้โดยคง progress document ไปด้วย

### 2026-12-27 — เริ่ม backlog และตรวจ Login

- ผู้ใช้ให้เริ่มงาน 01–10 และยืนยัน scope รูปโปรไฟล์ตามข้อ 12
- เพิ่ม [deployment checks](../postman/collections/deployment-checks/) แบบไม่ใช้ credentials: GET cars และ POST login ด้วย body ว่าง เพื่อแยก API validation ออกจากหน้า challenge
- Postman collection lint ผ่าน; รันจริง 2 requests/6 assertions: ผ่าน 1 ไม่ผ่าน 5, exit 1 เพราะ upstream ตอบ 429; login มี `content-type: text/html` และ `cf-mitigated: challenge`
- จัดข้อ 11 เป็น BLOCKED ที่ชั้นผู้ให้บริการ; ยังไม่มีสิทธิ์ตรวจ/แก้กฎในบัญชี Render จึงยังไม่ยืนยันว่าปัญหา Login จริงหายแล้ว
- ทำงานใน repo ต่อ โดยเริ่มการแสดง avatar และแก้ confirmation; ยังไม่ได้ commit/push/deploy

### 2026-12-27 — ตั้งเอกสารติดตามความคืบหน้า

- สรุปสถานะจาก frontend `770e35f`; ตรวจ HEAD ของ backend ได้ `e45c40b`
- บันทึกฟีเจอร์ที่มีแล้วและ backlog **01–10** โดยยังไม่ได้แก้รายการเหล่านี้
- เพิ่มกติกาเริ่ม session/อัปเดตก่อน commit ใน AGENTS และลิงก์เอกสารจาก README
- ผลตรวจแอปล่าสุดในวันนี้: tests 34 ข้อ, lint และ TypeScript ผ่าน ตามตารางข้างต้น
- งานเอกสารรอบนี้: ตรวจลิงก์ relative และ whitespace; ไม่ได้รันแอปหรือ build ซ้ำเพราะไม่มี application code เปลี่ยน
- ถัดไป: เมื่อผู้ใช้ให้เริ่ม implementation ให้ยืนยันและแก้ข้อ **01** ก่อน แล้วอัปเดตผลและ backlog ในเอกสารนี้
