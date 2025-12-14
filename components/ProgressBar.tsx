import React from 'react';

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ currentStep, totalSteps }) => {
  // Calculate percentage, max 100%
  const percentage = Math.min(100, Math.max(0, ((currentStep + 1) / totalSteps) * 100));

  return (
    <div className="w-full bg-gray-200 rounded-full h-2.5 mb-6 no-print">
      <div
        className="bg-emerald-500 h-2.5 rounded-full transition-all duration-500 ease-out"
        style={{ width: `${percentage}%` }}
      ></div>
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>Início</span>
        <span>Passo {currentStep + 1} de {totalSteps}</span>
      </div>
    </div>
  );
};
