
import { Injectable, signal, computed, effect } from '@angular/core';
import { GoogleGenAI, Type, Chat } from "@google/genai";

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  mealType: MealType;
  timestamp: number;
}

export interface UserGoals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  weightGoal: 'lose' | 'maintain' | 'gain';
}

export interface UserProfile {
  name?: string;
  email?: string;
  authProvider?: 'google' | 'facebook' | 'email' | 'guest';
  isVerified?: boolean;
  sex: 'male' | 'female';
  dob: string;
  height: number; // cm
  weight: number; // kg
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active';
  targetWeight: number; // kg
  goalType?: 'lose' | 'maintain' | 'gain'; // Optional for TS compatibility in components
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface Quest {
  id: string;
  label: string;
  target: number;
  current: number;
  completed: boolean;
  rewardXp: number;
  type: 'log_food' | 'drink_water' | 'chat_coach';
}

@Injectable({
  providedIn: 'root'
})
export class TrackerService {
  // --- State ---
  readonly isOnboardingComplete = signal<boolean>(false);
  
  readonly foods = signal<FoodItem[]>([]);
  readonly waterIntake = signal<number>(0);
  
  readonly userGoals = signal<UserGoals>({
    calories: 2000,
    protein: 150,
    carbs: 200,
    fat: 65,
    weightGoal: 'maintain'
  });

  readonly userProfile = signal<UserProfile | null>(null);

  // Chat State
  private chatSession: Chat | null = null;
  readonly chatHistory = signal<ChatMessage[]>([]);

  // Gamification State
  readonly xp = signal<number>(0);
  readonly level = computed(() => Math.floor(this.xp() / 100) + 1);
  readonly stars = signal<number>(0); // Currency for mini-games
  readonly badges = signal<string[]>([]); // Earned badges
  readonly showLevelUp = signal<boolean>(false); // Trigger for celebration

  readonly quests = signal<Quest[]>([
    { id: 'q1', label: 'Log 3 Meals', target: 3, current: 0, completed: false, rewardXp: 50, type: 'log_food' },
    { id: 'q2', label: 'Drink 5 Cups Water', target: 5, current: 0, completed: false, rewardXp: 30, type: 'drink_water' }
  ]);

  // --- Computed ---
  readonly totalCalories = computed(() => this.foods().reduce((acc, f) => acc + f.calories, 0));
  readonly totalProtein = computed(() => this.foods().reduce((acc, f) => acc + f.protein, 0));
  readonly totalCarbs = computed(() => this.foods().reduce((acc, f) => acc + f.carbs, 0));
  readonly totalFat = computed(() => this.foods().reduce((acc, f) => acc + f.fat, 0));
  
  readonly remainingCalories = computed(() => Math.max(0, this.userGoals().calories - this.totalCalories()));

  // Meal specific computed signals
  readonly breakfastFoods = computed(() => this.foods().filter(f => f.mealType === 'breakfast'));
  readonly lunchFoods = computed(() => this.foods().filter(f => f.mealType === 'lunch'));
  readonly dinnerFoods = computed(() => this.foods().filter(f => f.mealType === 'dinner'));
  readonly snackFoods = computed(() => this.foods().filter(f => f.mealType === 'snack'));

  readonly xpToNextLevel = computed(() => (this.level() * 100) - this.xp());
  readonly levelProgress = computed(() => {
    const currentLevelBase = (this.level() - 1) * 100;
    const progress = this.xp() - currentLevelBase;
    return Math.min(100, Math.max(0, progress));
  });

  constructor() {
    this.loadFromStorage();
    
    // Auto-save effect
    effect(() => {
      localStorage.setItem('nutriflow_foods_v2', JSON.stringify(this.foods()));
      localStorage.setItem('nutriflow_water_v2', JSON.stringify(this.waterIntake()));
      localStorage.setItem('nutriflow_goals_v2', JSON.stringify(this.userGoals()));
      localStorage.setItem('nutriflow_onboarding_v2', JSON.stringify(this.isOnboardingComplete()));
      localStorage.setItem('nutriflow_profile_v2', JSON.stringify(this.userProfile()));
      localStorage.setItem('nutriflow_chat_v2', JSON.stringify(this.chatHistory()));
      
      // Gamification Save
      localStorage.setItem('nutriflow_xp', JSON.stringify(this.xp()));
      localStorage.setItem('nutriflow_stars', JSON.stringify(this.stars()));
      localStorage.setItem('nutriflow_badges', JSON.stringify(this.badges()));
      localStorage.setItem('nutriflow_quests', JSON.stringify(this.quests()));
    });
  }

  // --- Actions ---
  completeOnboarding() {
    this.isOnboardingComplete.set(true);
    this.addXp(50); // Bonus for finishing setup
  }

  resetOnboarding() {
    this.isOnboardingComplete.set(false);
    this.foods.set([]);
    this.waterIntake.set(0);
    this.chatHistory.set([]);
    this.chatSession = null;
    this.userProfile.set(null);
    this.xp.set(0);
    this.stars.set(0);
    this.badges.set([]);
  }

  addFood(item: Omit<FoodItem, 'id' | 'timestamp'>) {
    const newItem: FoodItem = {
      ...item,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    };
    this.foods.update(current => [newItem, ...current]);
    
    // Gamification
    this.addXp(10);
    this.updateQuest('log_food', 1);
  }

  removeFood(id: string) {
    this.foods.update(current => current.filter(f => f.id !== id));
  }

  addWater() {
    this.waterIntake.update(w => w + 1);
    
    // Gamification
    this.addXp(5);
    this.updateQuest('drink_water', 1);
  }

  removeWater() {
    this.waterIntake.update(w => Math.max(0, w - 1));
  }

  updateGoals(goals: UserGoals) {
    this.userGoals.set(goals);
  }

  updateProfile(profile: UserProfile) {
    this.userProfile.set(profile);
  }

  calculateRecommendedGoals(profile: UserProfile, goalType: 'lose' | 'maintain' | 'gain'): UserGoals {
    // Mifflin-St Jeor Equation
    const age = this.calculateAge(new Date(profile.dob));
    let bmr = (10 * profile.weight) + (6.25 * profile.height) - (5 * age);
    
    if (profile.sex === 'male') {
      bmr += 5;
    } else {
      bmr -= 161;
    }

    let activityMultiplier = 1.2;
    switch (profile.activityLevel) {
      case 'sedentary': activityMultiplier = 1.2; break;
      case 'light': activityMultiplier = 1.375; break;
      case 'moderate': activityMultiplier = 1.55; break;
      case 'active': activityMultiplier = 1.725; break;
    }

    let tdee = bmr * activityMultiplier;

    // Adjust for goal
    let dailyCalories = tdee;
    if (goalType === 'lose') dailyCalories -= 500;
    if (goalType === 'gain') dailyCalories += 500;

    dailyCalories = Math.round(dailyCalories);

    // Standard Macro Split (30% P / 35% C / 35% F) - simplified
    const protein = Math.round((dailyCalories * 0.30) / 4);
    const carbs = Math.round((dailyCalories * 0.35) / 4);
    const fat = Math.round((dailyCalories * 0.35) / 9);

    return {
      calories: dailyCalories,
      protein,
      carbs,
      fat,
      weightGoal: goalType
    };
  }

  private calculateAge(dob: Date): number {
    const diff = Date.now() - dob.getTime();
    const ageDate = new Date(diff); 
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  }

  exportDataToCSV() {
    const data = this.foods().map(f => ({
      Date: new Date(f.timestamp).toLocaleDateString(),
      Time: new Date(f.timestamp).toLocaleTimeString(),
      Meal: f.mealType,
      Name: f.name,
      Calories: f.calories,
      Protein: f.protein,
      Carbs: f.carbs,
      Fat: f.fat
    }));
    
    if (data.length === 0) return;
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => Object.values(row).map(v => `"${v}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'nutriflow_export.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  // --- Gamification Logic ---
  addXp(amount: number) {
    const oldLevel = this.level();
    this.xp.update(x => x + amount);
    const newLevel = this.level();
    
    if (newLevel > oldLevel) {
      this.showLevelUp.set(true);
      this.stars.update(s => s + 5); // 5 Stars reward for level up
      setTimeout(() => this.showLevelUp.set(false), 4000); // Hide celebration
    }
  }

  updateQuest(type: 'log_food' | 'drink_water' | 'chat_coach', amount: number) {
    this.quests.update(qs => qs.map(q => {
      if (q.type === type && !q.completed) {
        const newCurrent = Math.min(q.target, q.current + amount);
        const completed = newCurrent >= q.target;
        if (completed) {
          this.addXp(q.rewardXp);
          this.stars.update(s => s + 1); // Bonus star
        }
        return { ...q, current: newCurrent, completed };
      }
      return q;
    }));
  }

  spinWheel() {
    if (this.stars() < 3) return;
    this.stars.update(s => s - 3);
    
    // Rewards
    const rand = Math.random();
    if (rand < 0.5) {
      this.addXp(50);
      alert("You won 50 XP!");
    } else if (rand < 0.8) {
      this.addXp(100);
      alert("Big Win! 100 XP!");
    } else {
      const badges = ['Avocado Ace', 'Broccoli Baron', 'Hydration Hero', 'Carb Crusher'];
      const wonBadge = badges[Math.floor(Math.random() * badges.length)];
      if (!this.badges().includes(wonBadge)) {
        this.badges.update(b => [...b, wonBadge]);
        alert(`New Badge Unlocked: ${wonBadge} 🏆`);
      } else {
         this.addXp(25);
         alert("Badge Duplicate - 25 XP Consolation Prize");
      }
    }
  }

  // --- Auth & Verification Simulation (ROBUST FIX) ---
  async verifySocialAccount(provider: string, email: string): Promise<boolean> {
    const timestamp = new Date().toISOString();
    console.info(`[Audit ${timestamp}] Starting verification for ${provider} account: ${email}`);

    // Simulate network delay (800ms - 2000ms)
    const delay = Math.random() * 1200 + 800;
    await new Promise(resolve => setTimeout(resolve, delay));
    
    // Robust Error Check
    if (!email || !email.includes('@')) {
      console.error(`[Audit ${timestamp}] FAILED verification. Invalid email format: ${email}`);
      throw new Error("Invalid email address format. Verification terminated.");
    }

    // Simulate Token Exchange / Backend Verification
    console.info(`[Audit ${timestamp}] Token exchange successful. Account linked.`);
    return true;
  }

  async sendConfirmationEmail(email: string): Promise<boolean> {
    const timestamp = new Date().toISOString();
    console.info(`[Audit ${timestamp}] Initiating confirmation email trigger for: ${email}`);

    // Simulate network delay for email service
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate Random Email Service Failure (5% chance)
    if (Math.random() < 0.05) {
      console.error(`[Audit ${timestamp}] EMAIL DELIVERY FAILED. SMTP Error simulation.`);
      throw new Error("Failed to send confirmation email. Please retry from settings.");
    }

    console.info(`[Audit ${timestamp}] Confirmation email successfully sent to ${email}. Content: 'Welcome to CalorieWise! Your account is verified.'`);
    return true;
  }

  // --- Gemini AI for Vision ---
  async analyzeFood(promptText: string, imageBase64: string | null = null): Promise<any[]> {
    const apiKey = process.env['API_KEY'];
    if (!apiKey) throw new Error("API Key not found");

    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-2.5-flash';

    const schema = {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fat: { type: Type.NUMBER },
        },
        required: ["name", "calories", "protein", "carbs", "fat"]
      }
    };

    let contents: any;
    
    if (imageBase64) {
      const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
      contents = {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: cleanBase64 } },
          { text: "Identify the food items in this image. Estimate nutritional values carefully per serving. " + promptText }
        ]
      };
    } else {
      contents = {
        parts: [{ text: "Analyze this food description and estimate nutritional values: " + promptText }]
      };
    }

    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: schema
        }
      });
      
      const text = response.text;
      if (!text) return [];

      const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanText);

    } catch (error) {
      console.error("Gemini API Error", error);
      throw error;
    }
  }

  // --- Gemini AI for Chat ---
  async sendChatMessage(message: string): Promise<string> {
    const apiKey = process.env['API_KEY'];
    if (!apiKey) throw new Error("API Key not found");

    if (!this.chatSession) {
      this.initChatSession(apiKey);
    }

    this.chatHistory.update(h => [...h, { role: 'user', text: message }]);
    this.addXp(5);
    this.updateQuest('chat_coach', 1);

    try {
      if (!this.chatSession) throw new Error("Chat session failed to init");
      
      const response = await this.chatSession.sendMessage({ message });
      const text = response.text;
      
      this.chatHistory.update(h => [...h, { role: 'model', text: text }]);
      return text;
    } catch (error) {
      console.error("Chat Error", error);
      const errorMsg = "Sorry, I'm having trouble connecting right now. Please check your connection or API key.";
      this.chatHistory.update(h => [...h, { role: 'model', text: errorMsg }]);
      return errorMsg;
    }
  }

  clearChat() {
    this.chatHistory.set([]);
    this.chatSession = null;
  }

  private initChatSession(apiKey: string) {
    const ai = new GoogleGenAI({ apiKey });
      this.chatSession = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: `You are 'CalorieWise Coach', a helpful, encouraging, and knowledgeable nutrition assistant. 
          The user's goals are: ${JSON.stringify(this.userGoals())}.
          Their profile is: ${JSON.stringify(this.userProfile())}.
          Keep answers concise (under 100 words usually), friendly, and practical. 
          Use emojis sparingly but effectively.
          If asked about food, estimate calories.
          If asked about health, provide general wellness advice but disclaim medical expertise.`
        }
      });
  }

  private loadFromStorage() {
    try {
      const savedFoods = localStorage.getItem('nutriflow_foods_v2');
      const savedWater = localStorage.getItem('nutriflow_water_v2');
      const savedGoals = localStorage.getItem('nutriflow_goals_v2');
      const savedOnboarding = localStorage.getItem('nutriflow_onboarding_v2');
      const savedProfile = localStorage.getItem('nutriflow_profile_v2');
      const savedChat = localStorage.getItem('nutriflow_chat_v2');
      
      const savedXp = localStorage.getItem('nutriflow_xp');
      const savedStars = localStorage.getItem('nutriflow_stars');
      const savedBadges = localStorage.getItem('nutriflow_badges');
      const savedQuests = localStorage.getItem('nutriflow_quests');

      if (savedFoods) this.foods.set(JSON.parse(savedFoods));
      if (savedWater) this.waterIntake.set(JSON.parse(savedWater));
      if (savedGoals) this.userGoals.set(JSON.parse(savedGoals));
      if (savedOnboarding) this.isOnboardingComplete.set(JSON.parse(savedOnboarding));
      if (savedProfile) this.userProfile.set(JSON.parse(savedProfile));
      if (savedChat) this.chatHistory.set(JSON.parse(savedChat));
      
      if (savedXp) this.xp.set(JSON.parse(savedXp));
      if (savedStars) this.stars.set(JSON.parse(savedStars));
      if (savedBadges) this.badges.set(JSON.parse(savedBadges));
      if (savedQuests) this.quests.set(JSON.parse(savedQuests));
    } catch (e) {
      console.warn("Error loading local storage", e);
    }
  }
}
