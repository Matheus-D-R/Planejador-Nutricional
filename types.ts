export enum Gender {
  MALE = 'Masculino',
  FEMALE = 'Feminino'
}

export enum Goal {
  MAINTAIN = 'Manter o peso',
  LOSE = 'Emagrecer',
  GAIN = 'Ganhar massa muscular'
}

export enum ActivityLevel {
  SEDENTARY = 'Sedentário',
  LIGHTLY_ACTIVE = 'Levemente ativo',
  MODERATELY_ACTIVE = 'Moderadamente ativo',
  VERY_ACTIVE = 'Muito ativo',
  EXTRA_ACTIVE = 'Atividade intensa diária'
}

export enum StrengthTraining {
  NONE = 'Não pratico',
  RARE = '1 a 2 vezes por semana',
  MODERATE = '3 a 4 vezes por semana',
  FREQUENT = '5 vezes ou mais por semana'
}

export enum Restriction {
  NONE = 'Nenhuma',
  LACTOSE = 'Intolerância à lactose',
  GLUTEN = 'Intolerância ao glúten',
  VEGETARIAN = 'Vegetariano',
  VEGAN = 'Vegano'
}

export enum Feeling {
  IMPROVE = 'Quero melhorar meus hábitos',
  OPTIMIZE = 'Já me alimento bem, quero otimizar',
  STRUGGLE = 'Tenho dificuldade em manter uma rotina alimentar'
}

export interface UserProfile {
  gender: Gender | null;
  age: number | '';
  height: number | ''; // cm
  weight: number | ''; // kg
  goal: Goal | null;
  activityLevel: ActivityLevel | null;
  strengthTraining: StrengthTraining | null;
  restriction: Restriction | null;
  mealsPerDay: number | null;
  feeling: Feeling | null;
}

export interface CalculatedMetrics {
  bmr: number;
  tdee: number;
  targetCalories: number;
  macros: {
    protein: number; // grams
    carbs: number; // grams
    fats: number; // grams
  };
}

export interface MealItem {
  name: string;
  portion: string;
  caloriesApprox: number;
}

export interface Meal {
  title: string; // e.g., "Café da Manhã"
  items: MealItem[];
  totalCalories: number;
  suggestion: string;
}

export interface DailyPlan {
  meals: Meal[];
  tips: string[];
}
