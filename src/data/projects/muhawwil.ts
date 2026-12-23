import { copy as t, type Project } from '../schema'

const repo = 'https://github.com/0x2p/Muhawwil'
export default {
  slug: 'muhawwil',
  emblem: '/images/muhawwil.svg',
  signature: '/images/muhawwil-name.svg',
  color: '#5b3ee4',
  name: t('مُحوّل', 'Muhawwil'),
  repo,
  accent: '#b69aff',
  type: 'windows',
  platform: t('ويندوز', 'Windows'),
  summary: t('حوّل ملفاتك واضغطها وعدّل الصور والفيديو محليًا على جهازك.', 'Convert and compress files, edit photos and videos, all on your PC.'),
  description: t('برنامج لويندوز يجمع تحويل الصيغ وضغط الملفات وتحرير الصور والفيديو. تبقى ملفاتك على جهازك من أول خطوة إلى أن تحفظ النتيجة.', 'A Windows app for converting and compressing files and editing photos and videos. Your files stay on your computer from the first step to the final export.'),
  action: {
    label: t('تحميل مُحوّل', 'Download Muhawwil'),
    url: repo + '/releases/download/v1.1.0/Muhawwil-1.1.0-Setup-x64.exe'
  },
  note: t('لويندوز 10 و11 بنظام 64 بت. بعض تحويلات المستندات تتطلب تثبيت LibreOffice. للتحديث، أغلق مُحوّل من أيقونته بجانب الساعة ثم شغّل المثبّت.', 'For 64-bit Windows 10 and 11. Some document conversions require LibreOffice. To update, quit Muhawwil from the system tray before running the installer.'),
  features: [
    { title: t('عجلة الاختصارات', 'Shortcut wheel'), body: t('ابدأ التحويل من سطح المكتب أو مستكشف الملفات مباشرةً.', 'Start a conversion right from your desktop or File Explorer.') },
    { title: t('التحويل والضغط', 'Conversion and compression'), body: t('اختر صيغة الإخراج أو اضبط مستوى الضغط، وراجع عملياتك السابقة من السجل.', 'Choose an output format or adjust compression, then revisit previous jobs in your history.') },
    { title: t('تحرير الصور والفيديو', 'Photo and video editing'), body: t('عدّل الصور ومقاطع الفيديو في البرنامج نفسه، بواجهة عربية أو إنجليزية.', 'Edit photos and video clips in the same app, with a choice of Arabic or English.') }
  ],
  images: [t('تحويل الملفات', 'File conversion'), t('إعدادات ضغط الملفات', 'File compression settings')],
  updates: [
    { version: 'v1.1.0', date: '2026-12-14', title: t('تحكّم بحركة الواجهة', 'Interface motion controls'), body: t('انتقالات أكثر سلاسة بين الأقسام وحركة موحّدة لعجلة الاختصارات. تتبع الحركة إعداد ويندوز إلى أن تختار تفضيلك.', 'Smoother navigation and consistent shortcut wheel animation across themes. Motion follows Windows until you set a preference.'), url: repo + '/releases/tag/v1.1.0' },
    { version: 'v1.0.0', date: '2026-12-12', title: t('الإصدار الأول لويندوز', 'First Windows release'), body: t('تحويل وضغط محلي، وتحرير للصور والفيديو، وعجلة اختصارات للتحويل من مستكشف الملفات.', 'Local conversion and compression, photo and video editors, and a shortcut wheel in File Explorer.'), url: repo + '/releases/tag/v1.0.0' }
  ],
  archive: repo + '/releases'
} satisfies Project
