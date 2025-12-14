import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserProfile, CalculatedMetrics, DailyPlan } from "../types";

// Schema definition for Structured Output
const mealItemSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Name of the food item" },
    portion: { type: Type.STRING, description: "Portion size (e.g., '2 ovos', '1 xícara')" },
    caloriesApprox: { type: Type.NUMBER, description: "Approximate calories for this item" },
  },
  required: ["name", "portion", "caloriesApprox"],
};

const mealSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Name of the meal (e.g. Café da Manhã)" },
    items: { type: Type.ARRAY, items: mealItemSchema },
    totalCalories: { type: Type.NUMBER, description: "Total calories for this meal" },
    suggestion: { type: Type.STRING, description: "A brief preparation tip or alternative" },
  },
  required: ["title", "items", "totalCalories", "suggestion"],
};

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    meals: { type: Type.ARRAY, items: mealSchema },
    tips: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 general nutritional tips based on user goal" },
  },
  required: ["meals", "tips"],
};

export const generateMealPlan = async (
  profile: UserProfile,
  metrics: CalculatedMetrics
): Promise<DailyPlan> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const prompt = `
      Crie um cardápio diário personalizado para um usuário com o seguinte perfil:
      - Objetivo: ${profile.goal}
      - Calorias Alvo: ${Math.round(metrics.targetCalories)} kcal
      - Distribuição Macro: ${Math.round(metrics.macros.protein)}g Proteína, ${Math.round(metrics.macros.carbs)}g Carboidratos, ${Math.round(metrics.macros.fats)}g Gordura.
      - Restrições: ${profile.restriction}
      - Refeições por dia: ${profile.mealsPerDay}
      
      Regras:
      1. Use alimentos simples, acessíveis e comuns no Brasil.
      2. Seja claro nas porções.
      3. Respeite estritamente a restrição alimentar se houver.
      4. O cardápio deve ser motivador e apetitoso.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text) as DailyPlan;
      return data;
    } else {
      throw new Error("No content generated");
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback in case of critical error to prevent UI crash, though specific handling is better
    throw error;
  }
};
