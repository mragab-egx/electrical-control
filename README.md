# محاكي التحكم الكهربي — Electrical Control Simulator (PWA)

تطبيق ويب تقدمي (**PWA**) بالكامل باللغة العربية مع المصطلحات التقنية بالإنجليزية لتعلّم ومحاكاة دوائر الكلاسيك كنترول (**Classic Control**) ومنطق اللدّر (**Ladder Logic**) وتشخيص الأعطال.

- **تقنية خالصة بدون Backend:** `HTML5 / CSS3 / Vanilla JS (ES Modules)`
- **يعمل أوفلاين (PWA):** عبر `manifest.webmanifest` و `sw.js` بمسارات نسبية 100% (`./`) لسهولة النقل لأي استضافة أو مجلد فرعي.
- **بيانات تعليمية خارجية بالكامل:** لا توجد أي بيانات تعليمية مدفونة داخل الكود؛ يتم تحميل `components.json` و `lessons.json` و `circuits.json` وقت التشغيل عبر ملف إعدادات واحد [`config.json`](./config.json).

---

## الأقسام الرئيسية (المرحلة الأولى)

1. **المكتبة (Library):** كروت تفصيلية لجميع العناصر السبعة (كونتاكتور، أوفرلود، بوش بوتون، موتور 3 فاز، سينسور، ريلاي، مؤقت) تشمل الرمز الكهربي القياسي (IEC)، الوظيفة، أطراف التوصيل (`A1/A2 · 13/14 · 95/96`)، والبيانات الفنية.
2. **اللوحة التفاعلية (Workbench):**
   - إسقاط/إضافة عناصر المرحلة الأولى (مصدر طاقة، بوش تشغيل NO، بوش إيقاف NC، كونتاكتور KM، أوفرلود OL، موتور 3 فاز).
   - توصيل الأسلاك بين الأطراف ومشاهدة سريان الكهرباء بالألوان وحركة التيار ودوران الموتور فعليًا.
   - دعم كامل لمنطق الكلاسيك كنترول (`Start/Stop`, `Self-Hold 13/14`, `Interlock 21/22`) + **محرك لدّر بسيط** متزامن حي مع اللوحة.
   - زر **«حط عطل»** لحقن أعطال حقيقية (سلك مفصول، ملف كونتاكتور تالف، أوفرلود فاصل) مع **فاحص جهد (220V Test Pen)** لتشخيص العطل.
3. **التعلّم (Learn):**
   - دائرتان جاهزتان للتحميل المباشر على اللوحة: **تشغيل موتور مباشر (DOL)** و **ستار-دلتا (Star-Delta)**.
   - درس قصير واختبار سريع لكل عنصر.

---

## ربط البيانات التعليمية مع فولدر Google Drive عام

للتحديث الفوري للعناصر والدروس من Google Drive دون تعديل أي كود:

1. ارفع الملفات الثلاثة من مجلد `data/` إلى فولدر عام على Google Drive (مشاركة: *Anyone with the link — Viewer*):
   - `components.json`
   - `lessons.json`
   - `circuits.json`
2. افتح ملف [`config.json`](./config.json) وضع رابط الفولدر في `googleDriveFolderUrl` مع إحدى الطريقتين لتجاوز قيود CORS في المتصفح:

### الطريقة الأولى: Google Drive API Key (مباشر)
أنشئ مفتاح API للقراءة فقط (مفعّل عليه Google Drive API) وضعه في `config.json`:
```json
{
  "dataSource": {
    "googleDriveFolderUrl": "https://drive.google.com/drive/folders/YOUR_FOLDER_ID",
    "googleDriveApiKey": "YOUR_PUBLIC_READONLY_API_KEY",
    "appsScriptUrl": "",
    "localDataPath": "./data"
  }
}
```

### الطريقة الثانية: Google Apps Script (مجاني بالكامل بدون API Key)
1. افتح [script.google.com](https://script.google.com) وأنشئ مشروعًا جديدًا بالكود التالي:
```javascript
function doGet(e) {
  var folder = DriveApp.getFolderById(e.parameter.folderId);
  var files = folder.getFilesByName(e.parameter.file);
  if (!files.hasNext()) {
    return ContentService.createTextOutput(JSON.stringify({ error: 'Not found' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  var content = files.next().getBlob().getDataAsString('UTF-8');
  return ContentService.createTextOutput(content)
    .setMimeType(ContentService.MimeType.JSON);
}
```
2. اضغط **Deploy → New deployment → Web app** واجعل الصلاحية **Anyone**، ثم انسخ الرابط وضعه في `appsScriptUrl` داخل `config.json` بجانب `googleDriveFolderUrl`.

عند تعديل أي ملف JSON على Google Drive، سيجلب التطبيق النسخة الجديدة تلقائيًا عند فتحه أو الضغط على زر التحديث!
