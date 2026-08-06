# App-fal / میزان

اپلیکیشن استخراج جواب **جفری با میزان**.

## اندروید

پروژه کامل Kotlin + Jetpack Compose در پوشه `android/`:

```bash
# ساخت APK
cd android
./gradlew assembleDebug
# خروجی: app/build/outputs/apk/debug/app-debug.apk
```

یا در Android Studio پوشه `android/` را Open کنید و Run بزنید.

- شناسه: `com.appfal.mizan`
- حداقل اندروید: 8.0 (API 26)
- راهنما: `android/README.md`

## موتور قوانین (پایتون)

```bash
PYTHONPATH=src python3 -m jafr.core "آیا این کار خیر است"
PYTHONPATH=src python3 -m pytest tests -q
```

- مشخصات: `docs/JAFR_MIZAN_SPEC.md`
- جداول: `data/jafr_core.json`

## جریان MVP

سؤال → حروف → مداخل → بسط ملفوظی → تخلیص → نظیره → میزان → مستحصله → نامزد نطق
