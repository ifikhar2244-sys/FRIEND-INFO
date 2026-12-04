# Friend Info — GitHub پر APK بنائیں (بغیر Android Studio)

## سب سے آسان آن لائن طریقہ
1. GitHub پر مفت اکاؤنٹ بنائیں یا سائن اِن کریں: https://github.com
2. نیا repository بنائیں، نام `friend-info` رکھیں، اور اسے Private رکھیں۔
3. پروجیکٹ کی فائلیں repository میں اپ لوڈ کریں۔ ZIP فائل کو repository میں صرف ZIP کے طور پر نہ چھوڑیں؛ اس کے اندر موجود `Friend_Info` فولڈر کی فائلیں repository کی جڑ (root) میں ہونی چاہئیں۔ `.github/workflows/android-apk.yml` بھی لازماً اپ لوڈ ہو۔
4. Repository میں Actions ٹیب کھولیں۔
5. `Build Friend Info Android APK` workflow منتخب کریں اور `Run workflow` دبائیں۔ پہلی بار push پر بھی خودکار طور پر چل سکتا ہے۔
6. جب workflow مکمل ہو جائے تو اس کی run کھولیں، نیچے Artifacts میں `Friend-Info-debug-APK` ڈاؤن لوڈ کریں۔ یہ APK آپ کے Android فون میں انسٹال کرنے کے لیے debug build ہے۔

## GitHub Codespaces کیا ہے؟
Codespaces ایک cloud computer ہے جسے براؤزر میں چلا سکتے ہیں۔ اس میں terminal بھی ہے؛ عام github.dev editor میں terminal/build صلاحیت نہیں ہوتی۔ Codespaces کی مفت ماہانہ حد ہوتی ہے، اس لیے استعمال کے وقت GitHub کی billing/usage screen دیکھیں۔

## اہم
- GitHub Actions آپ کے لیے APK build کر سکتا ہے، مگر پہلے source files repository میں ہونی چاہئیں۔
- APK کو عام لوگوں کے لیے جاری کرنے سے پہلے signed release build، privacy/security، content reporting اور moderation مکمل کریں۔
- Supabase کی `service_role` یا secret key کبھی repository یا frontend میں نہ ڈالیں۔ صرف public anon/publishable key frontend کے لیے استعمال کریں۔
