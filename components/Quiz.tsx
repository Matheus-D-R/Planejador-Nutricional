import React, { useState } from 'react';
import { 
  UserProfile, Gender, Goal, ActivityLevel, StrengthTraining, Restriction, Feeling 
} from '../types';
import { ProgressBar } from './ProgressBar';
import { ChevronRight, ChevronLeft, Check, Dumbbell, Apple, Scale, Activity } from 'lucide-react';

interface QuizProps {
  onComplete: (data: UserProfile) => void;
}

const TOTAL_STEPS = 10;

interface SelectionButtonProps {
  selected: boolean;
  onClick: () => void;
  label: string;
}

const SelectionButton: React.FC<SelectionButtonProps> = ({ selected, onClick, label }) => (
  <button
    onClick={onClick}
    className={`w-full p-4 rounded-xl border-2 text-left transition-all mb-3 flex justify-between items-center ${
      selected 
        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 shadow-md' 
        : 'border-gray-200 hover:border-emerald-200 hover:bg-gray-50 text-gray-700'
    }`}
  >
    <span className="font-semibold text-lg">{label}</span>
    {selected && <Check size={20} className="text-emerald-500" />}
  </button>
);

interface InputFieldProps {
  value: string | number;
  onChange: (val: string) => void;
  placeholder: string;
  unit: string;
}

const InputField: React.FC<InputFieldProps> = ({ 
  value, 
  onChange, 
  placeholder, 
  unit 
}) => (
  <div className="relative">
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full text-4xl font-bold text-center border-b-2 border-gray-200 focus:border-emerald-500 outline-none py-4 bg-transparent text-emerald-900 placeholder-gray-300"
      placeholder={placeholder}
      autoFocus
    />
    <span className="absolute right-0 bottom-4 text-gray-400 font-medium">{unit}</span>
  </div>
);

export const Quiz: React.FC<QuizProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<UserProfile>({
    gender: null,
    age: '',
    height: '',
    weight: '',
    goal: null,
    activityLevel: null,
    strengthTraining: null,
    restriction: null,
    mealsPerDay: null,
    feeling: null,
  });

  const updateField = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const nextStep = () => {
    if (step < TOTAL_STEPS - 1) {
      setStep(step + 1);
    } else {
      onComplete(data);
    }
  };

  const prevStep = () => {
    if (step > 0) setStep(step - 1);
  };

  const isStepValid = () => {
    switch (step) {
      case 0: return data.gender !== null;
      case 1: return data.age !== '' && Number(data.age) > 10 && Number(data.age) < 120;
      case 2: return data.height !== '' && Number(data.height) > 50 && Number(data.height) < 250;
      case 3: return data.weight !== '' && Number(data.weight) > 20 && Number(data.weight) < 300;
      case 4: return data.goal !== null;
      case 5: return data.activityLevel !== null;
      case 6: return data.strengthTraining !== null;
      case 7: return data.restriction !== null;
      case 8: return data.mealsPerDay !== null;
      case 9: return data.feeling !== null;
      default: return false;
    }
  };

  const renderCard = (
    title: string,
    description: string,
    children: React.ReactNode,
    icon?: React.ReactNode
  ) => (
    <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 w-full max-w-2xl mx-auto transition-all animate-fade-in">
      <div className="flex items-center gap-3 mb-2">
        {icon && <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">{icon}</div>}
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
      </div>
      <p className="text-gray-500 mb-8">{description}</p>
      
      <div className="mb-8">
        {children}
      </div>

      <div className="flex justify-between items-center mt-8 pt-4 border-t border-gray-100">
        <button 
          onClick={prevStep}
          disabled={step === 0}
          className={`flex items-center text-gray-500 hover:text-gray-800 font-medium px-4 py-2 rounded-lg transition-colors ${step === 0 ? 'opacity-0 cursor-default' : ''}`}
        >
          <ChevronLeft size={20} className="mr-1" />
          Voltar
        </button>
        <button
          onClick={nextStep}
          disabled={!isStepValid()}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center"
        >
          {step === TOTAL_STEPS - 1 ? 'Gerar Meu Plano' : 'Próximo'}
          {step < TOTAL_STEPS - 1 && <ChevronRight size={20} className="ml-2" />}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl mb-4">
        <ProgressBar currentStep={step} totalSteps={TOTAL_STEPS} />
      </div>

      {step === 0 && renderCard(
        "Qual é o seu sexo?",
        "Para calcularmos seu metabolismo basal corretamente.",
        <div className="grid grid-cols-2 gap-4">
          <SelectionButton 
            selected={data.gender === Gender.MALE} 
            onClick={() => updateField('gender', Gender.MALE)} 
            label={Gender.MALE} 
          />
          <SelectionButton 
            selected={data.gender === Gender.FEMALE} 
            onClick={() => updateField('gender', Gender.FEMALE)} 
            label={Gender.FEMALE} 
          />
        </div>,
        <Activity />
      )}

      {step === 1 && renderCard(
        "Qual é a sua idade?",
        "Sua idade influencia na velocidade do seu metabolismo.",
        <InputField 
          value={data.age} 
          onChange={(v) => updateField('age', Number(v))} 
          placeholder="00" 
          unit="anos" 
        />
      )}

      {step === 2 && renderCard(
        "Qual é a sua altura?",
        "Utilizamos sua altura para determinar sua massa corporal.",
        <InputField 
          value={data.height} 
          onChange={(v) => updateField('height', Number(v))} 
          placeholder="000" 
          unit="cm" 
        />
      )}

      {step === 3 && renderCard(
        "Qual é o seu peso atual?",
        "Não se preocupe, este dado é utilizado apenas para os cálculos.",
        <InputField 
          value={data.weight} 
          onChange={(v) => updateField('weight', Number(v))} 
          placeholder="00.0" 
          unit="kg" 
        />,
        <Scale />
      )}

      {step === 4 && renderCard(
        "Qual é o seu objetivo principal?",
        "Vamos focar toda a estratégia nutricional nesta escolha.",
        <div className="flex flex-col">
           {Object.values(Goal).map((g) => (
             <SelectionButton 
               key={g}
               selected={data.goal === g}
               onClick={() => updateField('goal', g)}
               label={g}
             />
           ))}
        </div>,
        <Activity />
      )}

      {step === 5 && renderCard(
        "Nível de atividade física",
        "Considere sua rotina diária e atividades aeróbicas.",
        <div className="flex flex-col">
           {Object.values(ActivityLevel).map((a) => (
             <SelectionButton 
               key={a}
               selected={data.activityLevel === a}
               onClick={() => updateField('activityLevel', a)}
               label={a}
             />
           ))}
        </div>,
        <Activity />
      )}

      {step === 6 && renderCard(
        "Pratica musculação?",
        "Exercícios de força alteram significativamente a necessidade de proteínas.",
        <div className="flex flex-col">
           {Object.values(StrengthTraining).map((s) => (
             <SelectionButton 
               key={s}
               selected={data.strengthTraining === s}
               onClick={() => updateField('strengthTraining', s)}
               label={s}
             />
           ))}
        </div>,
        <Dumbbell />
      )}

      {step === 7 && renderCard(
        "Restrições alimentares",
        "Seu cardápio será 100% seguro baseado nesta escolha.",
        <div className="flex flex-col">
           {Object.values(Restriction).map((r) => (
             <SelectionButton 
               key={r}
               selected={data.restriction === r}
               onClick={() => updateField('restriction', r)}
               label={r}
             />
           ))}
        </div>,
        <Apple />
      )}

      {step === 8 && renderCard(
        "Refeições por dia",
        "Quantas vezes você prefere comer?",
        <div className="grid grid-cols-2 gap-4">
          {[3, 4, 5, 6].map((num) => (
            <SelectionButton 
               key={num}
               selected={data.mealsPerDay === num}
               onClick={() => updateField('mealsPerDay', num)}
               label={`${num} refeições`}
             />
          ))}
        </div>
      )}

      {step === 9 && renderCard(
        "Como você se sente hoje?",
        "Para personalizarmos a mensagem do seu plano.",
        <div className="flex flex-col">
           {Object.values(Feeling).map((f) => (
             <SelectionButton 
               key={f}
               selected={data.feeling === f}
               onClick={() => updateField('feeling', f)}
               label={f}
             />
           ))}
        </div>
      )}
    </div>
  );
};