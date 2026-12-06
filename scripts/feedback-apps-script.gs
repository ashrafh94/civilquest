// CivilQuest student feedback relay (Google Apps Script web app).
// The app posts each feedback note here. The script emails it to the team and adds a row to a
// "CivilQuest feedback" Google Sheet (created on the first note, in the Drive of the account that deploys it).
// Deploy: Deploy > New deployment > Web app; Execute as: Me; Who has access: Anyone. Put the /exec URL in
// feedbackHook in config.js.
const TO = 'info@convironment.com';
const MAX_PER_HOUR = 60;   // simple guard against floods; MailApp allows about 100 emails a day on a free account

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const s = (v, n) => String(v == null ? '' : v).slice(0, n);
    const msg = s(d.message, 2000).trim();
    if (!msg) return out('empty');
    const cache = CacheService.getScriptCache(); const n = Number(cache.get('n') || 0);
    if (n >= MAX_PER_HOUR) return out('busy');
    cache.put('n', String(n + 1), 3600);

    const row = {
      time: new Date(), course: s(d.courseTitle, 200), courseId: s(d.course, 60), level: s(d.levelName, 200),
      rating: Number(d.rating) > 0 ? Math.min(5, Math.round(Number(d.rating))) : '', message: msg,
      student: s(d.name, 60), className: s(d.className, 80), classCode: s(d.classCode, 12),
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s(d.email, 120)) ? s(d.email, 120) : '', platform: s(d.platform, 20)
    };
    sheet().appendRow([row.time, row.course, row.courseId, row.level, row.rating, row.message, row.student, row.className, row.classCode, row.email, row.platform]);

    const app = s(d.app, 40) || 'CivilQuest';
    const lines = [
      'Course: ' + (row.course || '-') + (row.level ? '\nLevel: ' + row.level : ''),
      'Rating: ' + (row.rating ? row.rating + ' of 5' : 'not given'),
      '', row.message, '',
      'Student: ' + (row.student || '-'),
      'Class: ' + (row.classCode ? row.className + ' (' + row.classCode + ')' : 'practice mode'),
      'Reply email: ' + (row.email || 'not given'),
      'App: ' + (row.platform || '-')
    ];
    const opt = {name: app + ' feedback'}; if (row.email) opt.replyTo = row.email;
    MailApp.sendEmail(TO, app + ' feedback: ' + (row.course || 'general') + (row.rating ? ' (' + row.rating + '★)' : ''), lines.join('\n'), opt);
    return out('ok');
  } catch (err) {
    console.error(err);
    return out('error');
  }
}

function doGet() { return out('CivilQuest feedback relay is running.'); }

function sheet() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('sheetId'), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create('CivilQuest feedback');
    ss.getSheets()[0].appendRow(['Time', 'Course', 'Course ID', 'Level', 'Rating', 'Feedback', 'Student', 'Class', 'Class code', 'Reply email', 'App']);
    ss.getSheets()[0].setFrozenRows(1);
    props.setProperty('sheetId', ss.getId());
  }
  return ss.getSheets()[0];
}

// Run this once from the editor (select setup, click Run) to grant permissions and create the sheet.
function setup() { const sh = sheet(); console.log('Feedback sheet: ' + sh.getParent().getUrl()); }

function out(t) { return ContentService.createTextOutput(t); }
