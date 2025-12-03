
import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TrackerService } from '../../services/tracker.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-full bg-slate-50 p-5 space-y-6 pb-20 relative">
      
      <!-- Celebration Overlay -->
      @if (tracker.showLevelUp()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
           <!-- CSS Confetti Effect (Simplified) -->
           <div class="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
           <div class="bg-white rounded-[2rem] p-8 text-center shadow-2xl transform animate-in zoom-in duration-300">
             <div class="text-6xl mb-4">🎉</div>
             <h2 class="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 uppercase italic">Level Up!</h2>
             <p class="text-slate-600 font-bold mt-2">Welcome to Level {{ tracker.level() }}</p>
             <div class="mt-4 inline-block bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold">+5 Stars</div>
           </div>
        </div>
      }

      <!-- Header with Level -->
      <div class="flex justify-between items-center pt-2">
        <div class="flex items-center gap-2">
          <!-- Small Logo -->
          <div class="w-8 h-8 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-lg flex items-center justify-center text-white shadow-sm">
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5">
                <path d="M20.5 3.5c-4 0-9 2-12 8 1 5-4 10-6 10 0-9 4-18 18-18z" opacity="0.9"/>
                <path stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M8 15l3-3 2 2 4-4"/>
             </svg>
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-800 tracking-tight leading-none">CalorieWise</h1>
            
            <!-- Level Bar -->
            <div class="flex items-center gap-2 mt-1">
               <span class="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 rounded">LVL {{ tracker.level() }}</span>
               <div class="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                 <div class="h-full bg-gradient-to-r from-blue-400 to-indigo-500 transition-all duration-500" [style.width.%]="tracker.levelProgress()"></div>
               </div>
            </div>
          </div>
        </div>
        <a routerLink="/settings" class="text-emerald-500 text-sm font-semibold hover:text-emerald-600 transition-colors">Edit Goals</a>
      </div>

      <!-- Daily Quests Widget -->
      <div class="flex gap-3 overflow-x-auto no-scrollbar pb-1">
        @for (quest of tracker.quests(); track quest.id) {
           <div class="flex-shrink-0 w-36 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden" [class.opacity-60]="quest.completed">
              <div class="flex justify-between items-start mb-2">
                 <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">{{ quest.type.replace('_', ' ') }}</div>
                 @if (quest.completed) {
                   <div class="text-emerald-500"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg></div>
                 }
              </div>
              <div class="text-xs font-bold text-slate-800 leading-tight mb-2">{{ quest.label }}</div>
              <div class="w-full h-1 bg-slate-100 rounded-full overflow-hidden mb-1">
                 <div class="h-full bg-emerald-500 transition-all" [style.width.%]="(quest.current / quest.target) * 100"></div>
              </div>
              <div class="text-[10px] text-right font-medium text-emerald-600">+{{ quest.rewardXp }} XP</div>
           </div>
        }
      </div>

      <!-- Main Calories Card -->
      <div class="bg-white rounded-[2rem] p-6 shadow-sm relative overflow-hidden">
        <div class="text-slate-500 text-xs font-semibold mb-2">Calories</div>
        <div class="text-slate-400 text-xs mb-6">Remaining = Goal - Food</div>

        <div class="relative flex items-center justify-center mb-6">
           <!-- Calories Ring -->
           <svg class="w-48 h-48 transform -rotate-90">
             <circle cx="96" cy="96" r="88" stroke="#fef3c7" stroke-width="12" fill="none" />
             <circle cx="96" cy="96" r="88" stroke="#fb923c" stroke-width="12" fill="none" 
                     stroke-linecap="round"
                     [attr.stroke-dasharray]="circumference"
                     [attr.stroke-dashoffset]="dashOffset()"
                     class="transition-all duration-1000 ease-out" />
           </svg>
           
           <div class="absolute flex flex-col items-center">
             <span class="text-4xl font-bold text-slate-800">{{ tracker.remainingCalories() }}</span>
             <span class="text-sm font-medium text-slate-400">Remaining</span>
           </div>
        </div>
      </div>

      <!-- Macros Card -->
      <div class="bg-white rounded-[2rem] p-6 shadow-sm">
        <div class="text-slate-500 text-xs font-semibold mb-4">Macronutrients</div>
        <div class="flex justify-between items-center px-2">
          
          <div class="flex flex-col items-center gap-2">
            <div class="relative w-20 h-20 flex items-center justify-center">
              <svg class="w-full h-full transform -rotate-90">
                <circle cx="40" cy="40" r="36" stroke="#f3f4f6" stroke-width="6" fill="none"/>
                <circle cx="40" cy="40" r="36" stroke="#6366f1" stroke-width="6" fill="none" stroke-linecap="round"
                        [attr.stroke-dasharray]="smallCircumference"
                        [attr.stroke-dashoffset]="getDashOffset(tracker.totalFat(), tracker.userGoals().fat)"/>
              </svg>
              <div class="absolute flex flex-col items-center">
                 <span class="text-lg font-bold text-slate-800">{{ tracker.totalFat() }}</span>
                 <span class="text-[10px] text-slate-400">grams</span>
              </div>
            </div>
            <span class="text-xs font-semibold text-slate-400">Fat</span>
          </div>

          <div class="flex flex-col items-center gap-2">
            <div class="relative w-20 h-20 flex items-center justify-center">
              <svg class="w-full h-full transform -rotate-90">
                <circle cx="40" cy="40" r="36" stroke="#f3f4f6" stroke-width="6" fill="none"/>
                <circle cx="40" cy="40" r="36" stroke="#0ea5e9" stroke-width="6" fill="none" stroke-linecap="round"
                        [attr.stroke-dasharray]="smallCircumference"
                        [attr.stroke-dashoffset]="getDashOffset(tracker.totalCarbs(), tracker.userGoals().carbs)"/>
              </svg>
              <div class="absolute flex flex-col items-center">
                 <span class="text-lg font-bold text-slate-800">{{ tracker.totalCarbs() }}</span>
                 <span class="text-[10px] text-slate-400">grams</span>
              </div>
            </div>
            <span class="text-xs font-semibold text-slate-400">Carbs</span>
          </div>

          <div class="flex flex-col items-center gap-2">
            <div class="relative w-20 h-20 flex items-center justify-center">
              <svg class="w-full h-full transform -rotate-90">
                <circle cx="40" cy="40" r="36" stroke="#f3f4f6" stroke-width="6" fill="none"/>
                <circle cx="40" cy="40" r="36" stroke="#eab308" stroke-width="6" fill="none" stroke-linecap="round"
                        [attr.stroke-dasharray]="smallCircumference"
                        [attr.stroke-dashoffset]="getDashOffset(tracker.totalProtein(), tracker.userGoals().protein)"/>
              </svg>
              <div class="absolute flex flex-col items-center">
                 <span class="text-lg font-bold text-slate-800">{{ tracker.totalProtein() }}</span>
                 <span class="text-[10px] text-slate-400">grams</span>
              </div>
            </div>
            <span class="text-xs font-semibold text-slate-400">Protein</span>
          </div>

        </div>
      </div>

      <!-- Water Card -->
      <div class="bg-white rounded-[2rem] p-6 shadow-sm">
        <div class="flex justify-between items-end mb-4">
          <div>
            <div class="text-slate-500 text-xs font-semibold mb-1">Water</div>
            <div class="text-slate-400 text-xs">Goal: 8 cups</div>
          </div>
          <div class="text-xl font-bold text-slate-800">{{ tracker.waterIntake() }} <span class="text-sm font-normal text-slate-400">cups</span></div>
        </div>

        <div class="flex items-center justify-between gap-2">
          <div class="flex-1 flex justify-between px-2">
             @for (i of [1,2,3,4,5,6,7,8]; track i) {
                <div class="w-5 h-8 rounded-sm flex items-end overflow-hidden relative cursor-pointer group" (click)="toggleWater(i)">
                   <div class="absolute inset-0 border border-blue-200 rounded-sm z-10"></div>
                   @if (i <= tracker.waterIntake()) {
                     <div class="w-full h-full bg-blue-400 transition-all duration-300"></div>
                   }
                </div>
             }
          </div>
          
          <button (click)="tracker.addWater()" class="w-8 h-8 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center hover:bg-blue-100 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
        </div>
      </div>

    </div>
  `
})
export class DashboardComponent {
  tracker = inject(TrackerService);
  
  // Big Circle
  radius = 88;
  circumference = 2 * Math.PI * this.radius;
  
  // Small Circle
  smallRadius = 36;
  smallCircumference = 2 * Math.PI * this.smallRadius;

  dashOffset = computed(() => {
    const total = this.tracker.userGoals().calories;
    const current = this.tracker.totalCalories();
    if (total === 0) return this.circumference;
    
    const progress = Math.min(1, current / total);
    return this.circumference * (1 - progress);
  });

  getDashOffset(current: number, total: number) {
    if (total === 0) return this.smallCircumference;
    const progress = Math.min(1, current / total);
    return this.smallCircumference * (1 - progress);
  }

  toggleWater(index: number) {
    if (index > this.tracker.waterIntake()) {
      const diff = index - this.tracker.waterIntake();
      for(let k=0; k<diff; k++) this.tracker.addWater();
    } else if (index === this.tracker.waterIntake()) {
      this.tracker.removeWater();
    }
  }
}
