import React, { useState } from 'react';
import { CalculatedMetrics, DailyPlan, UserProfile } from '../types';
import { Download, CheckCircle, Flame, Battery, Utensils, AlertCircle, Home, Printer, LogOut, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

// Add global definition to prevent TypeScript build errors
declare global {
  interface Window {
    html2pdf: any;
  }
}

interface ResultsProps {
  metrics: CalculatedMetrics;
  plan: DailyPlan;
  profile: UserProfile;
  onRestart: () => void;
}

export const Results: React.FC<ResultsProps> = ({ metrics, plan, profile, onRestart }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handlePdfDownload = async () => {
    setIsGenerating(true);
    const element = document.getElementById('pdf-content');
    
    // Configure PDF options
    const opt = {
      margin:       [0, 0, 0, 0], // Minimal margins, let the card padding handle it
      filename:     `Plano-DietaSaude-${profile.goal?.replace(/\s+/g, '-')}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, logging: false },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    if (window.html2pdf) {
      try {
        await window.html2pdf().set(opt).from(element).save();
      } catch (e) {
        console.error("PDF generation failed", e);
        alert("Erro ao gerar PDF. Tente a opção de imprimir.");
      } finally {
        setIsGenerating(false);
      }
    } else {
      alert("Recurso de PDF não disponível. Usando impressão padrão.");
      window.print();
      setIsGenerating(false);
    }
  };

  const chartData = [
    { name: 'Proteínas', value: metrics.macros.protein, color: '#10B981' },
    { name: 'Carboidratos', value: metrics.macros.carbs, color: '#3B82F6' },
    { name: 'Gorduras', value: metrics.macros.fats, color: '#F59E0B' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 print-container">
      {/* Header - Screen Only */}
      <div className="max-w-4xl mx-auto mb-10 no-print">
        <div className="flex flex-col items-center justify-center text-center">
          <div className="inline-flex items-center justify-center p-3 bg-emerald-100 rounded-full text-emerald-600 mb-4 animate-bounce">
            <CheckCircle size={32} />
          </div>
          <h1 className="text-4xl font-bold text-slate-800 mb-2">Seu Plano Está Pronto!</h1>
          <p className="text-slate-600 text-lg">Baseado na ciência, personalizado para você.</p>
        </div>
      </div>

      {/* Main Content Card - This is what gets printed/PDF'd */}
      <div id="pdf-content" className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden print-container">
        
        {/* Brand Header inside Card */}
        <div className="bg-emerald-600 text-white p-8 text-center">
            <h1 className="text-3xl font-bold mb-1">Dieta&Saúde</h1>
            <p className="opacity-90 font-medium">Plano Personalizado: {profile.goal}</p>
        </div>

        {/* Metrics Section */}
        <div className="bg-slate-900 text-white p-8 md:p-12 print:bg-white print:text-black print:p-4 print:border-b-2">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Flame className="text-orange-500" />
                Resumo Metabólico
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-slate-800 rounded-xl print:bg-gray-100">
                  <span className="text-slate-400 print:text-gray-600">Gasto Basal (BMR)</span>
                  <span className="font-bold text-xl">{Math.round(metrics.bmr)} kcal</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-slate-800 rounded-xl print:bg-gray-100">
                  <span className="text-slate-400 print:text-gray-600">Gasto Total (TDEE)</span>
                  <span className="font-bold text-xl">{Math.round(metrics.tdee)} kcal</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-emerald-600 rounded-xl shadow-lg transform scale-105 print:shadow-none print:scale-100 print:bg-emerald-100 print:text-emerald-900">
                  <span className="font-medium">Meta Diária</span>
                  <span className="font-extrabold text-2xl">{Math.round(metrics.targetCalories)} kcal</span>
                </div>
              </div>
            </div>

            {/* Macro Chart */}
            <div className="flex flex-col items-center">
              <h3 className="text-lg font-semibold mb-4 text-slate-300 print:text-black">Distribuição de Macros</h3>
              {/* Note: Recharts might not render perfectly in html2canvas sometimes, but usually ok */}
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                      isAnimationActive={false} // Disable animation for PDF capture stability
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex gap-4 text-sm mt-2">
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <span className="print:text-black">Prot: {Math.round(metrics.macros.protein)}g</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="print:text-black">Carb: {Math.round(metrics.macros.carbs)}g</span>
                </div>
                <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <span className="print:text-black">Gord: {Math.round(metrics.macros.fats)}g</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Meal Plan Section */}
        <div className="p-8 md:p-12 bg-white print:p-4">
          <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <Utensils className="text-emerald-600" />
              Seu Cardápio Diário
            </h2>
            <div className="flex gap-2 no-print" data-html2canvas-ignore="true">
                <button 
                  type="button"
                  onClick={handlePrint}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-3 rounded-xl font-bold transition-all flex items-center gap-2 cursor-pointer"
                  title="Imprimir"
                >
                  <Printer size={20} />
                </button>
                <button 
                  type="button"
                  onClick={handlePdfDownload}
                  disabled={isGenerating}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-wait"
                >
                  {isGenerating ? <Loader2 size={20} className="animate-spin" /> : <Download size={20} />}
                  {isGenerating ? "Gerando PDF..." : "Baixar PDF"}
                </button>
            </div>
          </div>

          <div className="space-y-8">
            {plan.meals.map((meal, index) => (
              <div key={index} className="border-l-4 border-emerald-500 pl-6 py-2 relative page-break">
                <div className="absolute -left-2.5 top-0 w-5 h-5 bg-emerald-500 rounded-full border-4 border-white"></div>
                <div className="flex justify-between items-baseline mb-3">
                  <h3 className="text-xl font-bold text-gray-800">{meal.title}</h3>
                  <span className="text-sm font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                    ~{meal.totalCalories} kcal
                  </span>
                </div>
                <ul className="space-y-3 mb-4">
                  {meal.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between text-gray-700 border-b border-gray-100 pb-2 last:border-0">
                      <span>{item.name}</span>
                      <span className="font-medium text-gray-900">{item.portion}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-gray-500 italic bg-gray-50 p-3 rounded-lg">
                  💡 <span className="font-medium">Dica:</span> {meal.suggestion}
                </p>
              </div>
            ))}
          </div>

          {/* Tips Section */}
          <div className="mt-12 p-6 bg-emerald-50 rounded-2xl print:bg-white print:border print:border-emerald-200">
            <h3 className="text-xl font-bold text-emerald-800 mb-4 flex items-center gap-2">
              <Battery className="text-emerald-600" />
              Dicas para o Sucesso
            </h3>
            <ul className="space-y-2">
              {plan.tips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2 text-emerald-900">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-emerald-600 rounded-full flex-shrink-0"></span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
        
        {/* Footer Actions */}
        <div className="bg-slate-50 p-8 border-t border-gray-200 text-center flex flex-col items-center gap-6">
            
            <div data-html2canvas-ignore="true" className="no-print">
                <button
                    onClick={onRestart}
                    className="group flex items-center gap-2 text-slate-500 hover:text-red-500 transition-colors font-medium hover:bg-red-50 px-6 py-3 rounded-xl border border-transparent hover:border-red-100"
                >
                    <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                    Sair e Voltar ao Início
                </button>
            </div>

            <p className="text-sm text-gray-400 flex items-center justify-center gap-2">
              <AlertCircle size={16} />
              Aviso Legal: Este conteúdo é apenas informativo e gerado por inteligência artificial. Consulte um nutricionista.
            </p>
        </div>
      </div>
    </div>
  );
};