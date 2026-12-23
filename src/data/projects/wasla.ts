import { copy as t, type Project } from '../schema'

const repo = 'https://github.com/0x2p/Wasla'
export default {
  slug: 'wasla',
  emblem: '/images/wasla.svg',
  signature: '/images/wasla-name.webp',
  color: '#df510b',
  name: t('وصلة', 'Wasla'),
  repo,
  accent: '#ffa568',
  type: 'web',
  platform: t('تطبيق ويب', 'Web app'),
  summary: t('انقل الملفات والمجلدات بين أجهزتك مباشرةً، بدون حساب أو تخزين سحابي.', 'Send files and folders directly between devices without accounts or cloud storage.'),
  description: t('افتح وصلة على جهازين وشارك ملفاتك ومجلداتك مباشرة من المتصفح عبر WebRTC. ما تحتاج حسابًا أو مساحة تخزين سحابية.', 'Open Wasla on two devices to share files and folders directly between browsers over WebRTC. No account or cloud storage needed.'),
  action: { label: t('افتح وصلة', 'Open Wasla'), url: 'https://waslaa-app.pages.dev/' },
  note: t('يحتاج تنسيق الاتصال إلى الإنترنت، وقد تحظر بعض الشبكات النقل المباشر. قارن رمز الاتصال على الجهازين قبل القبول. يتطلب إرسال مجلد مساحة مؤقتة لإنشاء ملف ZIP.', 'Signaling needs internet access. Some networks block direct connections. Compare the connection codes on both devices before accepting. Folders need temporary space for a ZIP file.'),
  features: [
    { title: t('روابط مؤقتة', 'Expiring links'), body: t('حدّد عدد مرات الاستلام وأضف كلمة مرور للرابط إذا احتجت.', 'Set a download limit and add an optional password to your link.') },
    { title: t('أجهزة قريبة وغرف خاصة', 'Nearby devices and rooms'), body: t('اكتشف الأجهزة على شبكتك المحلية أو افتح غرفة خاصة للدردشة وتبادل الملفات.', 'Find devices on your local network or open a private room to chat and exchange files.') },
    { title: t('استئناف النقل', 'Resumable transfers'), body: t('إذا انقطع الاتصال أثناء نقل ملف كبير، أبقِ الصفحتين مفتوحتين لتستأنف النقل.', 'If the connection drops mid-transfer, keep both tabs open to resume sending the file.') }
  ],
  focus: { ar: 0.27, en: 0.73 },
  images: [t('مشاركة الملفات عبر رابط', 'Share files via a link'), t('إنشاء غرفة خاصة', 'Create a private room')],
  updates: [
    { date: '2026-12-16', title: t('واجهة جديدة ونقل أفضل للأجهزة القريبة', 'Refreshed interface and nearby transfers'), body: t('تحديث واجهة وصلة وتحسين نقل الملفات بين الأجهزة القريبة.', 'Updated the Wasla interface and improved file transfers between nearby devices.'), url: repo + '/commit/0019d672b3b3dca0a90f1607eb007fb4431ee8f7' },
    { date: '2026-12-13', title: t('إطلاق وصلة', 'Wasla launch'), body: t('نشر النسخة الأولى من كود وصلة على GitHub.', 'The first version of the Wasla source code went live on GitHub.'), url: repo + '/commit/c2d9b95256f36451521c05893a5dbc4f95d98aa9' }
  ],
  archive: repo + '/commits/main/'
} satisfies Project
