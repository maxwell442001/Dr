"use client";

import React from 'react';
import { FMSTest } from '@/lib/db';

// تأكد من تعريف الوظيفة داخل المكون أو تمرير البيانات لها
export const calculateFmsTotal = (fmsData: FMSTest | null): number => {
  if (!fmsData || !fmsData.scores) return 0;
  return Object.values(fmsData.scores).reduce((acc: number, curr: any) => {
    const val = typeof curr === 'number' ? curr : Number(curr) || 0;
    return acc + val;
  }, 0);
};

// مثال للاستخدام داخل المكون:
// const total = calculateFmsTotal(currentFmsData);