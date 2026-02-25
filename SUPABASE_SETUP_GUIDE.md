# دليل إعداد Supabase

## 1. إنشاء حساب Supabase

1. اذهب إلى https://app.supabase.com
2. اضغط "Create new project"
3. اختر اسمًا للمشروع وكلمة مرور قوية
4. اختر المنطقة الجغرافية (يفضل الأقرب إليك)
5. انتظر حتى ينتهي التهيئة (1-3 دقائق)

## 2. الحصول على بيانات الاتصال

1. اذهب إلى **Project Settings** (أسفل اليسار)
2. اختر **API** من القائمة اليسرى
3. انسخ:
   - **Project URL** → ضعه في `VITE_SUPABASE_URL`
   - **Anon Key** → ضعه في `VITE_SUPABASE_ANON_KEY`

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 3. تشغيل SQL Schema

1. اذهب إلى **SQL Editor** (من القائمة اليسرى)
2. اضغط **New Query**
3. انسخ كل نصوص SQL من ملف `SUPABASE_SCHEMA.sql`:
   - أولًا: إنشاء الجداول
   - ثانيًا: إنشاء الـ Views
   - ثالثًا: إنشاء الـ Triggers
   - رابعًا: إدراج بيانات الاختبار

4. اضغط **Run** لتنفيذ كل استعلام

### الأوامر الأساسية:

```sql
-- 1. إنشاء Extension للـ UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. إنشاء جدول المصابين
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  age INTEGER,
  ...
);

-- 3. تشغيل الـ Triggers والـ Views
-- (انظر SUPABASE_SCHEMA.sql للتفاصيل الكاملة)
```

## 4. تفعيل Row Level Security (RLS)

Row Level Security يحمي البيانات بحيث لا يستطيع كل مستخدم الوصول إلا لبيانته:

1. اذهب إلى **Database** → **Tables**
2. اختر جدول `patients`
3. اضغط **RLS** في أعلى الجدول (يجب أن يكون أحمر/معطل)
4. اضغط لتفعيله (يصبح أخضر)

**كرر هذا لكل الجداول:**
- patients
- rehab_sessions
- invoices
- clinical_metrics
- clinical_notes
- fms_tests
- patient_images
- financial_summary

### إنشاء Policies

```sql
-- السماح للمستخدمين برؤية بيانات المصابين الخاصة بهم فقط
CREATE POLICY "Users can view their own patients"
  ON patients FOR SELECT
  USING (auth.uid() = created_by);

-- السماح بإدراج المصابين
CREATE POLICY "Users can insert patients"
  ON patients FOR INSERT
  WITH CHECK (auth.uid() = created_by);

-- السماح بتحديث المصابين
CREATE POLICY "Users can update their own patients"
  ON patients FOR UPDATE
  USING (auth.uid() = created_by);
```

## 5. إعداد Authentication (اختياري)

إذا كنت تريد نظام تسجيل دخول:

1. اذهب إلى **Authentication** → **Providers**
2. فعّل **Email** للتسجيل بالبريد الإلكتروني
3. فعّل **Google** أو **GitHub** للتسجيل السريع

## 6. متغيرات البيئة

أنشئ ملف `.env.local`:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**ملاحظة مهمة:** لا تضع `SUPABASE_SERVICE_ROLE_KEY` في الواجهة الأمامية (يجب أن يكون في الخادم فقط)

## 7. استخدام الدوال

### جلب المصابين

```typescript
import { getPatients } from '@/lib/supabase-client';

const patients = await getPatients();
```

### إضافة مصاب جديد

```typescript
import { addPatientSupabase } from '@/lib/supabase-client';

const newPatient = await addPatientSupabase({
  name: 'أحمد محمد',
  age: 25,
  sport: 'كرة قدم',
  // ... بقية البيانات
});
```

### رفع صورة

```typescript
import { uploadPatientImage } from '@/lib/supabase-client';

const file = event.target.files[0];
const image = await uploadPatientImage(patientId, file, 'صورة الإصابة');
```

### جلب صور المصاب

```typescript
import { getPatientImages } from '@/lib/supabase-client';

const images = await getPatientImages(patientId);
```

## 8. تخزين الصور

### الخيار 1: Base64 (الحالي)
- ✅ لا يحتاج مساحة تخزين إضافية
- ✅ بسيط للتطبيقات الصغيرة
- ❌ بطيء مع الصور الكبيرة
- ❌ حد أقصى 1GB لكل جدول

### الخيار 2: Supabase Storage

1. اذهب إلى **Storage** (من القائمة اليسرية)
2. اضغط **New bucket**
3. اسمه `patient-images`
4. أجعل الوصول عام (Public)

```typescript
// رفع الصورة إلى Storage
const { data, error } = await supabase.storage
  .from('patient-images')
  .upload(`${patientId}/${Date.now()}.jpg`, file);
```

## 9. نصائح الأمان

- ✅ استخدم RLS دائمًا
- ✅ لا تدع مفاتيح خاصة في الكود
- ✅ تحقق من صحة البيانات دائمًا
- ✅ استخدم Policies للتحكم في الوصول
- ❌ لا تفضح `SERVICE_ROLE_KEY` أبدًا

## 10. الأوامر الشائعة

### فحص الأخطاء

```typescript
const { data, error } = await supabase
  .from('patients')
  .select('*');

if (error) {
  console.error('خطأ:', error.message);
}
```

### البحث والفلترة

```typescript
// مصابون نشطون فقط
const { data } = await supabase
  .from('patients')
  .select('*')
  .eq('status', 'active')
  .order('created_at', { ascending: false });

// البحث بالاسم
const { data } = await supabase
  .from('patients')
  .select('*')
  .ilike('name', '%أحمد%');
```

### العد

```typescript
const { count } = await supabase
  .from('patients')
  .select('*', { count: 'exact', head: true });

console.log('عدد المصابين:', count);
```

## 11. استكشاف الأخطاء

### خطأ "Missing environment variables"

تأكد من:
- ✅ إنشاء ملف `.env.local`
- ✅ نسخ المفاتيح بشكل صحيح
- ✅ إعادة تشغيل خادم التطوير

### خطأ "No rows returned"

- ✅ تحقق من وجود البيانات في الجدول
- ✅ تحقق من RLS Policies 
- ✅ تأكد من صحة الشروط

### خطأ "Permission denied"

- ✅ فعّل RLS بشكل صحيح
- ✅ أضف Policies مناسبة
- ✅ تحقق من صلاحيات المستخدم الحالي

## 12. الخطوات التالية

1. أكمل إعداد `.env.local`
2. اختبر الاتصال بـ Supabase
3. هاجر البيانات من localStorage إلى Supabase
4. اختبر جميع الدوال
5. أضف معالجة الأخطاء في الواجهة الأمامية

---

**نسخة آخر تحديث:** 2024
**المساهم:** AI Assistant
**اللغة:** العربية
