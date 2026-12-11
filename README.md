# Shortener
🔗 Free &amp; Serverless URL Shortener built with GitHub Pages and Google Sheets (Apps Script). Supports custom aliases, auto-database setup, and real-time click tracking.


# 🔗 Serverless URL Shortener (GitHub Pages + Google Sheets)

ระบบเว็บย่อลิงก์ (URL Shortener) แบบ **Serverless 100%** ใช้งานได้ฟรีตลอดชีพ โฮสต์หน้าเว็บผ่าน **GitHub Pages** และใช้ **Google Sheets + Google Apps Script** เป็นฐานข้อมูลและ API

---

## ✨ ฟีเจอร์หลัก (Features)
* **ฟรี 100% ไม่มีค่าเช่า Server:** ทำงานผ่าน GitHub Pages และ Google Apps Script
* **ตั้งชื่อย่อเองได้ (Custom Alias):** เลือกได้ว่าจะให้ระบบสุ่มรหัส 5 ตัวอักษร หรือตั้งชื่อเอง (เช่น `?c=promo2026`)
* **Auto Database Setup:** มีฟังก์ชัน `setupDatabase()` กดรันครั้งเดียวสร้างตาราง หัวข้อ และข้อมูลตัวอย่างใน Google Sheets ให้อัตโนมัติ
* **นับยอดคลิก (Click Analytics):** บันทึกวันเวลาที่สร้างและนับจำนวนการกดเข้าชมแบบเรียลไทม์ลงใน Google Sheets
* **Single-File Frontend:** โค้ดหน้าเว็บ (`index.html`) รวม HTML, CSS และ JS ไว้ในไฟล์เดียว น้ำหนักเบา โหลดไว รองรับหน้าจอมือถือ

---

## 📂 โครงสร้างไฟล์ในโปรเจกต์ (Project Structure)

```text
├── index.html    # หน้าเว็บหลักสำหรับสร้างลิงก์ย่อ และทำหน้าที่ Redirect ไปยังปลายทาง
├── code.gs       # โค้ดฝั่ง Backend สำหรับนำไปวางใน Google Apps Script
└── README.md     # คู่มือการติดตั้งและใช้งาน
```

---

## 🚀 ขั้นตอนการติดตั้ง (Setup Guide)

### ขั้นตอนที่ 1: ตั้งค่า Google Sheets & Google Apps Script (Backend)
1. สร้างไฟล์ **Google Sheets** ใหม่ 1 ไฟล์
2. ไปที่เมนูด้านบนเลือก **ส่วนขยาย (Extensions) > Apps Script**
3. ลบโค้ดเดิมออกทั้งหมด แล้วคัดลอกโค้ดจากไฟล์ `code.gs` ไปวางแทนที่ จากนั้นกด **บันทึก (Save)**
4. **สร้างตารางและข้อมูลเริ่มต้นอัตโนมัติ:**
   * เลือกฟังก์ชันด้านบนจาก `doGet` เปลี่ยนเป็น **`setupDatabase`**
   * กดปุ่ม **เรียกใช้ (Run)** และกดอนุญาตสิทธิ์การเข้าถึง (Authorization)
   * ระบบจะสร้างแท็บชื่อ `Links` พร้อมหัวตารางและลิงก์ตัวอย่าง (`google`, `github`) ใน Google Sheets ทันที
5. **Deploy เป็น Web App:**
   * กดปุ่ม **ทำให้ใช้งานได้ (Deploy) > รายการทำให้ใช้งานได้รายการใหม่ (New deployment)**
   * เลือกประเภทเป็น **เว็บแอป (Web app)**
   * ตั้งค่า **ผู้มีสิทธิ์เข้าถึง (Who has access)** เป็น **ทุกคน (Anyone)** *(สำคัญมาก)*
   * กด **ทำให้ใช้งานได้ (Deploy)** แล้วคัดลอก **URL เว็บแอป (Web app URL)** เก็บไว้

---

### ขั้นตอนที่ 2: เชื่อมต่อ API และเปิดใช้งาน GitHub Pages (Frontend)
1. เปิดไฟล์ `index.html` ใน Repository นี้
2. แก้ไขบรรทัดตัวแปร `SCRIPT_URL` ในส่วน `<script>` โดยนำ **Web app URL** ที่คัดลอกมาวางแทนที่:
   ```javascript
   const SCRIPT_URL = 'https://google.com';
   ```
3. บันทึกไฟล์ (Commit changes)
4. ไปที่แท็บ **Settings > Pages** ของ GitHub Repository
5. ในหัวข้อ **Build and deployment** เลือก Branch เป็น `main` (หรือ `master`) แล้วกด **Save**
6. รอประมาณ 1–2 นาที เว็บไซต์ของคุณจะพร้อมใช้งานที่ `https://<username>.github.io/<repo-name>/`

---

## 💡 วิธีใช้งาน (Usage)
* **สร้างลิงก์ย่อ:** เปิดหน้าเว็บหลัก กรอก URL ต้นฉบับ (และชื่อย่อที่ต้องการ หากมี) แล้วกดปุ่ม **"ย่อลิงก์เลย"**
* **ทดสอบลิงก์ตัวอย่าง:** ลองเข้าผ่าน `https://<username>.github.io/<repo-name>/?c=google` ระบบจะพาไปยัง Google และบวกยอดคลิกในชีตเพิ่ม `1` ทันที
* **จัดการข้อมูล:** สามารถเข้าไปแก้ไข ลบ หรือดูสถิติยอดคลิกทั้งหมดได้โดยตรงในไฟล์ Google Sheets แท็บ `Links`

---

## ⚠️ หมายเหตุเพิ่มเติม
* หากมีการแก้ไขโค้ดใน `code.gs` ภายหลัง ต้องกด **Deploy > Manage deployments > แก้ไข (รูปดินสอ) > เลือก Version เป็น New version > กด Deploy** ทุกครั้งเพื่อให้การอัปเดตมีผล
