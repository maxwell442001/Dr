# دليل استخدام Supabase Client و Hooks

## الملفات الجديدة المضافة

### 1. `src/lib/supabase-client.ts`
مكتبة الاتصال المباشر بـ Supabase. تحتوي على دوال منخفضة المستوى للعمليات:

#### دوال المصابين
```typescript
// جلب جميع المصابين النشطين
const patients = await getPatients();

// جلب مصاب واحد
const patient = await getPatientById(patientId);

// إضافة مصاب جديد
const newPatient = await addPatientSupabase({
  name: 'أحمد محمد',
  age: 25,
  sport: 'كرة قدم',
  category: 'rehab',
  // ... المزيد من البيانات
});

// تحديث بيانات المصاب
await updatePatientSupabase(patientId, {
  age: 26,
  sport: 'كرة السلة'
});

// أرشفة المصاب
await archivePatientSupabase(patientId);
```

#### دوال الصور (جديد)
```typescript
// رفع صورة جديدة
const image = await uploadPatientImage(
  patientId, 
  fileObject, 
  'اختياري: كاب تشن للصورة'
);

// جلب جميع صور المصاب
const images = await getPatientImages(patientId);

// حذف صورة
await deletePatientImage(imageId);
```

#### دوال الجلسات
```typescript
const sessions = await getSessionsByPatient(patientId);
await addSessionSupabase(sessionData);
```

#### دوال الفواتير
```typescript
const invoices = await getInvoicesByPatient(patientId);
await addInvoiceSupabase(invoiceData);
await updateInvoiceSupabase(invoiceId, updates);
```

### 2. `src/hooks/use-supabase.ts`
Hooks مخصصة لاستخدام Supabase بسهولة في المكونات الخاصة بك.

#### استخدام البيانات مع الحالة والتحميل

##### Hook: `usePatients()`
```typescript
import { usePatients } from '@/hooks/use-supabase';

function PatientsList() {
  const { patients, isLoading, error, refetch } = usePatients();

  if (isLoading) return <p>جاري التحميل...</p>;
  if (error) return <p>خطأ: {error}</p>;

  return (
    <div>
      {patients.map(p => (
        <div key={p.id}>{p.name} - {p.sport}</div>
      ))}
      <button onClick={refetch}>تحديث القائمة</button>
    </div>
  );
}
```

##### Hook: `usePatient(patientId)`
```typescript
import { usePatient } from '@/hooks/use-supabase';

function PatientDetail({ patientId }) {
  const { patient, isLoading, error, updatePatient } = usePatient(patientId);

  if (isLoading) return <p>جاري التحميل...</p>;

  const handleUpdate = async () => {
    await updatePatient({ age: 26 });
    alert('تم التحديث!');
  };

  return (
    <div>
      <h1>{patient?.name}</h1>
      <p>العمر: {patient?.age}</p>
      <button onClick={handleUpdate}>تحديث البيانات</button>
    </div>
  );
}
```

##### Hook: `usePatientImages(patientId)`
```typescript
import { usePatientImages } from '@/hooks/use-supabase';

function ImageGallery({ patientId }) {
  const { images, isLoading, isUploading, uploadImage, deleteImage } = 
    usePatientImages(patientId);

  const handleFileSelect = async (file) => {
    const uploaded = await uploadImage(file, 'صورة جديدة');
    if (uploaded) {
      alert('تم رفع الصورة بنجاح!');
    }
  };

  if (isLoading) return <p>جاري التحميل...</p>;

  return (
    <div>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
        disabled={isUploading}
      />
      {isUploading && <p>جاري الرفع...</p>}

      <div className="grid">
        {images.map(img => (
          <div key={img.id}>
            <img 
              src={`data:${img.mime_type};base64,${img.base64}`} 
              alt={img.caption}
            />
            <p>{img.date}</p>
            <button onClick={() => deleteImage(img.id)}>حذف</button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

##### Hook: `useSessions(patientId)`
```typescript
import { useSessions } from '@/hooks/use-supabase';

function SessionsList({ patientId }) {
  const { sessions, isLoading, error, addSession } = useSessions(patientId);

  const handleAddSession = async () => {
    const newSession = await addSession({
      date: new Date().toISOString().split('T')[0],
      notes: 'جلسة تدريبية',
      // ... بيانات الجلسة
    });
    if (newSession) {
      alert('تمت إضافة الجلسة!');
    }
  };

  return (
    <div>
      {sessions.map(s => (
        <div key={s.id}>{s.date} - {s.notes}</div>
      ))}
      <button onClick={handleAddSession}>إضافة جلسة</button>
    </div>
  );
}
```

### 3. `.env.local` (ملف محلي فقط، لا تضعه في Git)

أنشئ هذا الملف في جذر المشروع:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

احصل على هذه القيم من:
1. اذهب إلى https://app.supabase.com
2. اختر مشروعك
3. اذهب إلى **Settings** → **API**
4. انسخ **Project URL** و **Anon Key**

## خطوات البدء

### الخطوة 1: تثبيت Supabase Client
```bash
npm install @supabase/supabase-js
# أو
pnpm add @supabase/supabase-js
```

### الخطوة 2: إعداد البيانات
1. نسخ محتويات `SUPABASE_SCHEMA.sql`
2. اذهب إلى Supabase Dashboard → SQL Editor
3. اضغط New Query وضع الكود
4. اضغط Run

### الخطوة 3: تكوين المتغيرات
أنشئ ملف `.env.local` وأضف الـ credentials

### الخطوة 4: استخدام في المكونات
```typescript
import { usePatient, usePatientImages } from '@/hooks/use-supabase';

export default function PatientDetail({ patientId }) {
  const { patient } = usePatient(patientId);
  const { images, uploadImage } = usePatientImages(patientId);

  return (
    <div>
      <h1>{patient?.name}</h1>
      {/* استخدم الصور والبيانات */}
    </div>
  );
}
```

## الدوال الرئيسية

### جدول المرجع السريع

| الدالة | الملف | الاستخدام |
|--------|------|----------|
| `getPatients()` | سوبابيس كلاينت | جلب جميع المصابين |
| `usePatients()` | Hook | استخدام المصابين في مكون مع حالة |
| `usePatient(id)` | Hook | بيانات مصاب واحد |
| `uploadPatientImage()` | سوبابيس كلاينت | رفع صورة |
| `usePatientImages()` | Hook | الصور مع إدارة الحالة |
| `useSessions()` | Hook | الجلسات مع الحالة |
| `useAsync()` | Hook | استخدام عام لأي عملية |

## أمثلة عملية

### مثال 1: صفحة قائمة المصابين

```typescript
// src/pages/Patients.tsx
import { usePatients } from '@/hooks/use-supabase';

export default function PatientsPage() {
  const { patients, isLoading, error, refetch } = usePatients();

  if (isLoading) return <div>جاري التحميل...</div>;
  if (error) return <div>خطأ: {error}</div>;

  return (
    <div>
      <h1>المصابون ({patients.length})</h1>
      <table>
        <thead>
          <tr>
            <th>الاسم</th>
            <th>الرياضة</th>
            <th>نوع الإصابة</th>
          </tr>
        </thead>
        <tbody>
          {patients.map(p => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.sport}</td>
              <td>{p.injury_type}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={refetch}>تحديث</button>
    </div>
  );
}
```

### مثال 2: تحميل الصور

```typescript
// src/components/ImageUploadForm.tsx
import { usePatientImages } from '@/hooks/use-supabase';

export default function ImageUploadForm({ patientId }) {
  const { images, isUploading, uploadImage, deleteImage } = 
    usePatientImages(patientId);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const success = await uploadImage(file, 'صورة جديدة');
      if (success) {
        e.target.value = ''; // Clear input
      }
    }
  };

  return (
    <div>
      <div style={{ 
        marginBottom: 16, 
        padding: 16, 
        border: '2px dashed var(--border)',
        borderRadius: 8
      }}>
        <label>
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            disabled={isUploading}
            style={{ cursor: 'pointer' }}
          />
          {isUploading ? 'جاري الرفع...' : 'اختر صورة'}
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {images.map(img => (
          <div key={img.id} style={{ border: '1px solid var(--border)', padding: 8 }}>
            <img 
              src={`data:${img.mime_type};base64,${img.base64}`}
              alt={img.caption}
              style={{ maxWidth: '100%', height: 'auto' }}
            />
            <p>{img.date}</p>
            <button 
              onClick={() => deleteImage(img.id)}
              style={{ color: 'red' }}
            >
              حذف
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## معالجة الأخطاء

```typescript
const { data, error } = await supabase
  .from('patients')
  .select();

if (error) {
  console.error('خطأ:', error.message);
  // عرض رسالة خطأ للمستخدم
  toast.error('فشل جلب البيانات: ' + error.message);
}
```

## الأداء والتحسينات

1. **استخدم المعايير**: 
   ```typescript
   // ❌ سيء
   const all = await getPatients();
   
   // ✅ جيد
   const active = await supabase
     .from('patients')
     .select()
     .eq('status', 'active');
   ```

2. **استخدم الـ Limit**:
   ```typescript
   const recent = await supabase
     .from('patients')
     .select()
     .limit(10)
     .order('created_at', { ascending: false });
   ```

3. **لا تحدث الحالة كثيرًا**:
   استخدم `useMemo()` لتخزين النتائج المحسوبة

---

**آخر تحديث:** 2024
**الحالة:** جاهز للاستخدام
