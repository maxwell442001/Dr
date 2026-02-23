"use client";

import React from 'react';
import { REHAB_PHASES, Patient, updatePatient } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, ChevronLeft, ChevronRight, Flag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { showSuccess } from '@/utils/toast';

interface PhaseTrackerProps {
  patient: Patient;
  onUpdate: () => void;
}

const PhaseTracker = ({ patient, onUpdate }: PhaseTrackerProps) => {
  const currentPhase = REHAB_PHASES.find(p => p.id === patient.currentPhase) || REHAB_PHASES[0];

  const handlePhaseChange = (newPhaseId: number) => {
    if (newPhaseId < 1 || newPhaseId > 5) return;
    updatePatient(patient.id, { currentPhase: newPhaseId });
    onUpdate();
    showSuccess(`تم الانتقال إلى: ${REHAB_PHASES.find(p => p.id === newPhaseId)?.name}`);
  };

  return (
    <div className="space-y-6">
      {/* Phase Progress Bar */}
      <div className="flex items-center justify-between mb-8 relative">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -translate-y-1/2 z-0" />
        {REHAB_PHASES.map((phase) => {
          const isActive = phase.id === patient.currentPhase;
          const isCompleted = phase.id < patient.currentPhase;
          
          return (
            <div key={phase.id} className="relative z-10 flex flex-col items-center">
              <button
                onClick={() => handlePhaseChange(phase.id)}
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 border-4",
                  isActive ? "bg-blue-600 border-blue-100 text-white scale-110 shadow-lg" : 
                  isCompleted ? "bg-emerald-500 border-emerald-100 text-white" : 
                  "bg-white border-slate-200 text-slate-400"
                )}
              >
                {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <span>{phase.id}</span>}
              </button>
              <span className={cn(
                "absolute -bottom-8 text-[10px] font-bold whitespace-nowrap",
                isActive ? "text-blue-600" : "text-slate-400"
              )}>
                {phase.name.split(' ')[0]}...
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
        <Card className="border-none shadow-sm bg-blue-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-blue-800">
              <Flag className="w-4 h-4" /> أهداف المرحلة الحالية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {currentPhase.goals.map((goal, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                  {goal}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-emerald-50/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="w-4 h-4" /> معايير الانتقال للمرحلة التالية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {currentPhase.criteria.map((criterion, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                  <Circle className="w-3 h-3 text-emerald-400" />
                  {criterion}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between items-center pt-4">
        <Button 
          variant="outline" 
          disabled={patient.currentPhase === 1}
          onClick={() => handlePhaseChange(patient.currentPhase - 1)}
          className="gap-2"
        >
          <ChevronRight className="w-4 h-4" /> المرحلة السابقة
        </Button>
        <div className="text-center">
          <p className="text-xs text-slate-500">المرحلة الحالية</p>
          <p className="font-bold text-blue-600">{currentPhase.name}</p>
        </div>
        <Button 
          disabled={patient.currentPhase === 5}
          onClick={() => handlePhaseChange(patient.currentPhase + 1)}
          className="bg-blue-600 gap-2"
        >
          المرحلة التالية <ChevronLeft className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default PhaseTracker;