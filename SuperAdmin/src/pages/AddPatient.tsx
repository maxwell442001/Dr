"use client";
import React, { useState, useMemo, useEffect } from 'react';
import Layout from '@/components/Layout';
import { addPatient, getEgyptDate, searchPatients, getPatientById, addPatientImage, getPatientSessions, RehabSession } from '@/lib/db';
import { showSuccess, showError } from '@/utils/toast';
import { useNavigate, useLocation } from 'react-router-dom';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
:root{--bg:#0B1426;--surface:#142442;--surface2:#1B3158;--surface3:#264174;--border:rgba(255,255,255,0.08);--border2:rgba(255,255,255,0.12);--gold:#5D8B37;--gold-b:#5D8B37;--gold-dim:rgba(93,139,55,0.15);--blue:#5D8B37;--teal:#5D8B37;--danger:#EF4444;--warning:#FBBF24;--success:#5D8B37;--info:#5D8B37;--text:#FFFFFF;--text-muted:rgba(255,255,255,0.6);--font-d:'Cairo',sans-serif;--font-b:'Tajawal',sans-serif;--r:16px;--r-sm:10px;--r-xs:7px;}
*,*::before,*::after{box-sizing:border-box;}
.ap-root{font-family:var(--font-b);color:var(--text);direction:rtl;}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
.fu{animation:fadeUp .38s ease both;}
`;

const AddPatient = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'rehab' | 'performance' | 'recovery' | 'club'>('rehab');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [form, setForm] = useState({
    name: '',
    age: 0,
    weight: 0,
    height: 0,
    phone: '',
    sport: '',
    position: '',
    profession: '',
    injuryType: '',
    notes: '',
    country: '',
    city: '',
    club: '',
    treatmentType: 'sessions' as 'sessions' | 'period',
    treatmentValue: '',
    referralSource: 'self' as 'self' | 'doctor',
    referringDoctor: '',
    logInitialSession: false,
    sessionPrice: '',
    sessionNotes: '',
    howDidTheyKnow: '',
    // Injury File (ملف الإصابة)
    medicalDiagnosis: '',
    injurySide: '' as 'يمين' | 'شمال' | '',
    injuryTypeDetail: '' as 'عضلية' | 'أربطة' | 'أوتار' | 'كسر' | 'بعد عملية جراحية' | '',
    injuryDate: '',
    injuryMechanism: '' as 'احتكاك مباشر' | 'بدون احتكاك' | 'تحميل زائد' | '',
    injuryRecurred: '' as 'نعم' | 'لا' | '',
    injuryComment: '',
    // Assessment (قسم التقييم)
    assessment: '',
    // Rehabilitation Plan (خطة التأهيل)
    primaryGoal: '' as 'تقليل الألم' | 'تحسين المدى الحركي' | 'تقوية عضلية' | 'عودة للملاعب' | 'تحسين الأداء الرياضي' | '',
    programType: '' as 'علاج يدوي' | 'تمارين' | 'إبر جافة' | 'تأهيل رياضي متقدم' | 'بروتوكول بعد العمليات' | '',
    // Performance Assessment Fields (نموذج تحسين الأداء)
    email: '',
    dateOfBirth: '',
    gender: '' as 'ذكر' | 'أنثى' | '',
    // Recovery Fields (الاستشفاء)
    recoveryCurrentInjury: '' as 'نعم' | 'لا' | '',
    recoveryInjuryLocation: '',
    recoveryInjuryType: '' as 'عضلية' | 'أربطة' | 'أوتار' | 'مفصل' | 'أخرى' | '',
    recoveryInjuryTypeOther: '',
    recoveryPreviousSurgeries: '' as 'نعم' | 'لا' | '',
    recoverySurgeryType: '',
    recoverySurgeryDate: '',
    recoveryHasSwelling: '' as 'نعم' | 'لا' | '',
    recoveryGoals: [] as string[],
    recoveryGoalOther: '',
    recoveryPreSessionPain: 5,
    recoveryPreSessionNotes: '',
    recoverySessionTypes: [] as string[],
    recoverySessionDuration: '',
    recoveryClientNotes: '',
    recoveryPostSessionPain: 5,
    recoveryPostSessionNotes: '',
    recoveryNextSessionDate: '',
    recoveryFollowUpNotes: '',
    performanceLevel: '' as 'هاوي' | 'شبه محترف' | 'محترف' | '',
    performanceGoals: [] as string[],
    performanceGoalText: '',
    currentInjury: '' as 'نعم' | 'لا' | '',
    injuryLocation: '',
    previousSurgeries: '' as 'نعم' | 'لا' | '',
    chronicDiseases: '' as 'سكر' | 'ضغط' | 'لا يوجد' | 'أخرى' | '',
    trainingYears: '',
    trainingDaysPerWeek: '',
    sleepHours: '' as 'أقل من 6' | '6–8' | 'أكثر من 8' | '',
    diet: '' as 'منتظم' | 'غير منتظم' | 'مع أخصائي تغذية' | '',
    supplements: '',
    fitnessLevelRating: 5,
    strengthLevelRating: 5,
    speedLevelRating: 5,
    enduranceLevelRating: 5,
    // Club Fields (لاعب أندية)
    clubTeam: '',
    clubInjuryCurrent: '' as 'نعم' | 'لا' | '',
    clubInjuryLocation: '',
    clubInjuryType: '' as 'عضلية' | 'أربطة' | 'أوتار' | 'مفصل' | 'أخرى' | '',
    clubInjuryTypeOther: '',
    clubSurgery: '' as 'نعم' | 'لا' | '',
    clubSurgeryType: '',
    clubSurgeryDate: '',
    clubPainCurrent: 5,
    clubHasSwelling: '' as 'نعم' | 'لا' | '',
    clubGoals: [] as string[],
    clubGoalOther: '',
    clubPrePain: 5,
    clubPreROM: '',
    clubPreMMT: '',
    clubPreNotes: '',
    clubSessionTypes: [] as string[],
    clubSessionDuration: '',
    clubSessionNotes: '',
    clubPostPain: 5,
    clubPostROMImproved: '' as 'نعم' | 'لا' | '',
    clubPostStrengthImproved: '' as 'نعم' | 'لا' | '',
  });

  const [showNewInjury, setShowNewInjury] = useState(false);
  const [newInjuryInput, setNewInjuryInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<{ file: File, caption: string, date: string } | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<{ file: File, caption: string, date: string }[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [oldSessions, setOldSessions] = useState<RehabSession[]>([]);

  const commonInjuries = [
    'تمزق الرباط الصليبي الأمامي',
    'التواء الكاحل',
    'تمزق الغضروف الهلالي',
    'إجهاد عضلي',
    'التهاب المفاصل',
    'كسر العظم',
    'تمزق الأوتار',
    'تمزق الأربطة',
    'إصابة الظهر',
    'إصابة الرقبة',
    'إصابة الكتف',
    'إصابة الركبة',
  ];

  // Load prefilled patient data from state
  useEffect(() => {
    const state = location.state as any;
    if (state?.prefilledPatient) {
      const patient = state.prefilledPatient;
      setForm({
        name: patient.name,
        age: patient.age || 0,
        weight: patient.weight || 0,
        height: patient.height || 0,
        phone: patient.phone || '',
        sport: patient.sport || '',
        position: patient.position || '',
        profession: patient.profession || '',
        injuryType: patient.injuryType || '',
        notes: patient.notes || '',
        country: patient.country || '',
        city: patient.city || '',
        club: patient.club || '',
        treatmentType: (patient.treatmentType as 'sessions' | 'period') || 'sessions',
        treatmentValue: patient.treatmentValue || '',
        referralSource: (patient.referralSource as 'self' | 'doctor') || 'self',
        referringDoctor: patient.referringDoctor || '',
        logInitialSession: false,
        sessionPrice: '',
        sessionNotes: '',
        howDidTheyKnow: patient.howDidTheyKnow || '',
        medicalDiagnosis: patient.medicalDiagnosis || '',
        injurySide: patient.injurySide || '',
        injuryTypeDetail: patient.injuryTypeDetail || '',
        injuryDate: patient.injuryDate || '',
        injuryMechanism: patient.injuryMechanism || '',
        injuryRecurred: patient.injuryRecurred || '',
        injuryComment: patient.injuryComment || '',
        assessment: patient.assessment || '',
        primaryGoal: patient.primaryGoal || '',
        programType: patient.programType || '',
        email: patient.email || '',
        dateOfBirth: patient.dateOfBirth || '',
        gender: patient.gender || '',
        recoveryCurrentInjury: patient.recoveryData?.hasCurrentInjury || '',
        recoveryInjuryLocation: patient.recoveryData?.injuryLocation || '',
        recoveryInjuryType: patient.recoveryData?.injuryType || '',
        recoveryInjuryTypeOther: patient.recoveryData?.injuryTypeOther || '',
        recoveryPreviousSurgeries: patient.recoveryData?.previousSurgeries || '',
        recoverySurgeryType: patient.recoveryData?.surgeryType || '',
        recoverySurgeryDate: patient.recoveryData?.surgeryDate || '',
        recoveryHasSwelling: patient.recoveryData?.hasSwelling || '',
        recoveryGoals: patient.recoveryData?.goals || [],
        recoveryGoalOther: patient.recoveryData?.goalOther || '',
        recoveryPreSessionPain: patient.recoveryData?.preSessionPain !== undefined ? patient.recoveryData.preSessionPain : 5,
        recoveryPreSessionNotes: patient.recoveryData?.preSessionNotes || '',
        recoverySessionTypes: patient.recoveryData?.sessionTypes || [],
        recoverySessionDuration: patient.recoveryData?.sessionDuration || '',
        recoveryClientNotes: patient.recoveryData?.clientNotes || '',
        recoveryPostSessionPain: patient.recoveryData?.postSessionPain !== undefined ? patient.recoveryData.postSessionPain : 5,
        recoveryPostSessionNotes: patient.recoveryData?.postSessionNotes || '',
        recoveryNextSessionDate: patient.recoveryData?.nextSessionDate || '',
        recoveryFollowUpNotes: patient.recoveryData?.followUpNotes || '',
        performanceLevel: patient.performanceData?.performanceLevel || '',
        performanceGoals: patient.performanceData?.performanceGoals || [],
        performanceGoalText: patient.performanceData?.performanceGoalText || '',
        currentInjury: patient.performanceData?.currentInjury || '',
        injuryLocation: patient.performanceData?.injuryLocation || '',
        previousSurgeries: patient.performanceData?.previousSurgeries || '',
        chronicDiseases: patient.performanceData?.chronicDiseases || '',
        trainingYears: patient.performanceData?.trainingYears || '',
        trainingDaysPerWeek: patient.performanceData?.trainingDaysPerWeek || '',
        sleepHours: patient.performanceData?.sleepHours || '',
        diet: patient.performanceData?.diet || '',
        supplements: patient.performanceData?.supplements || '',
        fitnessLevelRating: patient.performanceData?.fitnessLevelRating || 5,
        strengthLevelRating: patient.performanceData?.strengthLevelRating || 5,
        speedLevelRating: patient.performanceData?.speedLevelRating || 5,
        enduranceLevelRating: patient.performanceData?.enduranceLevelRating || 5,
        clubTeam: patient.clubData?.team || '',
        clubInjuryCurrent: patient.clubData?.hasCurrentInjury || '',
        clubInjuryLocation: patient.clubData?.injuryLocation || '',
        clubInjuryType: patient.clubData?.injuryType || '',
        clubInjuryTypeOther: patient.clubData?.injuryTypeOther || '',
        clubSurgery: patient.clubData?.surgery || '',
        clubSurgeryType: patient.clubData?.surgeryType || '',
        clubSurgeryDate: patient.clubData?.surgeryDate || '',
        clubPainCurrent: patient.clubData?.currentPainLevel || 5,
        clubHasSwelling: patient.clubData?.hasSwelling || '',
        clubGoals: patient.clubData?.goals || [],
        clubGoalOther: patient.clubData?.goalOther || '',
        clubPrePain: patient.clubData?.prePain || 5,
        clubPreROM: patient.clubData?.preROM || '',
        clubPreMMT: patient.clubData?.preMMT || '',
        clubPreNotes: patient.clubData?.preNotes || '',
        clubSessionTypes: patient.clubData?.sessionTypes || [],
        clubSessionDuration: patient.clubData?.sessionDuration || '',
        clubSessionNotes: patient.clubData?.sessionNotes || '',
        clubPostPain: patient.clubData?.postPain || 5,
        clubPostROMImproved: patient.clubData?.postROMImproved || '',
        clubPostStrengthImproved: patient.clubData?.postStrengthImproved || '',
      });
      showSuccess('تم تحميل بيانات المصاب القديم');
    }
  }, [location.state]);

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchPatients(searchQuery);
  }, [searchQuery]);

  const handleSelectSuggestion = (patientId: string) => {
    const patient = getPatientById(patientId);
    if (patient) {
      setForm({
        name: patient.name,
        age: patient.age || 0,
        weight: patient.weight || 0,
        height: patient.height || 0,
        phone: patient.phone || '',
        sport: patient.sport || '',
        position: patient.position || '',
        profession: patient.profession || '',
        injuryType: patient.injuryType || '',
        notes: patient.notes || '',
        country: patient.country || '',
        city: patient.city || '',
        treatmentType: (patient.treatmentType as 'sessions' | 'period') || 'sessions',
        treatmentValue: patient.treatmentValue || '',
        referralSource: (patient.referralSource as 'self' | 'doctor') || 'self',
        referringDoctor: patient.referringDoctor || '',
        logInitialSession: false,
        sessionPrice: '',
        sessionNotes: '',
        howDidTheyKnow: patient.howDidTheyKnow || '',
        medicalDiagnosis: patient.medicalDiagnosis || '',
        injurySide: patient.injurySide as any || '',
        injuryTypeDetail: patient.injuryTypeDetail as any || '',
        injuryDate: patient.injuryDate || '',
        injuryMechanism: patient.injuryMechanism as any || '',
        injuryRecurred: patient.injuryRecurred as any || '',
        injuryComment: patient.injuryComment || '',
        assessment: patient.assessment || '',
        primaryGoal: patient.primaryGoal as any || '',
        programType: patient.programType as any || '',
        club: patient.club || '',
        email: patient.email || '',
        dateOfBirth: patient.dateOfBirth || '',
        gender: patient.gender || '',
        recoveryCurrentInjury: patient.recoveryData?.hasCurrentInjury || '',
        recoveryInjuryLocation: patient.recoveryData?.injuryLocation || '',
        recoveryInjuryType: patient.recoveryData?.injuryType || '',
        recoveryInjuryTypeOther: patient.recoveryData?.injuryTypeOther || '',
        recoveryPreviousSurgeries: patient.recoveryData?.previousSurgeries || '',
        recoverySurgeryType: patient.recoveryData?.surgeryType || '',
        recoverySurgeryDate: patient.recoveryData?.surgeryDate || '',
        recoveryHasSwelling: patient.recoveryData?.hasSwelling || '',
        recoveryGoals: patient.recoveryData?.goals || [],
        recoveryGoalOther: patient.recoveryData?.goalOther || '',
        recoveryPreSessionPain: patient.recoveryData?.preSessionPain !== undefined ? patient.recoveryData.preSessionPain : 5,
        recoveryPreSessionNotes: patient.recoveryData?.preSessionNotes || '',
        recoverySessionTypes: patient.recoveryData?.sessionTypes || [],
        recoverySessionDuration: patient.recoveryData?.sessionDuration || '',
        recoveryClientNotes: patient.recoveryData?.clientNotes || '',
        recoveryPostSessionPain: patient.recoveryData?.postSessionPain !== undefined ? patient.recoveryData.postSessionPain : 5,
        recoveryPostSessionNotes: patient.recoveryData?.postSessionNotes || '',
        recoveryNextSessionDate: patient.recoveryData?.nextSessionDate || '',
        recoveryFollowUpNotes: patient.recoveryData?.followUpNotes || '',
        performanceLevel: patient.performanceData?.performanceLevel || '',
        performanceGoals: patient.performanceData?.performanceGoals || [],
        performanceGoalText: patient.performanceData?.performanceGoalText || '',
        currentInjury: patient.performanceData?.currentInjury || '',
        injuryLocation: patient.performanceData?.injuryLocation || '',
        previousSurgeries: patient.performanceData?.previousSurgeries || '',
        chronicDiseases: patient.performanceData?.chronicDiseases || '',
        trainingYears: patient.performanceData?.trainingYears || '',
        trainingDaysPerWeek: patient.performanceData?.trainingDaysPerWeek || '',
        sleepHours: patient.performanceData?.sleepHours || '',
        diet: patient.performanceData?.diet || '',
        supplements: patient.performanceData?.supplements || '',
        fitnessLevelRating: patient.performanceData?.fitnessLevelRating || 5,
        strengthLevelRating: patient.performanceData?.strengthLevelRating || 5,
        speedLevelRating: patient.performanceData?.speedLevelRating || 5,
        enduranceLevelRating: patient.performanceData?.enduranceLevelRating || 5,
        clubTeam: patient.clubData?.team || '',
        clubInjuryCurrent: patient.clubData?.hasCurrentInjury || '',
        clubInjuryLocation: patient.clubData?.injuryLocation || '',
        clubInjuryType: patient.clubData?.injuryType || '',
        clubInjuryTypeOther: patient.clubData?.injuryTypeOther || '',
        clubSurgery: patient.clubData?.surgery || '',
        clubSurgeryType: patient.clubData?.surgeryType || '',
        clubSurgeryDate: patient.clubData?.surgeryDate || '',
        clubPainCurrent: patient.clubData?.currentPainLevel || 5,
        clubHasSwelling: patient.clubData?.hasSwelling || '',
        clubGoals: patient.clubData?.goals || [],
        clubGoalOther: patient.clubData?.goalOther || '',
        clubPrePain: patient.clubData?.prePain || 5,
        clubPreROM: patient.clubData?.preROM || '',
        clubPreMMT: patient.clubData?.preMMT || '',
        clubPreNotes: patient.clubData?.preNotes || '',
        clubSessionTypes: patient.clubData?.sessionTypes || [],
        clubSessionDuration: patient.clubData?.sessionDuration || '',
        clubSessionNotes: patient.clubData?.sessionNotes || '',
        clubPostPain: patient.clubData?.postPain || 5,
        clubPostROMImproved: patient.clubData?.postROMImproved || '',
        clubPostStrengthImproved: patient.clubData?.postStrengthImproved || '',
      });
      setSelectedPatientId(patientId);
      // Load old sessions
      const sessions = getPatientSessions(patientId);
      setOldSessions(sessions);
      setSearchQuery('');
      setShowSuggestions(false);
      showSuccess(`تم تحميل بيانات المصاب و${sessions.length} جلسة سابقة`);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage({
        file,
        caption: '',
        date: getEgyptDate()
      });
      showSuccess('تم اختيار الصورة');
    }
  };

  const handleMultiFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      // Validate file types
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp',
        'image/heic',
        'image/heif'
      ];
      const validFiles = files.filter(file => {
        const isValid = allowedTypes.includes(file.type) ||
          file.name.toLowerCase().endsWith('.pdf') ||
          file.name.toLowerCase().endsWith('.png') ||
          file.name.toLowerCase().endsWith('.jpg') ||
          file.name.toLowerCase().endsWith('.jpeg') ||
          file.name.toLowerCase().endsWith('.gif') ||
          file.name.toLowerCase().endsWith('.webp');
        return isValid;
      });

      if (validFiles.length !== files.length) {
        showError('بعض الملفات غير مدعومة. يُرجى اختيار PDF أو صور فقط');
      }

      const newFilesObj = validFiles.map(f => ({
        file: f,
        caption: '',
        date: getEgyptDate()
      }));
      setSelectedFiles(prev => [...prev, ...newFilesObj]);
      showSuccess(`تم إضافة ${validFiles.length} ملف/ملفات`);
    }
  };

  const handleUpdateFileProps = (index: number, field: 'caption' | 'date', value: string) => {
    setSelectedFiles(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    showSuccess('تم إزالة الملف');
  };

  const getFileIcon = (fileOrItem: any) => {
    const file = fileOrItem.file || fileOrItem;
    if (file.type === 'application/pdf') {
      return '📄';
    } else if (file.type.startsWith('image/')) {
      return '🖼️';
    }
    return '📎';
  };

  const sports = [
    'كرة القدم', 'كرة السلة', 'الكرة الطائرة', 'التنس', 'السباحة',
    'ألعاب القوى', 'كمال الأجسام', 'أخرى'
  ];

  // Calculate BMI
  const bmi = useMemo(() => {
    if (form.height > 0 && form.weight > 0) {
      const heightInMeters = form.height / 100;
      return (form.weight / (heightInMeters * heightInMeters)).toFixed(1);
    }
    return null;
  }, [form.weight, form.height]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim()) {
      showError('يرجى إدخال اسم المصاب');
      return;
    }

    try {
      const patientData: any = {
        name: form.name,
        age: form.age,
        weight: form.weight,
        height: form.height,
        phone: form.phone,
        email: form.email,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        country: form.country,
        city: form.city,
        club: form.club,
        category: activeTab,
        notes: form.notes,
        howDidTheyKnow: form.howDidTheyKnow,
        profession: form.profession,
        medicalDiagnosis: form.medicalDiagnosis,
        injurySide: form.injurySide,
        injuryTypeDetail: form.injuryTypeDetail,
        injuryDate: form.injuryDate,
        injuryMechanism: form.injuryMechanism,
        injuryRecurred: form.injuryRecurred,
        injuryComment: form.injuryComment,
        assessment: form.assessment,
        primaryGoal: form.primaryGoal,
        programType: form.programType,
      };

      if (activeTab !== 'recovery' && activeTab !== 'club') {
        patientData.sport = form.sport;
        patientData.position = form.position;
        patientData.injuryType = form.injuryType;
        patientData.treatmentType = form.treatmentType;
        patientData.treatmentValue = form.treatmentValue;

        if (activeTab === 'performance') {
          patientData.referralSource = form.referralSource;
          if (form.referralSource === 'doctor') {
            patientData.referringDoctor = form.referringDoctor;
          }
          patientData.performanceData = {
            performanceLevel: form.performanceLevel,
            performanceGoals: form.performanceGoals,
            performanceGoalText: form.performanceGoalText,
            currentInjury: form.currentInjury,
            injuryLocation: form.injuryLocation,
            previousSurgeries: form.previousSurgeries,
            chronicDiseases: form.chronicDiseases,
            trainingYears: form.trainingYears,
            trainingDaysPerWeek: form.trainingDaysPerWeek,
            sleepHours: form.sleepHours,
            diet: form.diet,
            supplements: form.supplements,
            fitnessLevelRating: form.fitnessLevelRating,
            strengthLevelRating: form.strengthLevelRating,
            speedLevelRating: form.speedLevelRating,
            enduranceLevelRating: form.enduranceLevelRating,
          };
        }
      }

      if (activeTab === 'recovery') {
        patientData.sport = form.sport;
        patientData.club = form.club;
        patientData.recoveryData = {
          hasCurrentInjury: form.recoveryCurrentInjury,
          injuryLocation: form.recoveryInjuryLocation,
          injuryType: form.recoveryInjuryType,
          injuryTypeOther: form.recoveryInjuryTypeOther,
          previousSurgeries: form.recoveryPreviousSurgeries,
          surgeryType: form.recoverySurgeryType,
          surgeryDate: form.recoverySurgeryDate,
          hasSwelling: form.recoveryHasSwelling,
          goals: form.recoveryGoals,
          goalOther: form.recoveryGoalOther,
          preSessionPain: form.recoveryPreSessionPain,
          preSessionNotes: form.recoveryPreSessionNotes,
          sessionTypes: form.recoverySessionTypes,
          sessionDuration: form.recoverySessionDuration,
          clientNotes: form.recoveryClientNotes,
          postSessionPain: form.recoveryPostSessionPain,
          postSessionNotes: form.recoveryPostSessionNotes,
          nextSessionDate: form.recoveryNextSessionDate,
          followUpNotes: form.recoveryFollowUpNotes,
        };
      }

      if (activeTab === 'club') {
        patientData.sport = form.sport;
        patientData.position = form.position;
        patientData.club_data = {
          team: form.clubTeam,
          performanceLevel: form.performanceLevel,
          hasCurrentInjury: form.clubInjuryCurrent,
          injuryLocation: form.clubInjuryLocation,
          injuryType: form.clubInjuryType,
          injuryTypeOther: form.clubInjuryTypeOther,
          surgery: form.clubSurgery,
          surgeryType: form.clubSurgeryType,
          surgeryDate: form.clubSurgeryDate,
          currentPainLevel: form.clubPainCurrent,
          hasSwelling: form.clubHasSwelling,
          goals: form.clubGoals,
          goalOther: form.clubGoalOther,
          prePain: form.clubPrePain,
          preROM: form.clubPreROM,
          preMMT: form.clubPreMMT,
          preNotes: form.clubPreNotes,
          sessionTypes: form.clubSessionTypes,
          sessionDuration: form.clubSessionDuration,
          sessionNotes: form.clubSessionNotes,
          postPain: form.clubPostPain,
          postROMImproved: form.clubPostROMImproved,
          postStrengthImproved: form.clubPostStrengthImproved,
        };
      }

      const newPatient = addPatient(patientData);

      // Upload single image if selected
      if (selectedImage) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target?.result as string;
          const base64Data = base64.split(',')[1];
          addPatientImage(newPatient.id, selectedImage.file, base64Data, selectedImage.caption, selectedImage.date);
        };
        reader.readAsDataURL(selectedImage.file);
        showSuccess('تم رفع الصورة بنجاح');
      }

      // Upload multiple files if selected
      if (selectedFiles.length > 0) {
        const { addPatientFile } = await import('@/lib/db');
        let uploadedCount = 0;

        for (const item of selectedFiles) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const base64 = event.target?.result as string;
            const base64Data = base64.split(',')[1];
            addPatientFile(newPatient.id, item.file, base64Data, item.caption, item.date);
            uploadedCount++;
            if (uploadedCount === selectedFiles.length) {
              showSuccess(`تم رفع ${selectedFiles.length} ملف/ملفات بنجاح`);
            }
          };
          reader.readAsDataURL(item.file);
        }
      }

      // If updating old patient with a new session
      if (selectedPatientId && form.logInitialSession) {
        const { addSession } = await import('@/lib/db');
        addSession({
          patientId: selectedPatientId,
          patientName: form.name,
          date: getEgyptDate(),
          attended: true,
          notes: form.sessionNotes || 'جلسة جديدة',
          price: parseFloat(form.sessionPrice) || 0,
          isPaid: false,
          exercise: 'جلسة تأهيل',
          reps: 0,
          sets: 0,
          intensity: 0,
          painLevel: 0
        });
        showSuccess('تمت إضافة الجلسة بنجاح');
      } else if (form.logInitialSession) {
        const { addSession } = await import('@/lib/db');
        addSession({
          patientId: newPatient.id,
          patientName: newPatient.name,
          date: getEgyptDate(),
          attended: true,
          notes: form.sessionNotes || 'جلسة افتتاحية',
          price: parseFloat(form.sessionPrice) || 0,
          isPaid: false,
          exercise: 'جلسة تأهيل',
          reps: 0,
          sets: 0,
          intensity: 0,
          painLevel: 0
        });
      }

      showSuccess('تمت إضافة البيانات بنجاح');
      navigate('/patients');
    } catch (err) {
      showError('فشل في إضافة البيانات');
    }
  };

  const tabs = [
    { id: 'rehab', label: 'تأهيل', icon: '🎯', desc: 'إضافة لبرنامج التأهيل' },
    { id: 'performance', label: 'تحسين أداء', icon: '🚀', desc: 'برامج تحسين الأداء الرياضي' },
    { id: 'recovery', label: 'استشفاف', icon: '❄️', desc: 'برامج الاستشفاء والتعافي' },
    { id: 'club', label: 'النادي', icon: '🏆', desc: 'برامج أندية رياضية' },
  ];

  return (
    <Layout>
      <style>{CSS}</style>
      <div className="ap-root" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '28px 32px' }}>

        {/* Header */}
        <div className="fu" style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: 'rgba(37,99,235,0.1)', border: '1px solid rgba(37,99,235,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text)'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="8.5" cy="7" r="4" />
              <line x1="20" y1="8" x2="20" y2="14" />
              <line x1="23" y1="11" x2="17" y2="11" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-d)', fontWeight: 900, fontSize: 26, color: 'var(--text)', margin: 0 }}>
              {activeTab === 'recovery' ? 'طلب استشفاف جديد' : 'إضافة مصاب جديد'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, margin: '4px 0 0' }}>
              اختر الفئة وأكمل البيانات المطلوبة
            </p>
          </div>
        </div>

        {/* Categories / Slides */}
        <div className="fu" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          marginBottom: 32,
          maxWidth: 800
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                background: activeTab === tab.id ? '#1B3158' : '#FFFFFF',
                border: activeTab === tab.id ? '2px solid #5D8B37' : '1px solid rgba(27,49,88,0.1)',
                borderRadius: 16,
                padding: '20px',
                textAlign: 'right',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                outline: 'none',
                boxShadow: activeTab === tab.id ? '0 10px 20px rgba(27,49,88,0.2)' : '0 2px 8px rgba(0,0,0,0.02)'
              }}
            >
              <span style={{ fontSize: 24 }}>{tab.icon}</span>
              <span style={{
                fontFamily: 'var(--font-d)',
                fontWeight: 800,
                fontSize: 18,
                color: activeTab === tab.id ? '#FFFFFF' : '#1B3158'
              }}>
                {tab.label}
              </span>
              <span style={{ fontSize: 11, color: activeTab === tab.id ? 'rgba(255,255,255,0.7)' : '#6B7280' }}>{tab.desc}</span>
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="fu" style={{ maxWidth: 800 }}>
          <div style={{
            background: 'var(--surface)', border: '1px solid rgba(11,31,58,0.1)',
            borderRadius: 16, padding: 32,
            boxShadow: '0 4px 24px rgba(11,31,58,0.06)'
          }}>

            {/* Section: Search for Old Patient */}
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, color: 'var(--teal)' }}>البحث عن حساب قديم (اختياري)</h3>

            <div style={{ marginBottom: 24, position: 'relative' }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                ابدأ بكتابة الاسم لإيجاد حسابات قديمة
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="مثال: أح (لإيجاد أحمد محمد)..."
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                  }}
                />

                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    left: 0,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.12)',
                    borderRadius: 10,
                    marginTop: 4,
                    maxHeight: '300px',
                    overflowY: 'auto',
                    zIndex: 100,
                    boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
                  }}>
                    {suggestions.map((patient) => (
                      <button
                        key={patient.id}
                        type="button"
                        onClick={() => handleSelectSuggestion(patient.id)}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          background: 'transparent',
                          border: 'none',
                          borderBottom: '1px solid var(--border2)',
                          textAlign: 'right',
                          cursor: 'pointer',
                          transition: 'background 0.2s ease',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          color: 'var(--text)',
                          fontFamily: 'var(--font-b)',
                          outline: 'none'
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#D1D5DB')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {patient.age} سنة • {patient.sport || 'بدون رياضة'}
                        </span>
                        <span style={{ fontWeight: 700 }}>{patient.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {suggestions.length > 0 && (
                <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8, margin: 0 }}>
                  {suggestions.length} حساب قديم متاح
                </p>
              )}
            </div>

            {/* Section: Basic Info */}
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>البيانات الأساسية</h3>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                الاسم الثلاثي *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="أدخل الاسم الثلاثي بالكامل"
                style={{
                  width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 2fr) 1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تاريخ الميلاد</label>
                  <input
                    type="date"
                    value={form.dateOfBirth}
                    onChange={(e) => {
                      const dob = e.target.value;
                      let age = 0;
                      if (dob) {
                        const birthDate = new Date(dob);
                        const today = new Date();
                        age = today.getFullYear() - birthDate.getFullYear();
                        const m = today.getMonth() - birthDate.getMonth();
                        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                          age--;
                        }
                      }
                      setForm({ ...form, dateOfBirth: dob, age });
                    }}
                    style={{
                      width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                      fontFamily: 'var(--font-b)', outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>العمر (يُحسب تلقائيًا)</label>
                  <input
                    type="number"
                    value={form.age}
                    readOnly
                    placeholder="سيتم الحساب بناءً على تاريخ الميلاد"
                    style={{
                      width: '100%', height: 48, padding: '0 16px', background: 'rgba(216,210,200,0.1)',
                      border: '1px solid var(--border2)', borderRadius: 10, color: 'var(--text-muted)',
                      fontFamily: 'var(--font-b)', outline: 'none'
                    }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الجنس</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value as any })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                >
                  <option value="">اختر الجنس...</option>
                  <option value="ذكر">ذكر</option>
                  <option value="أنثى">أنثى</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الوزن (كجم)</label>
                <input
                  type="number"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الطول (سم)</label>
                <input
                  type="number"
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: parseInt(e.target.value) || 0 })}
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>المهنة</label>
                <input
                  type="text"
                  value={form.profession}
                  onChange={(e) => setForm({ ...form, profession: e.target.value })}
                  placeholder="مثال: طالب، رياضي محترف..."
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                  مؤشر كتلة الجسم BMI (يُحسب تلقائيًا)
                </label>
                <div style={{
                  width: '100%', height: 48, padding: '0 16px', background: bmi ? 'rgba(216,210,200,0.1)' : 'var(--surface2)',
                  border: `1px solid ${bmi ? 'var(--teal)' : 'var(--border2)'}`, borderRadius: 10,
                  color: bmi ? 'var(--teal)' : 'var(--text-muted)',
                  fontFamily: 'var(--font-b)', fontSize: 14, display: 'flex', alignItems: 'center'
                }}>
                  {bmi ? `${bmi} ${parseFloat(bmi) >= 25 ? '(وزن زائد)' : parseFloat(bmi) < 18.5 ? '(نحافة)' : '(طبيعي)'}` : '—'}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الدولة</label>
                <input
                  type="text"
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                  placeholder="مثال: مصر"
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>المدينة</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="مثال: القاهرة"
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>رقم الهاتف</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="رقم الهاتف للتواصل"
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>البريد الإلكتروني</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="البريد الإلكتروني"
                  style={{
                    width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                    fontFamily: 'var(--font-b)', outline: 'none'
                  }}
                />
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>هو عرف المكان منين</label>
              <input
                type="text"
                value={form.howDidTheyKnow}
                onChange={(e) => setForm({ ...form, howDidTheyKnow: e.target.value })}
                placeholder="مثال: صديق، فيسبوك، جوجل، طبيب..."
                style={{
                  width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', outline: 'none'
                }}
              />
            </div>



            {/* Section: Image Upload */}
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--teal)' }}>صور المصاب (اختياري)</h3>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                صورة الحالة / الإصابة
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                style={{
                  width: '100%',
                  padding: '10px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(11,31,58,0.18)',
                  borderRadius: 10,
                  color: 'var(--text)',
                  fontFamily: 'var(--font-b)',
                  fontSize: 14,
                  outline: 'none',
                  cursor: 'pointer'
                }}
              />
              {selectedImage && (
                <div style={{ marginTop: 12, padding: 12, background: '#D1D5DB', borderRadius: 8 }}>
                  <p style={{ fontSize: 13, color: 'var(--success)', marginTop: 0, marginBottom: 12, fontWeight: 700 }}>
                    ✓ تم اختيار: {selectedImage.file.name}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>تعليق / وصف التعليق</label>
                      <input
                        type="text"
                        value={selectedImage.caption}
                        onChange={e => setSelectedImage({ ...selectedImage, caption: e.target.value })}
                        placeholder="أضف تعليق للصورة"
                        style={{ width: '100%', padding: '6px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 6, fontSize: 12, outline: 'none', color: 'var(--text)' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>تاريخ الصورة</label>
                      <input
                        type="date"
                        value={selectedImage.date}
                        onChange={e => setSelectedImage({ ...selectedImage, date: e.target.value })}
                        style={{ width: '100%', padding: '6px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 6, fontSize: 12, outline: 'none', color: 'var(--text)' }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section: Multi-File Upload for Injury Documents */}
            <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>ملفات الإصابة (صور، تقارير، أشعة)</h3>

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                أرفق ملفات الإصابة (PDF، صور،Screenshots، PNG، JPG)
              </label>
              <div style={{
                border: '2px dashed var(--border2)',
                borderRadius: 12,
                padding: 24,
                background: 'rgba(255,255,255,0.05)',
                textAlign: 'center',
                marginBottom: 16
              }}>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  multiple
                  onChange={handleMultiFileSelect}
                  id="multi-file-upload"
                  style={{ display: 'none' }}
                />
                <label
                  htmlFor="multi-file-upload"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 12,
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ fontSize: 48, opacity: 0.5 }}>📁</div>
                  <div style={{ color: 'var(--text)', fontFamily: 'var(--font-b)', fontSize: 14 }}>
                    <span style={{ fontWeight: 700, color: 'var(--blue)' }}>اضغط لاختيار الملفات</span> أو اسحبها وأفلتها هنا
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    PDF، PNG، JPG، JPEG، GIF، WebP
                  </div>
                </label>
              </div>

              {/* Selected Files Preview */}
              {selectedFiles.length > 0 && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: 12
                }}>
                  {selectedFiles.map((item, index) => (
                    <div
                      key={`${item.file.name}-${index}`}
                      style={{
                        background: '#D1D5DB',
                        border: '1px solid rgba(11,31,58,0.12)',
                        borderRadius: 10,
                        padding: 12,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                        position: 'relative'
                      }}
                    >
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 4
                      }}>
                        <span style={{ fontSize: 24 }}>{getFileIcon(item.file)}</span>
                        <div style={{ flex: 1, overflow: 'hidden' }}>
                          <p style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: 'var(--text)',
                            fontFamily: 'var(--font-b)',
                            margin: 0,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {item.file.name}
                          </p>
                          <p style={{
                            fontSize: 10,
                            color: 'var(--text-muted)',
                            fontFamily: 'var(--font-b)',
                            margin: 0
                          }}>
                            {(item.file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
                        <input
                          type="text"
                          value={item.caption}
                          onChange={e => handleUpdateFileProps(index, 'caption', e.target.value)}
                          placeholder="أضف تعليق للملف"
                          style={{ width: '100%', padding: '4px 8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 4, fontSize: 10, outline: 'none', color: 'var(--text)' }}
                        />
                        <input
                          type="date"
                          value={item.date}
                          onChange={e => handleUpdateFileProps(index, 'date', e.target.value)}
                          style={{ width: '100%', padding: '4px 8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.12)', borderRadius: 4, fontSize: 10, outline: 'none', color: 'var(--text)' }}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(index)}
                        style={{
                          width: '100%',
                          padding: '6px 8px',
                          background: 'rgba(248,113,113,0.1)',
                          border: '1px solid rgba(248,113,113,0.3)',
                          borderRadius: 6,
                          color: 'var(--danger)',
                          fontFamily: 'var(--font-b)',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'var(--danger)';
                          e.currentTarget.style.color = '#fff';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(248,113,113,0.1)';
                          e.currentTarget.style.color = 'var(--danger)';
                        }}
                      >
                        🗑️ إزالة
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {selectedFiles.length > 0 && (
                <p style={{ fontSize: 11, color: 'var(--success)', marginTop: 12, margin: 0 }}>
                  ✓ تم اختيار {selectedFiles.length} ملف/ملفات
                </p>
              )}
            </div>

            {/* Section: Old Sessions */}
            {selectedPatientId && oldSessions.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, color: 'var(--blue)' }}>
                  الجلسات السابقة ({oldSessions.length})
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {oldSessions.slice(0, 5).map((session, index) => (
                    <div
                      key={session.id}
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(11,31,58,0.12)',
                        borderRadius: 10,
                        padding: '12px 16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'var(--font-b)', margin: 0 }}>
                          {session.exercise || 'جلسة علاجية'}
                        </p>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', margin: '4px 0 0' }}>
                          {session.date} {session.sets > 0 && `• ${session.sets} مجموعات × ${session.reps} تكرار`}
                          {session.price > 0 && <span style={{ color: 'var(--blue)', fontWeight: 700, marginRight: 8 }}>{session.price} ج.م</span>}
                        </p>
                      </div>
                      {session.attended && (
                        <div style={{
                          width: 24, height: 24, borderRadius: 6,
                          background: 'var(--success)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: '#fff'
                        }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                      )}
                    </div>
                  ))}
                  {oldSessions.length > 5 && (
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-b)', margin: '8px 0 0', textAlign: 'center' }}>
                      ... و{oldSessions.length - 5} جلسات أخرى
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Section: Extra Info */}
            {true && (
              <>
                <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>النشاط الرياضي</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الرياضة</label>
                    <select
                      value={form.sport}
                      onChange={(e) => setForm({ ...form, sport: e.target.value })}
                      style={{
                        width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                        fontFamily: 'var(--font-b)', outline: 'none'
                      }}
                    >
                      <option value="">اختر الرياضة...</option>
                      {sports.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>المركز</label>
                    <input
                      type="text"
                      value={form.position}
                      onChange={(e) => setForm({ ...form, position: e.target.value })}
                      placeholder="مركز اللعب"
                      style={{
                        width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                        fontFamily: 'var(--font-b)', outline: 'none'
                      }}
                    />
                  </div>

                  {(activeTab === 'club' || activeTab === 'recovery') && (
                    <>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>النادي</label>
                        <input
                          type="text"
                          value={form.club}
                          onChange={(e) => setForm({ ...form, club: e.target.value })}
                          placeholder="اسم النادي"
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الفريق / الدوري</label>
                        <input
                          type="text"
                          value={form.clubTeam}
                          onChange={(e) => setForm({ ...form, clubTeam: e.target.value })}
                          placeholder="اسم الفريق أو الدوري"
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        />
                      </div>
                    </>
                  )}

                  {(activeTab === 'performance' || activeTab === 'club') && (
                    <div>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>المستوى</label>
                      <select
                        value={form.performanceLevel}
                        onChange={(e) => setForm({ ...form, performanceLevel: e.target.value as any })}
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      >
                        <option value="">اختر المستوى...</option>
                        <option value="هاوي">هاوي</option>
                        <option value="شبه محترف">شبه محترف</option>
                        <option value="محترف">محترف</option>
                      </select>
                    </div>
                  )}
                </div>

                {activeTab === 'rehab' || activeTab === 'club' ? (
                  <>
                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>بيانات البرنامج</h3>

                    {/* ٢- ملف الإصابة */}
                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نوع الإصابة / البرنامج</label>
                      <select
                        value={showNewInjury ? '__add_new__' : form.injuryType}
                        onChange={(e) => {
                          if (e.target.value === '__add_new__') {
                            setShowNewInjury(true);
                            setNewInjuryInput('');
                          } else {
                            setForm({ ...form, injuryType: e.target.value });
                            setShowNewInjury(false);
                          }
                        }}
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none', cursor: 'pointer'
                        }}
                      >
                        <option value="">اختر نوع الإصابة...</option>
                        {commonInjuries.map((injury) => (
                          <option key={injury} value={injury}>{injury}</option>
                        ))}
                        <option value="__add_new__" style={{ background: '#1B3158' }}>➕ إضافة إصابة جديدة</option>
                      </select>

                      {showNewInjury && (
                        <div className="fu" style={{ marginTop: 12, display: 'flex', gap: 8 }}>
                          <input
                            type="text"
                            value={newInjuryInput}
                            onChange={(e) => setNewInjuryInput(e.target.value)}
                            placeholder="أدخل اسم الإصابة الجديدة..."
                            style={{
                              flex: 1, height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newInjuryInput.trim()) {
                                setForm({ ...form, injuryType: newInjuryInput.trim() });
                                setShowNewInjury(false);
                                setNewInjuryInput('');
                              }
                            }}
                            style={{
                              padding: '0 20px', height: 48,
                              background: 'var(--success)', border: 'none', borderRadius: 10,
                              color: '#000', fontFamily: 'var(--font-b)', fontWeight: 700,
                              cursor: 'pointer', transition: 'all 0.2s ease'
                            }}
                          >
                            ✓ إضافة
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowNewInjury(false);
                              setNewInjuryInput('');
                            }}
                            style={{
                              padding: '0 20px', height: 48,
                              background: '#D1D5DB', border: '1px solid rgba(11,31,58,0.18)',
                              borderRadius: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-b)',
                              fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease'
                            }}
                          >
                            ✕ إلغاء
                          </button>
                        </div>
                      )}
                    </div>

                    {/* ٢- ملف الإصابة - Injury File Section */}
                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--teal)' }}>٢- ملف الإصابة</h3>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>التشخيص الطبي</label>
                      <input
                        type="text"
                        value={form.medicalDiagnosis}
                        onChange={(e) => setForm({ ...form, medicalDiagnosis: e.target.value })}
                        placeholder="أدخل التشخيص الطبي..."
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>جهة الإصابة</label>
                        <select
                          value={form.injurySide}
                          onChange={(e) => setForm({ ...form, injurySide: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر الجهة...</option>
                          <option value="يمين">يمين</option>
                          <option value="شمال">شمال</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تاريخ الإصابة</label>
                        <input
                          type="date"
                          value={form.injuryDate}
                          onChange={(e) => setForm({ ...form, injuryDate: e.target.value })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نوع الإصابة</label>
                      <select
                        value={form.injuryTypeDetail}
                        onChange={(e) => setForm({ ...form, injuryTypeDetail: e.target.value as any })}
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      >
                        <option value="">اختر نوع الإصابة...</option>
                        <option value="عضلية">عضلية</option>
                        <option value="أربطة">أربطة</option>
                        <option value="أوتار">أوتار</option>
                        <option value="كسر">كسر</option>
                        <option value="بعد عملية جراحية">بعد عملية جراحية</option>
                      </select>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>طريقة حدوث الإصابة</label>
                      <select
                        value={form.injuryMechanism}
                        onChange={(e) => setForm({ ...form, injuryMechanism: e.target.value as any })}
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      >
                        <option value="">اختر الطريقة...</option>
                        <option value="احتكاك مباشر">احتكاك مباشر</option>
                        <option value="بدون احتكاك">بدون احتكاك</option>
                        <option value="تحميل زائد">تحميل زائد</option>
                      </select>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>هل تكررت الإصابة من قبل؟</label>
                      <select
                        value={form.injuryRecurred}
                        onChange={(e) => setForm({ ...form, injuryRecurred: e.target.value as any })}
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      >
                        <option value="">اختر...</option>
                        <option value="نعم">نعم</option>
                        <option value="لا">لا</option>
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تعليق على الإصابة</label>
                        <textarea
                          value={form.injuryComment}
                          onChange={(e) => setForm({ ...form, injuryComment: e.target.value })}
                          rows={3}
                          placeholder="أي تعليق إضافي حول الإصابة..."
                          style={{
                            width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none', resize: 'vertical'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>٣- قسم التقييم</label>
                        <textarea
                          value={form.assessment}
                          onChange={(e) => setForm({ ...form, assessment: e.target.value })}
                          rows={3}
                          placeholder="أدخل التقييم..."
                          style={{
                            width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none', resize: 'vertical'
                          }}
                        />
                      </div>
                    </div>

                    {/* ٤- خطة التأهيل */}
                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٤- خطة التأهيل</h3>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>الهدف الأساسي</label>
                      <select
                        value={form.primaryGoal}
                        onChange={(e) => setForm({ ...form, primaryGoal: e.target.value as any })}
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      >
                        <option value="">اختر الهدف...</option>
                        <option value="تقليل الألم">تقليل الألم</option>
                        <option value="تحسين المدى الحركي">تحسين المدى الحركي</option>
                        <option value="تقوية عضلية">تقوية عضلية</option>
                        <option value="عودة للملاعب">عودة للملاعب</option>
                        <option value="تحسين الأداء الرياضي">تحسين الأداء الرياضي</option>
                      </select>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نوع البرنامج</label>
                      <select
                        value={form.programType}
                        onChange={(e) => setForm({ ...form, programType: e.target.value as any })}
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      >
                        <option value="">اختر نوع البرنامج...</option>
                        <option value="علاج يدوي">علاج يدوي</option>
                        <option value="تمارين">تمارين</option>
                        <option value="إبر جافة">إبر جافة</option>
                        <option value="تأهيل رياضي متقدم">تأهيل رياضي متقدم</option>
                        <option value="بروتوكول بعد العمليات">بروتوكول بعد العمليات</option>
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نظام المتابعة</label>
                        <select
                          value={form.treatmentType}
                          onChange={(e) => setForm({ ...form, treatmentType: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="sessions">عدد جلسات</option>
                          <option value="period">مدة زمنية</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>
                          {form.treatmentType === 'sessions' ? 'الكمية (جلسة)' : 'المدة (يوم/أسبوع)'}
                        </label>
                        <input
                          type="text"
                          value={form.treatmentValue}
                          onChange={(e) => setForm({ ...form, treatmentValue: e.target.value })}
                          placeholder={form.treatmentType === 'sessions' ? 'مثال: 12 جلسة' : 'مثال: 4 أسابيع'}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        />
                      </div>
                    </div>
                  </>
                ) : activeTab === 'performance' ? (
                  <>
                    {/* Performance Sections */}
                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٢️⃣ الهدف من الاشتراك</h3>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'block' }}>اختر أهدافك (يمكنك اختيار أكثر من هدف)</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                        {['زيادة القوة', 'زيادة السرعة', 'تحسين الرشاقة', 'زيادة القدرة العضلية', 'تحسين التحمل', 'تقليل الإصابات', 'تحسين المستوى العام'].map((goal) => (
                          <label key={goal} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: 8, border: '1px solid rgba(11,31,58,0.18)' }}>
                            <input
                              type="checkbox"
                              checked={form.performanceGoals.includes(goal)}
                              onChange={(e) => {
                                if (e.target.checked) setForm(f => ({ ...f, performanceGoals: [...f.performanceGoals, goal] }));
                                else setForm(f => ({ ...f, performanceGoals: f.performanceGoals.filter(g => g !== goal) }));
                              }}
                              style={{ width: 16, height: 16, accentColor: 'var(--blue)' }}
                            />
                            <span style={{ fontSize: 13, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{goal}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>اكتب هدفك بالتحديد</label>
                      <textarea
                        value={form.performanceGoalText}
                        onChange={(e) => setForm({ ...form, performanceGoalText: e.target.value })}
                        rows={3}
                        placeholder="ما الذي تطمح للوصول إليه من خلال البرنامج؟"
                        style={{
                          width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none', resize: 'vertical'
                        }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٣️⃣ التاريخ الصحي والرياضي</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>هل تعاني من إصابة حالية؟</label>
                        <select
                          value={form.currentInjury}
                          onChange={(e) => setForm({ ...form, currentInjury: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>
                      {form.currentInjury === 'نعم' && (
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تحديد مكان الإصابة</label>
                          <input
                            type="text"
                            value={form.injuryLocation}
                            onChange={(e) => setForm({ ...form, injuryLocation: e.target.value })}
                            placeholder="مثال: الركبة اليمنى"
                            style={{
                              width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>هل أجريت عملية جراحية سابقًا؟</label>
                        <select
                          value={form.previousSurgeries}
                          onChange={(e) => setForm({ ...form, previousSurgeries: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>هل تعاني من أمراض مزمنة؟</label>
                        <select
                          value={form.chronicDiseases}
                          onChange={(e) => setForm({ ...form, chronicDiseases: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="سكر">سكر</option>
                          <option value="ضغط">ضغط</option>
                          <option value="لا يوجد">لا يوجد</option>
                          <option value="أخرى">أخرى</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>عدد سنوات التدريب</label>
                        <input
                          type="number"
                          value={form.trainingYears}
                          onChange={(e) => setForm({ ...form, trainingYears: e.target.value })}
                          placeholder="سنة"
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>عدد أيام التدريب أسبوعيًا</label>
                        <input
                          type="number"
                          value={form.trainingDaysPerWeek}
                          onChange={(e) => setForm({ ...form, trainingDaysPerWeek: e.target.value })}
                          placeholder="أيام"
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        />
                      </div>
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٤️⃣ نمط الحياة</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>عدد ساعات النوم</label>
                        <select
                          value={form.sleepHours}
                          onChange={(e) => setForm({ ...form, sleepHours: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="أقل من 6">أقل من 6</option>
                          <option value="6–8">6–8</option>
                          <option value="أكثر من 8">أكثر من 8</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>النظام الغذائي</label>
                        <select
                          value={form.diet}
                          onChange={(e) => setForm({ ...form, diet: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="منتظم">منتظم</option>
                          <option value="غير منتظم">غير منتظم</option>
                          <option value="مع أخصائي تغذية">مع أخصائي تغذية</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>مكملات غذائية</label>
                      <input
                        type="text"
                        value={form.supplements}
                        onChange={(e) => setForm({ ...form, supplements: e.target.value })}
                        placeholder="أدخل المكملات (إن وُجدت)"
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٥️⃣ تقييم ذاتي سريع (1-10)</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
                      {[
                        { label: 'مستوى لياقتك الحالي', key: 'fitnessLevelRating' },
                        { label: 'مستوى قوتك', key: 'strengthLevelRating' },
                        { label: 'مستوى سرعتك', key: 'speedLevelRating' },
                        { label: 'مستوى التحمل', key: 'enduranceLevelRating' }
                      ].map((item) => (
                        <div key={item.key}>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', justifyContent: 'space-between' }}>
                            <span>{item.label}</span>
                            <span style={{ color: 'var(--blue)', fontSize: 14 }}>{form[item.key as keyof typeof form]}/10</span>
                          </label>
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={form[item.key as keyof typeof form] as number}
                            onChange={(e) => setForm({ ...form, [item.key]: parseInt(e.target.value) })}
                            style={{
                              width: '100%',
                              accentColor: 'var(--blue)',
                              cursor: 'pointer'
                            }}
                          />
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'rgba(11,31,58,0.18)', marginTop: 4 }}>
                            <span>1 (ضعيف)</span>
                            <span>10 (ممتاز)</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : activeTab === 'recovery' ? (
                  <>
                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٢️⃣ بيانات الإصابة / الحالة الحالية</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>إصابة حالية؟</label>
                        <select
                          value={form.recoveryCurrentInjury}
                          onChange={(e) => setForm({ ...form, recoveryCurrentInjury: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>

                      {form.recoveryCurrentInjury === 'نعم' && (
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>مكان الإصابة</label>
                          <input
                            type="text"
                            value={form.recoveryInjuryLocation}
                            onChange={(e) => setForm({ ...form, recoveryInjuryLocation: e.target.value })}
                            placeholder="حدد مكان الإصابة..."
                            style={{
                              width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نوع الإصابة</label>
                        <select
                          value={form.recoveryInjuryType}
                          onChange={(e) => setForm({ ...form, recoveryInjuryType: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="عضلية">عضلية</option>
                          <option value="أربطة">أربطة</option>
                          <option value="أوتار">أوتار</option>
                          <option value="مفصل">مفصل</option>
                          <option value="أخرى">أخرى</option>
                        </select>
                      </div>
                      {form.recoveryInjuryType === 'أخرى' && (
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تحديد أخرى</label>
                          <input
                            type="text"
                            value={form.recoveryInjuryTypeOther}
                            onChange={(e) => setForm({ ...form, recoveryInjuryTypeOther: e.target.value })}
                            placeholder="حدد نوع الإصابة..."
                            style={{
                              width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>عملية جراحية سابقة؟</label>
                        <select
                          value={form.recoveryPreviousSurgeries}
                          onChange={(e) => setForm({ ...form, recoveryPreviousSurgeries: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تورم / التهاب؟</label>
                        <select
                          value={form.recoveryHasSwelling}
                          onChange={(e) => setForm({ ...form, recoveryHasSwelling: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>
                    </div>

                    {form.recoveryPreviousSurgeries === 'نعم' && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نوع العملية</label>
                          <input
                            type="text"
                            value={form.recoverySurgeryType}
                            onChange={(e) => setForm({ ...form, recoverySurgeryType: e.target.value })}
                            placeholder="حدد نوع العملية..."
                            style={{
                              width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تاريخ العملية</label>
                          <input
                            type="date"
                            value={form.recoverySurgeryDate}
                            onChange={(e) => setForm({ ...form, recoverySurgeryDate: e.target.value })}
                            style={{
                              width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٣️⃣ هدف الاستشفاء</h3>

                    <div style={{ marginBottom: 24 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                        {['تقليل الألم', 'استعادة المدى الحركي', 'تقليل التعب العضلي', 'زيادة القوة العضلية', 'تحسين الأداء بعد التدريب / مباراة'].map((goal) => (
                          <label key={goal} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: 8, border: '1px solid rgba(11,31,58,0.18)' }}>
                            <input
                              type="checkbox"
                              checked={form.recoveryGoals.includes(goal)}
                              onChange={(e) => {
                                if (e.target.checked) setForm(f => ({ ...f, recoveryGoals: [...f.recoveryGoals, goal] }));
                                else setForm(f => ({ ...f, recoveryGoals: f.recoveryGoals.filter(g => g !== goal) }));
                              }}
                              style={{ width: 16, height: 16, accentColor: 'var(--blue)' }}
                            />
                            <span style={{ fontSize: 13, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{goal}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>أخرى (حدد)</label>
                      <input
                        type="text"
                        value={form.recoveryGoalOther}
                        onChange={(e) => setForm({ ...form, recoveryGoalOther: e.target.value })}
                        placeholder="أهداف أخرى..."
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٤️⃣ تقييم قبل الجلسة</h3>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', justifyContent: 'space-between' }}>
                        <span>الألم قبل الجلسة</span>
                        <span style={{ color: 'var(--blue)', fontSize: 14 }}>{form.recoveryPreSessionPain}/10</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={form.recoveryPreSessionPain}
                        onChange={(e) => setForm({ ...form, recoveryPreSessionPain: parseInt(e.target.value) })}
                        style={{ width: '100%', accentColor: 'var(--blue)', cursor: 'pointer' }}
                      />
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات إضافية (قبل الجلسة)</label>
                      <textarea
                        value={form.recoveryPreSessionNotes}
                        onChange={(e) => setForm({ ...form, recoveryPreSessionNotes: e.target.value })}
                        rows={2}
                        placeholder="أدخل الملاحظات..."
                        style={{ width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)', fontFamily: 'var(--font-b)', resize: 'vertical' }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٥️⃣ خطة الجلسة</h3>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'block' }}>نوع الاستشفاء</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                        {['علاج يدوي', 'حجامه', 'Cold / Heat Therapy', 'Stretching & Mobility'].map((type) => (
                          <label key={type} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: 8, border: '1px solid rgba(11,31,58,0.18)' }}>
                            <input
                              type="checkbox"
                              checked={form.recoverySessionTypes.includes(type)}
                              onChange={(e) => {
                                if (e.target.checked) setForm(f => ({ ...f, recoverySessionTypes: [...f.recoverySessionTypes, type] }));
                                else setForm(f => ({ ...f, recoverySessionTypes: f.recoverySessionTypes.filter(t => t !== type) }));
                              }}
                              style={{ width: 16, height: 16, accentColor: 'var(--blue)' }}
                            />
                            <span style={{ fontSize: 13, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{type}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>مدة الجلسة (دقائق)</label>
                        <input
                          type="number"
                          value={form.recoverySessionDuration}
                          onChange={(e) => setForm({ ...form, recoverySessionDuration: e.target.value })}
                          placeholder="مثال: 45"
                          style={{ width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)', fontFamily: 'var(--font-b)', outline: 'none' }}
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات للعميل</label>
                      <textarea
                        value={form.recoveryClientNotes}
                        onChange={(e) => setForm({ ...form, recoveryClientNotes: e.target.value })}
                        rows={2}
                        placeholder="أدخل الملاحظات..."
                        style={{ width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)', fontFamily: 'var(--font-b)', resize: 'vertical' }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٦️⃣ تقييم بعد الجلسة</h3>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', justifyContent: 'space-between' }}>
                        <span>الألم بعد الجلسة</span>
                        <span style={{ color: 'var(--blue)', fontSize: 14 }}>{form.recoveryPostSessionPain}/10</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={form.recoveryPostSessionPain}
                        onChange={(e) => setForm({ ...form, recoveryPostSessionPain: parseInt(e.target.value) })}
                        style={{ width: '100%', accentColor: 'var(--blue)', cursor: 'pointer' }}
                      />
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات إضافية (بعد الجلسة)</label>
                      <textarea
                        value={form.recoveryPostSessionNotes}
                        onChange={(e) => setForm({ ...form, recoveryPostSessionNotes: e.target.value })}
                        rows={2}
                        placeholder="أدخل الملاحظات..."
                        style={{ width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)', fontFamily: 'var(--font-b)', resize: 'vertical' }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٧️⃣ المتابعة</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تاريخ الجلسة القادمة</label>
                        <input
                          type="date"
                          value={form.recoveryNextSessionDate}
                          onChange={(e) => setForm({ ...form, recoveryNextSessionDate: e.target.value })}
                          style={{ width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)', fontFamily: 'var(--font-b)', outline: 'none' }}
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات للمتابعة</label>
                      <textarea
                        value={form.recoveryFollowUpNotes}
                        onChange={(e) => setForm({ ...form, recoveryFollowUpNotes: e.target.value })}
                        rows={2}
                        placeholder="أدخل الملاحظات..."
                        style={{ width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)', fontFamily: 'var(--font-b)', resize: 'vertical' }}
                      />
                    </div>
                  </>
                ) : activeTab === 'club' ? (
                  <>
                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٢️⃣ بيانات الإصابة أو الحالة الصحية</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>إصابة حالية؟</label>
                        <select
                          value={form.clubInjuryCurrent}
                          onChange={(e) => setForm({ ...form, clubInjuryCurrent: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>
                      {form.clubInjuryCurrent === 'نعم' && (
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>مكان الإصابة</label>
                          <input
                            type="text"
                            value={form.clubInjuryLocation}
                            onChange={(e) => setForm({ ...form, clubInjuryLocation: e.target.value })}
                            placeholder="حدد مكان الإصابة..."
                            style={{
                              width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نوع الإصابة</label>
                        <select
                          value={form.clubInjuryType}
                          onChange={(e) => setForm({ ...form, clubInjuryType: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="عضلية">عضلية</option>
                          <option value="أربطة">أربطة</option>
                          <option value="أوتار">أوتار</option>
                          <option value="مفصل">مفصل</option>
                          <option value="أخرى">أخرى</option>
                        </select>
                      </div>
                      {form.clubInjuryType === 'أخرى' && (
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تحديد أخرى</label>
                          <input
                            type="text"
                            value={form.clubInjuryTypeOther}
                            onChange={(e) => setForm({ ...form, clubInjuryTypeOther: e.target.value })}
                            placeholder="حدد نوع الإصابة..."
                            style={{
                              width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>عملية جراحية سابقة؟</label>
                        <select
                          value={form.clubSurgery}
                          onChange={(e) => setForm({ ...form, clubSurgery: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تورم / التهاب؟</label>
                        <select
                          value={form.clubHasSwelling}
                          onChange={(e) => setForm({ ...form, clubHasSwelling: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>
                    </div>

                    {form.clubSurgery === 'نعم' && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>نوع العملية</label>
                          <input
                            type="text"
                            value={form.clubSurgeryType}
                            onChange={(e) => setForm({ ...form, clubSurgeryType: e.target.value })}
                            placeholder="حدد نوع العملية..."
                            style={{
                              width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تاريخ العملية</label>
                          <input
                            type="date"
                            value={form.clubSurgeryDate}
                            onChange={(e) => setForm({ ...form, clubSurgeryDate: e.target.value })}
                            style={{
                              width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                              fontFamily: 'var(--font-b)', outline: 'none'
                            }}
                          />
                        </div>
                      </div>
                    )}

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', justifyContent: 'space-between' }}>
                        <span>مستوى الألم الحالي</span>
                        <span style={{ color: 'var(--blue)', fontSize: 14 }}>{form.clubPainCurrent}/10</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={form.clubPainCurrent}
                        onChange={(e) => setForm({ ...form, clubPainCurrent: parseInt(e.target.value) })}
                        style={{ width: '100%', accentColor: 'var(--blue)', cursor: 'pointer' }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٣️⃣ أهداف البرنامج</h3>

                    <div style={{ marginBottom: 24 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                        {['تقليل الألم', 'استعادة المدى الحركي', 'تقليل التعب العضلي', 'تحسين الأداء قبل المباريات', 'الوقاية من الإصابات', 'زيادة القوة / السرعة / التحمل'].map((goal) => (
                          <label key={goal} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: 8, border: '1px solid rgba(11,31,58,0.18)' }}>
                            <input
                              type="checkbox"
                              checked={form.clubGoals.includes(goal)}
                              onChange={(e) => {
                                if (e.target.checked) setForm(f => ({ ...f, clubGoals: [...f.clubGoals, goal] }));
                                else setForm(f => ({ ...f, clubGoals: f.clubGoals.filter(g => g !== goal) }));
                              }}
                              style={{ width: 16, height: 16, accentColor: 'var(--blue)' }}
                            />
                            <span style={{ fontSize: 13, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{goal}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>أخرى (حدد)</label>
                      <input
                        type="text"
                        value={form.clubGoalOther}
                        onChange={(e) => setForm({ ...form, clubGoalOther: e.target.value })}
                        placeholder="أهداف أخرى..."
                        style={{
                          width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                          fontFamily: 'var(--font-b)', outline: 'none'
                        }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٤️⃣ تقييم سريع قبل الجلسة</h3>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', justifyContent: 'space-between' }}>
                        <span>الألم قبل الجلسة</span>
                        <span style={{ color: 'var(--blue)', fontSize: 14 }}>{form.clubPrePain}/10</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={form.clubPrePain}
                        onChange={(e) => setForm({ ...form, clubPrePain: parseInt(e.target.value) })}
                        style={{ width: '100%', accentColor: 'var(--blue)', cursor: 'pointer' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>المدى الحركي (ROM)</label>
                        <input
                          type="text"
                          value={form.clubPreROM}
                          onChange={(e) => setForm({ ...form, clubPreROM: e.target.value })}
                          placeholder="أدخل المدى الحركي..."
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>القوة العضلية (MMT 0–5)</label>
                        <input
                          type="text"
                          value={form.clubPreMMT}
                          onChange={(e) => setForm({ ...form, clubPreMMT: e.target.value })}
                          placeholder="مثال: 4/5"
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات إضافية</label>
                      <textarea
                        value={form.clubPreNotes}
                        onChange={(e) => setForm({ ...form, clubPreNotes: e.target.value })}
                        rows={2}
                        placeholder="أدخل الملاحظات..."
                        style={{ width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)', fontFamily: 'var(--font-b)', resize: 'vertical' }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٥️⃣ خطة الجلسة</h3>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'block' }}>نوع الاستشفاء</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                        {['علاج يدوي', 'تمارين استشفاء', 'حجامه', 'Cold / Heat Therapy', 'air pressure', 'Stretching & Mobility'].map((type) => (
                          <label key={type} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: 8, border: '1px solid rgba(11,31,58,0.18)' }}>
                            <input
                              type="checkbox"
                              checked={form.clubSessionTypes.includes(type)}
                              onChange={(e) => {
                                if (e.target.checked) setForm(f => ({ ...f, clubSessionTypes: [...f.clubSessionTypes, type] }));
                                else setForm(f => ({ ...f, clubSessionTypes: f.clubSessionTypes.filter(t => t !== type) }));
                              }}
                              style={{ width: 16, height: 16, accentColor: 'var(--blue)' }}
                            />
                            <span style={{ fontSize: 13, color: 'var(--text)', fontFamily: 'var(--font-b)' }}>{type}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>مدة الجلسة (دقيقة)</label>
                        <input
                          type="number"
                          value={form.clubSessionDuration}
                          onChange={(e) => setForm({ ...form, clubSessionDuration: e.target.value })}
                          placeholder="مثال: 45"
                          style={{ width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)', fontFamily: 'var(--font-b)', outline: 'none' }}
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات للأخصائي</label>
                      <textarea
                        value={form.clubSessionNotes}
                        onChange={(e) => setForm({ ...form, clubSessionNotes: e.target.value })}
                        rows={2}
                        placeholder="أدخل الملاحظات..."
                        style={{ width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)', fontFamily: 'var(--font-b)', resize: 'vertical' }}
                      />
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-d)', fontSize: 16, marginBottom: 20, marginTop: 40, color: 'var(--blue)' }}>٦️⃣ تقييم بعد الجلسة</h3>

                    <div style={{ marginBottom: 24 }}>
                      <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', justifyContent: 'space-between' }}>
                        <span>الألم بعد الجلسة</span>
                        <span style={{ color: 'var(--blue)', fontSize: 14 }}>{form.clubPostPain}/10</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={form.clubPostPain}
                        onChange={(e) => setForm({ ...form, clubPostPain: parseInt(e.target.value) })}
                        style={{ width: '100%', accentColor: 'var(--blue)', cursor: 'pointer' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تحسن المدى الحركي؟</label>
                        <select
                          value={form.clubPostROMImproved}
                          onChange={(e) => setForm({ ...form, clubPostROMImproved: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>تحسن القوة؟</label>
                        <select
                          value={form.clubPostStrengthImproved}
                          onChange={(e) => setForm({ ...form, clubPostStrengthImproved: e.target.value as any })}
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', outline: 'none'
                          }}
                        >
                          <option value="">اختر...</option>
                          <option value="نعم">نعم</option>
                          <option value="لا">لا</option>
                        </select>
                      </div>
                    </div>
                  </>
                ) : null}

                <div style={{
                  background: 'rgba(52,211,153,0.05)',
                  padding: 24,
                  borderRadius: 12,
                  border: '1px solid rgba(52,211,153,0.1)',
                  marginBottom: 24,
                  marginTop: 12
                }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: form.logInitialSession ? 20 : 0 }}>
                    <input
                      type="checkbox"
                      checked={form.logInitialSession}
                      onChange={(e) => setForm({ ...form, logInitialSession: e.target.checked })}
                      style={{ width: 18, height: 18, accentColor: 'var(--success)' }}
                    />
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--success)' }}>
                      {selectedPatientId ? 'تسجيل جلسة جديدة لهذا المصاب؟' : 'تسجيل حضوره في أول جلسة الآن؟'}
                    </span>
                  </label>

                  {form.logInitialSession && (
                    <div className="fu" style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 16 }}>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>سعر الجلسة</label>
                        <input
                          type="number"
                          value={form.sessionPrice}
                          onChange={(e) => setForm({ ...form, sessionPrice: e.target.value })}
                          placeholder="0.00"
                          style={{
                            width: '100%', height: 48, padding: '0 12px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--success)',
                            fontFamily: 'var(--font-d)', fontWeight: 900, outline: 'none'
                          }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات الجلسة</label>
                        <input
                          type="text"
                          value={form.sessionNotes}
                          onChange={(e) => setForm({ ...form, sessionNotes: e.target.value })}
                          placeholder="مثال: تم تقييم الحالة والبدء في التمرين..."
                          style={{
                            width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                            fontFamily: 'var(--font-b)', fontSize: 13, outline: 'none'
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Conditional Referral Fields for Performance */}
            {activeTab === 'performance' && (
              <div style={{
                background: 'rgba(216,210,200,0.05)',
                padding: 24,
                borderRadius: 12,
                border: '1px solid rgba(216,210,200,0.1)',
                marginBottom: 24
              }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 12, display: 'block' }}>جهة التحويل</label>
                <div style={{ display: 'flex', gap: 24, marginBottom: form.referralSource === 'doctor' ? 20 : 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="refSource"
                      checked={form.referralSource === 'self'}
                      onChange={() => setForm({ ...form, referralSource: 'self' })}
                    />
                    <span style={{ fontSize: 14 }}>من تلقاء نفسه</span>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="refSource"
                      checked={form.referralSource === 'doctor'}
                      onChange={() => setForm({ ...form, referralSource: 'doctor' })}
                    />
                    <span style={{ fontSize: 14 }}>عن طريق طبيب</span>
                  </label>
                </div>

                {form.referralSource === 'doctor' && (
                  <div className="fu">
                    <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>اسم الطبيب</label>
                    <input
                      type="text"
                      value={form.referringDoctor}
                      onChange={(e) => setForm({ ...form, referringDoctor: e.target.value })}
                      placeholder="اسم الطبيب المحول"
                      style={{
                        width: '100%', height: 48, padding: '0 16px', background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                        fontFamily: 'var(--font-b)', outline: 'none'
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, display: 'block' }}>ملاحظات</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={3}
                placeholder="ملاحظات إضافية..."
                style={{
                  width: '100%', padding: 16, background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(11,31,58,0.18)', borderRadius: 10, color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontSize: 14, outline: 'none', resize: 'vertical'
                }}
              />
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="submit"
                style={{
                  flex: 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  background: '#1B3158', border: 'none',
                  borderRadius: 10, padding: '16px 28px', color: 'var(--text)',
                  fontFamily: 'var(--font-b)', fontWeight: 700, fontSize: 16, cursor: 'pointer'
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {activeTab === 'recovery' ? 'حفظ طلب الاستشفاف' : 'إضافة المصاب للنظام'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/patients')}
                style={{
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(11,31,58,0.18)',
                  borderRadius: 10, padding: '16px 28px', color: 'var(--text-muted)',
                  fontFamily: 'var(--font-b)', fontWeight: 700, fontSize: 14, cursor: 'pointer'
                }}
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => navigate('/archive')}
                title="عرض جميع المصابين القدماء والمرحلين"
                style={{
                  background: 'rgba(216,210,200,0.1)', border: '1px solid rgba(216,210,200,0.3)',
                  borderRadius: 10, padding: '16px 28px', color: 'var(--teal)',
                  fontFamily: 'var(--font-b)', fontWeight: 700, fontSize: 14, cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(216,210,200,0.15)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(216,210,200,0.1)')}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: 6, display: 'inline' }}>
                  <path d="M9 11H3v2h6v-2zm0-4H3v2h6V7zm6 0v2h6V7h-6zm0 4v2h6v-2h-6zM9 3H3v2h6V3zm6 0v2h6V3h-6z" />
                </svg>
                المصابين القدماء
              </button>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default AddPatient;
