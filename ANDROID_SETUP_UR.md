# Friend Info — Android Setup (Windows 10)

یہ پروجیکٹ React + Vite + Supabase پر ہے اور اس میں Capacitor کی بنیادی Android configuration شامل کر دی گئی ہے۔

## پہلے کیا انسٹال کرنا ہے؟
1. Node.js کا LTS ورژن انسٹال کریں: https://nodejs.org/
2. Android Studio صرف سرکاری ویب سائٹ سے انسٹال کریں: https://developer.android.com/studio
3. Android Studio پہلی بار کھلے تو Standard Setup منتخب کریں اور Android SDK / Platform Tools انسٹال ہونے دیں۔

> اہم: Google کی موجودہ Windows requirements میں Android Studio کے لیے کم از کم 8 GB RAM درج ہے۔ آپ کے کمپیوٹر میں 4 GB RAM ہے، اس لیے Android Studio بہت سست چل سکتا ہے یا چلنے میں مسئلہ دے سکتا ہے۔ Emulator استعمال نہ کریں؛ اگر ممکن ہو تو RAM بڑھوائیں یا زیادہ RAM والا کمپیوٹر استعمال کریں۔ صرف موبائل فون پر testing کرنا Emulator سے ہلکا رہتا ہے، لیکن Android Studio خود پھر بھی 8 GB minimum مانگتا ہے۔

## پروجیکٹ تیار کرنے کے مراحل
1. ZIP کو Extract کریں۔
2. Extract شدہ `Friend_Info` فولڈر کھولیں۔
3. فولڈر کے اندر خالی جگہ پر Shift + Right Click کریں اور "Open PowerShell window here" یا "Open in Terminal" منتخب کریں۔
4. یہ کمانڈ ایک ایک کر کے چلائیں:

```bash
npm install
npm run build
npm run android:add
npx cap sync android
npx cap open android
```

`npm run android:add` پہلی بار صرف ایک دفعہ چلائیں۔ اگر `android` فولڈر پہلے سے بن چکا ہو تو اسے دوبارہ نہ چلائیں۔

## Android Studio میں APK بنانا
1. Android Studio میں پروجیکٹ کھلنے اور Gradle Sync مکمل ہونے دیں۔
2. اوپر مینو سے Build > Build Bundle(s) / APK(s) > Build APK(s) منتخب کریں۔
3. کامیابی کے بعد Android Studio APK کا راستہ دکھائے گا۔ عام طور پر debug APK یہاں بنتی ہے:
   `android/app/build/outputs/apk/debug/app-debug.apk`

## جب ویب کوڈ میں تبدیلی کریں
پروجیکٹ فولڈر میں یہ چلائیں:
```bash
npm run android:sync
```
پھر Android Studio میں دوبارہ Build APK(s) کریں۔

## Supabase سیٹنگ
- `.env.example` کی کاپی بنا کر اس کا نام `.env` رکھیں۔
- Supabase Project URL اور صرف `anon` / publishable key اپنی `.env` فائل میں رکھیں۔
- Supabase SQL Editor میں `supabase/schema.sql` چلائیں۔
- `service_role` یا secret key کبھی React frontend، ZIP، یا Gemini prompt میں نہ ڈالیں۔

## ابھی کیا شامل ہے اور کیا نہیں؟
یہ Android-ready starter ہے، مکمل TikTok جیسی تیار شدہ سروس نہیں۔ Capacitor config اور Android build commands شامل ہیں، مگر Android native `android/` فولڈر `npm run android:add` چلانے پر بنتا ہے۔ Admin/Master Admin panel، مکمل moderation، private-account enforcement، messaging، live، advanced video processing اور production security ابھی مکمل نہیں ہیں۔ کسی بھی حقیقی صارف کے لیے کھولنے سے پہلے ان فیچرز اور سیکیورٹی کی جانچ ضروری ہے۔
