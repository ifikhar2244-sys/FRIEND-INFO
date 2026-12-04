# Friend Info — Master Admin Security Setup (Urdu)

## Role system
- `master_admin`: صرف مالک/آپ۔ سب سے اعلیٰ اختیار۔
- `admin`: آپ کے مقرر کردہ معاون منتظمین۔ اس ابتدائی مرحلے میں وہ خود کسی کو Admin نہیں بنا سکتے اور نہ Master Admin بن سکتے ہیں۔
- عام صارف: کوئی انتظامی اختیار نہیں۔

## پاس ورڈ کی حفاظت
ہر حساس تبدیلی سے پہلے مالک سے دوبارہ اکاؤنٹ کا پاس ورڈ مانگنے کا طریقہ اپنائیں۔ الگ "Master password" کو ایپ کے کوڈ میں محفوظ نہیں کیا جاتا۔ پاس ورڈ صرف Supabase Auth کے ذریعے دوبارہ verify ہونا چاہیے۔ اس سے کوئی شخص APK سے پاس ورڈ نکال کر مستقل Master Admin نہیں بن سکتا۔

## مالک کو Master Admin بنانے کا ایک دفعہ والا عمل
1. پہلے اپنی ایپ میں اپنا عام اکاؤنٹ بنائیں اور اس میں لاگ اِن کریں۔
2. Supabase Dashboard کھولیں، پھر Authentication > Users میں جائیں۔
3. اپنے اکاؤنٹ کا UUID کاپی کریں۔
4. SQL Editor میں `supabase/admin_roles.sql` کا متن چلائیں۔
5. اسی فائل کے آخر میں دی گئی INSERT مثال میں `YOUR_AUTH_USER_UUID` کی جگہ اپنا UUID رکھیں اور اسے ایک دفعہ چلائیں۔

اس سے آپ کا اکاؤنٹ Master Admin بنے گا۔ کسی دوسرے کو یہ عمل نہ کرنے دیں۔

## Edge Function
Supabase Dashboard میں Edge Functions سے `manage-admin` نام کی function بنائیں اور `supabase/functions/manage-admin/index.ts` کا کوڈ deploy کریں۔ Supabase CLI استعمال کرنا ہو تو:
`supabase functions deploy manage-admin`

Supabase function environment میں `SUPABASE_SERVICE_ROLE_KEY` موجود ہونا چاہیے۔ اسے صرف Supabase کے server-side secrets میں رکھیں، GitHub repository یا browser app میں ہرگز نہیں۔

## موجودہ حد
یہ فائلیں محفوظ role database اور Master Admin-only grant/revoke backend تیار کرتی ہیں۔ موجودہ React preview میں ابھی مکمل Admin Management screen، user search/list، password-confirm dialog اور moderation dashboard شامل نہیں۔ ان کے بغیر آپ ابھی عام ایپ اسکرین سے بٹن دبا کر Admin نہیں بنا سکیں گے۔ ان UI حصوں کو اگلے مرحلے میں جوڑنا ہوگا؛ اس لیے اس پیکج کو مکمل production administration system نہ سمجھیں۔

## APK دوستوں کو شیئر کرنا
GitHub Actions کے Artifacts عموماً repository میں سائن اِن کرنے والے افراد کے لیے ہوتے ہیں اور عارضی مدت کے بعد ختم ہو سکتے ہیں۔ دوستوں کو عام ڈاؤن لوڈ لنک دینے کے لیے APK کو GitHub Releases میں asset کے طور پر شائع کریں یا قابلِ اعتماد file hosting پر اپ لوڈ کریں۔ یہ Play Store پر ڈالنے سے الگ ہے۔ Debug APK صرف ابتدائی ٹیسٹنگ کے لیے ہے؛ عوامی استعمال کے لیے release signing اور مکمل security review ضروری ہے۔
