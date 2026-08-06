# App-fal

موتور و مشخصات **جفر + میزان** برای استخراج جواب از سؤال.

## وضعیت

نسخه فعلی شامل:

- جداول پایه: `data/jafr_core.json`
- مشخصات قوانین اصلی: `docs/JAFR_MIZAN_SPEC.md`
- موتور MVP: `src/jafr/core.py`

## اجرا

```bash
PYTHONPATH=src python -m jafr.core "آیا این کار خیر است"
```

## تست

```bash
PYTHONPATH=src python -m pytest tests -q
```

## خط لوله MVP

سؤال → حروف → مداخل → بسط ملفوظی → تخلیص → نظیره → میزان (صدر/مؤخر) → مستحصله → نظیره نهایی
