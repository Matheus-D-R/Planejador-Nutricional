import React, { useState } from 'react';
import { Quiz } from './components/Quiz';
import { Results } from './components/Results';
import { UserProfile, CalculatedMetrics, DailyPlan, Gender, Goal, ActivityLevel } from './types';
import { generateMealPlan } from './services/geminiService';
import { ArrowRight, Leaf, ShieldCheck, Zap } from 'lucide-react';

// Calculation Logic
const calculateMetrics = (profile: UserProfile): CalculatedMetrics => {
  const weight = Number(profile.weight);
  const height = Number(profile.height);
  const age = Number(profile.age);

  // Mifflin-St Jeor Equation
  let bmr = (10 * weight) + (6.25 * height) - (5 * age);
  bmr += profile.gender === Gender.MALE ? 5 : -161;

  // Activity Multiplier
  let activityMultiplier = 1.2;
  switch (profile.activityLevel) {
    case ActivityLevel.SEDENTARY: activityMultiplier = 1.2; break;
    case ActivityLevel.LIGHTLY_ACTIVE: activityMultiplier = 1.375; break;
    case ActivityLevel.MODERATELY_ACTIVE: activityMultiplier = 1.55; break;
    case ActivityLevel.VERY_ACTIVE: activityMultiplier = 1.725; break;
    case ActivityLevel.EXTRA_ACTIVE: activityMultiplier = 1.9; break;
  }

  const tdee = bmr * activityMultiplier;

  // Goal Adjustment
  let targetCalories = tdee;
  let proteinSplit = 0.3; // Default 30%
  let carbSplit = 0.4;    // Default 40%
  let fatSplit = 0.3;     // Default 30%

  if (profile.goal === Goal.LOSE) {
    targetCalories = tdee - 500; // Deficit
    proteinSplit = 0.4;
    carbSplit = 0.3;
    fatSplit = 0.3;
  } else if (profile.goal === Goal.GAIN) {
    targetCalories = tdee + 300; // Surplus
    proteinSplit = 0.3;
    carbSplit = 0.45;
    fatSplit = 0.25;
  }

  // Calculate grams (Protein/Carb = 4kcal/g, Fat = 9kcal/g)
  const protein = (targetCalories * proteinSplit) / 4;
  const carbs = (targetCalories * carbSplit) / 4;
  const fats = (targetCalories * fatSplit) / 9;

  return {
    bmr,
    tdee,
    targetCalories,
    macros: { protein, carbs, fats }
  };
};

function App() {
  const [view, setView] = useState<'landing' | 'quiz' | 'loading' | 'results'>('landing');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [metrics, setMetrics] = useState<CalculatedMetrics | null>(null);
  const [mealPlan, setMealPlan] = useState<DailyPlan | null>(null);

  const startQuiz = () => setView('quiz');

  const resetApp = () => {
    setView('landing');
    setUserProfile(null);
    setMetrics(null);
    setMealPlan(null);
  };

  const handleQuizCompletion = async (data: UserProfile) => {
    setUserProfile(data);
    setView('loading');

    const calculated = calculateMetrics(data);
    setMetrics(calculated);

    try {
      const plan = await generateMealPlan(data, calculated);
      setMealPlan(plan);
      setView('results');
    } catch (error) {
      console.error("Failed to generate plan", error);
      alert("Houve um erro ao gerar seu cardápio. Por favor, tente novamente.");
      setView('landing');
    }
  };

  if (view === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mb-6"></div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Calculando suas necessidades...</h2>
        <p className="text-slate-500">Estamos montando o cardápio perfeito para o seu objetivo.</p>
      </div>
    );
  }

  if (view === 'results' && metrics && mealPlan && userProfile) {
    return <Results metrics={metrics} plan={mealPlan} profile={userProfile} onRestart={resetApp} />;
  }

  if (view === 'quiz') {
    return <Quiz onComplete={handleQuizCompletion} />;
  }

  // Landing Page
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-white">
      <nav className="p-6 flex justify-between items-center max-w-6xl mx-auto">
        <div className="flex items-center gap-2 font-bold text-2xl text-emerald-800">
          <Leaf className="text-emerald-500" />
          Dieta&Saúde
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12 md:py-20 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-8 animate-fade-in-up">
          <div className="inline-block px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full font-semibold text-sm">
            Seu Planejador Nutricional
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 leading-tight">
            Descubra o plano alimentar <span className="text-emerald-500">ideal para você</span>
          </h1>
          <p className="text-xl text-slate-600 leading-relaxed">
            Responda nosso quiz rápido e receba um cardápio personalizado, calculado cientificamente para atingir seus objetivos, seja emagrecer, manter ou ganhar massa.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={startQuiz}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
            >
              Começar Quiz Gratuito
              <ArrowRight />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-gray-100">
            <div className="flex items-start gap-3">
              <Zap className="text-emerald-500 mt-1" />
              <div>
                <h3 className="font-bold text-slate-800">Rápido</h3>
                <p className="text-sm text-slate-500">Resultado em segundos</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="text-emerald-500 mt-1" />
              <div>
                <h3 className="font-bold text-slate-800">Confiável</h3>
                <p className="text-sm text-slate-500">Baseado em ciência</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Leaf className="text-emerald-500 mt-1" />
              <div>
                <h3 className="font-bold text-slate-800">Personalizado</h3>
                <p className="text-sm text-slate-500">Para sua rotina</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 relative">
           {/* Abstract shapes/image placeholder */}
           <div className="relative w-full aspect-square max-w-[500px] mx-auto">
              <div className="absolute inset-0 bg-emerald-200 rounded-full opacity-20 animate-pulse"></div>
              <div className="absolute inset-4 bg-emerald-300 rounded-full opacity-20"></div>
              <img 
                src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" 
                alt="Healthy Food Bowl" 
                className="absolute inset-8 w-[calc(100%-64px)] h-[calc(100%-64px)] object-cover rounded-full shadow-2xl border-4 border-white"
              />
              
              {/* Floating Cards */}
              <div className="absolute top-10 -right-4 bg-white p-4 rounded-xl shadow-lg animate-bounce duration-[3000ms]">
                <p className="font-bold text-emerald-800">Emagrecimento</p>
                <p className="text-xs text-gray-500">Deficit Calórico</p>
              </div>
              <div className="absolute bottom-20 -left-4 bg-white p-4 rounded-xl shadow-lg animate-bounce duration-[4000ms]">
                <p className="font-bold text-emerald-800">Hipertrofia</p>
                <p className="text-xs text-gray-500">Alto em Proteína</p>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}

export default App;