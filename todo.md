# Project TODO - ระบบงานงบประมาณ

## Phase 1: ออกแบบฐานข้อมูลและสร้าง Schema
- [x] ออกแบบตาราง projects (โครงการ)
- [x] ออกแบบตาราง activities (กิจกรรม)
- [x] ออกแบบตาราง requests (คำขอ)
- [x] เพิ่ม role สำหรับผู้ใช้หลายบทบาท
- [x] Generate migration และ execute SQL

## Phase 2: พัฒนา Backend API และ Database Helpers
- [x] สร้าง database helpers สำหรับ projects
- [x] สร้าง database helpers สำหรับ activities
- [x] สร้าง database helpers สำหรับ requests
- [x] สร้าง tRPC procedures สำหรับ projects
- [x] สร้าง tRPC procedures สำหรับ activities
- [x] สร้าง tRPC procedures สำหรับ requests
- [x] สร้าง tRPC procedures สำหรับการอนุมัติ

## Phase 3: สร้าง UI Components และระบบ Authentication
- [x] ออกแบบ color palette และ typography
- [x] สร้างหน้า Login พร้อมเลือกบทบาท
- [x] สร้าง DashboardLayout พร้อม sidebar navigation
- [x] สร้าง role-based navigation menu
- [x] จัดการ authentication state

## Phase 4: พัฒนาหน้าจัดการโครงการและกิจกรรม
- [x] หน้าจัดการโครงการ (เพิ่ม/ลบ)
- [x] หน้าจัดการกิจกรรม (เพิ่ม/แก้ไข/ลบ)
- [x] แสดงงบประมาณ 4 ประเภทในแต่ละกิจกรรม
- [x] ระบบกรองและค้นหา

## Phase 5: พัฒนาระบบคำขอและการอนุมัติ
- [x] หน้าสร้างคำขอใหม่ (ขอซื้อ/จ้าง, ยืม, เบิก, ล้างหนี้)
- [x] หน้าตัดงบประมาณ (Budget Officer)
- [x] หน้าอนุมัติรองผู้อำนวยการ
- [x] หน้าอนุมัติผู้อำนวยการ
- [x] หน้าคืนเงินยืม (Finance)
- [x] หน้าดูคำขอของตัวเอง (Planner)
- [x] แสดง status badge ตามสถานะ

## Phase 6: สร้างหน้าสรุปภาพรวมและระบบรายงาน PDF
- [x] หน้าสรุปภาพรวมงบประมาณ
- [x] แสดงงบประมาณแยกตามประเภท
- [x] แสดงสรุปตามกลุ่มงาน
- [x] ตารางรายละเอียดโครงการ
- [x] ระบบกรองข้อมูล
- [x] ฟีเจอร์ส่งออก PDF

## Phase 7: ทดสอบระบบและปรับปรุง
- [x] ทดสอบ flow การสร้างโครงการและกิจกรรม
- [x] ทดสอบ flow การสร้างคำขอและอนุมัติ
- [x] ทดสอบการตัดงบประมาณ
- [x] ทดสอบการคำนวณยอดคงเหลือ
- [x] ทดสอบ role-based access control
- [x] เขียน vitest tests
## Phase 8: นำเสนอผลลัพธ์และสร้าง Checkpoint
- [x] ตรวจสอบ UI/UX ทั้งหมด
- [x] สร้าง checkpoint
- [x] นำเสนอผลงานให้ผู้ใช้

## Bug Fixes & New Features
- [x] สร้างหน้าคำขอทั้งหมด (All Requests) - แสดงคำขอทั้งหมดในระบบแยกตามสถานะ
- [x] เพิ่ม route /dashboard/all-requests
- [x] เพิ่มปุ่มในเมนู Dashboard สำหรับเข้าถึงหน้าคำขอทั้งหมด

## Feature: Export Excel
- [x] สร้าง utility function สำหรับ export คำขอเป็น Excel
- [x] เพิ่มปุ่ม Export Excel ในหน้า All Requests
- [x] ทดสอบ export Excel

## Feature: Google Sheets Two-way Sync
- [ ] สร้าง Backend API สำหรับ Sync ข้อมูล
- [ ] สร้าง tRPC procedures สำหรับ Sync
- [ ] สร้าง Google Apps Script สำหรับ Real-time Sync
- [ ] ตั้งค่า Webhook สำหรับการอัปเดตข้อมูล
- [ ] เพิ่ม UI สำหรับการจัดการ Sync
- [ ] ทดสอบ Two-way Sync
