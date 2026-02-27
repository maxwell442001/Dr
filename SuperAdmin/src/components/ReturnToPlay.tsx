"use client";

import React from 'react';
import { FMSTest } from '@/lib/db';

export const calculateFmsTotal = (fmsData: FMSTest | null): number => {
  if (!fmsData) return 0;
  
  // Use scores if available, otherwise use individual properties
  if (fmsData.scores) {
    return Object.values(fmsData.scores).reduce((acc: number, curr: any) => {
      const val = typeof curr === 'number' ? curr : Number(curr) || 0;
      return acc + val;
    }, 0);
  }

  // Fallback to individual properties
  return (
    (fmsData.squat || 0) +
    (fmsData.hurdleStep || 0) +
    (fmsData.lunge || 0) +
    (fmsData.shoulderMobility || 0) +
    (fmsData.activeStraightLegRaise || 0) +
    (fmsData.trunkStability || 0) +
    (fmsData.rotaryStability || 0)
  );
};

const ReturnToPlay = () => {
  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">جاهزية العودة للملاعب</h2>
      <p className="text-slate-500">سيتم عرض نتائج اختبارات FMS والتقييم الوظيفي هنا.</p>
    </div>
  );
};

export default ReturnToPlay;
