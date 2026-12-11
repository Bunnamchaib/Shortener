/**
 * URL Shortener backend v2 (Google Apps Script + Google Sheets) - รองรับ JSONP
 * วิธีใช้: ผูกสคริปต์นี้กับ Google Sheets (Extensions > Apps Script)
 */

var SHEET_NAME = 'Links';
var HEADERS = ['ShortCode', 'LongURL', 'CreatedAt', 'Clicks'];
var TIMEZONE = 'Asia/Bangkok';
var CODE_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';

/* ---------- ตั้งค่าฐานข้อมูล (กด Run ครั้งแรก) ---------- */
function setupDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  sheet.clear();
  sheet.clearFormats();

  // หัวตาราง
  var header = sheet.getRange(1, 1, 1, HEADERS.length);
  header.setValues([HEADERS])
    .setBackground('#2b4eff')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontSize(11)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');
  sheet.setRowHeight(1, 34);
  sheet.setFrozenRows(1);

  // ข้อมูลเริ่มต้น
  var now = nowString_();
  sheet.getRange(2, 1, 2, 2).setNumberFormat('@'); // เก็บเป็นข้อความ
  sheet.getRange(2, 3, 2, 1).setNumberFormat('@');
  sheet.getRange(2, 1, 2, HEADERS.length).setValues([
    ['google', 'https://google.com', now, 0],
    ['github', 'https://github.com', now, 0]
  ]);

  // จัดรูปแบบคอลัมน์
  sheet.getRange('A:C').setNumberFormat('@');
  sheet.getRange('A1:C1').setNumberFormat('@');
  sheet.getRange('D:D').setNumberFormat('0').setHorizontalAlignment('center');
  sheet.getRange(2, 1, 2, HEADERS.length)
    .setBackground('#f1f4ff')
    .setBorder(true, true, true, true, true, true, '#d5dcff', SpreadsheetApp.BorderStyle.SOLID);

  sheet.setColumnWidth(1, 140);
  sheet.setColumnWidth(2, 420);
  sheet.setColumnWidth(3, 170);
  sheet.setColumnWidth(4, 80);

  return sheet;
}

/* ---------- ค้นหาลิงก์ + นับคลิก ---------- */
function doGet(e) {
  var cb = e && e.parameter && e.parameter.callback ? String(e.parameter.callback) : '';
  if (!/^[A-Za-z_$][A-Za-z0-9_$.]*$/.test(cb)) cb = '';
  var result = lookup_(e);
  var text = JSON.stringify(result);
  if (cb) {
    return ContentService.createTextOutput(cb + '(' + text + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(text)
    .setMimeType(ContentService.MimeType.JSON);
}

function lookup_(e) {
  try {
    var code = e && e.parameter && e.parameter.c ? String(e.parameter.c).trim() : '';
    if (!code) return ({ status: 'error', message: 'ไม่ได้ระบุรหัสย่อ' });

    var sheet = getSheet_();
    if (!sheet) return ({ status: 'error', message: 'ยังไม่มีฐานข้อมูล' });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var row = findRow_(sheet, code);
      if (row === -1) return ({ status: 'error', message: 'ไม่พบลิงก์นี้' });

      var longUrl = String(sheet.getRange(row, 2).getValue());
      var clicks = Number(sheet.getRange(row, 4).getValue()) || 0;
      sheet.getRange(row, 4).setValue(clicks + 1);
      return ({ status: 'success', url: longUrl });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return ({ status: 'error', message: String(err) });
  }
}

/* ---------- สร้างลิงก์ย่อ ---------- */
function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var url = String(body.url || '').trim();
    var alias = String(body.alias || '').trim();

    if (!url) return json_({ status: 'error', message: 'กรุณาใส่ URL' });
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(url)) url = 'https://' + url;
    if (!/^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(url)) {
      return json_({ status: 'error', message: 'รูปแบบ URL ไม่ถูกต้อง' });
    }
    if (alias && !/^[A-Za-z0-9_-]{1,30}$/.test(alias)) {
      return json_({ status: 'error', message: 'ชื่อย่อใช้ได้เฉพาะ a-z, 0-9, - และ _ (สูงสุด 30 ตัว)' });
    }

    var sheet = getSheet_();
    if (!sheet) sheet = setupDatabase();

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var code;
      if (alias) {
        if (findRow_(sheet, alias) !== -1) {
          return json_({ status: 'error', message: 'ชื่อย่อนี้ถูกใช้แล้ว กรุณาเลือกชื่ออื่น' });
        }
        code = alias;
      } else {
        var tries = 0;
        do {
          code = randomCode_(5);
          tries++;
        } while (findRow_(sheet, code) !== -1 && tries < 20);
        if (findRow_(sheet, code) !== -1) {
          return json_({ status: 'error', message: 'สร้างรหัสไม่สำเร็จ กรุณาลองใหม่' });
        }
      }

      var next = sheet.getLastRow() + 1;
      sheet.getRange(next, 1, 1, 3).setNumberFormat('@');
      sheet.getRange(next, 1, 1, HEADERS.length).setValues([[code, url, nowString_(), 0]]);
      return json_({ status: 'success', code: code });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return json_({ status: 'error', message: String(err) });
  }
}

/* ---------- ฟังก์ชันช่วย ---------- */
function getSheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
}

function findRow_(sheet, code) {
  var last = sheet.getLastRow();
  if (last < 2) return -1;
  var values = sheet.getRange(2, 1, last - 1, 1).getValues();
  var target = String(code).toLowerCase();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]).toLowerCase() === target) return i + 2;
  }
  return -1;
}

function randomCode_(len) {
  var out = '';
  for (var i = 0; i < len; i++) {
    out += CODE_CHARS.charAt(Math.floor(Math.random() * CODE_CHARS.length));
  }
  return out;
}

function nowString_() {
  return Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
