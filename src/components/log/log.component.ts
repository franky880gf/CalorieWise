import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TrackerService, FoodItem } from '../../services/tracker.service';

@Component({
  selector: 'app-log',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="bg-slate-50 min-h-screen pb-24">
      
      <!-- Date Header -->
      <div class="bg-blue-500 text-white pt-6 pb-6 px-4 rounded-b-[2rem] shadow-lg shadow-blue-200/50 mb-6">
        
        <!-- Navbar Mock -->
        <div class="flex justify-between items-center mb-6">
           <button class="p-2 bg-white/10 rounded-xl backdrop-blur-sm"><svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg></button>
           <div class="flex items-center gap-2 font-bold text-lg">
             <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke-width="2"/><line x1="16" y1="2" x2="16" y2="6" stroke-width="2"/><line x1="8" y1="2" x2="8" y2="6" stroke-width="2"/><line x1="3" y1="10" x2="21" y2="10" stroke-width="2"/></svg>
             Today
           </div>
           <button class="p-2 bg-white/10 rounded-xl backdrop-blur-sm"><svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg></button>
        </div>

        <!-- Equation Summary -->
        <div class="bg-white rounded-2xl p-4 text-slate-800 shadow-sm flex flex-col items-center">
          <div class="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wide">Calories Progress</div>
          <div class="flex items-center justify-between w-full px-4 text-center">
             <div>
                <div class="text-xl font-bold">{{ tracker.userGoals().calories }}</div>
                <div class="text-[10px] text-slate-400 font-medium uppercase">Goal</div>
             </div>
             <div class="text-slate-300 font-light text-2xl">-</div>
             <div>
                <div class="text-xl font-bold">{{ tracker.totalCalories() }}</div>
                <div class="text-[10px] text-slate-400 font-medium uppercase">Logged</div>
             </div>
             <div class="text-slate-300 font-light text-2xl">=</div>
             <div>
                <div class="text-xl font-bold text-blue-500">{{ tracker.remainingCalories() }}</div>
                <div class="text-[10px] text-blue-400 font-medium uppercase">Remaining</div>
             </div>
          </div>
        </div>
      </div>

      <!-- Meal Sections -->
      <div class="px-4 space-y-4">
        
        <ng-container *ngTemplateOutlet="mealSection; context: { title: 'Breakfast', foods: tracker.breakfastFoods(), type: 'breakfast' }"></ng-container>
        <ng-container *ngTemplateOutlet="mealSection; context: { title: 'Lunch', foods: tracker.lunchFoods(), type: 'lunch' }"></ng-container>
        <ng-container *ngTemplateOutlet="mealSection; context: { title: 'Dinner', foods: tracker.dinnerFoods(), type: 'dinner' }"></ng-container>
        <ng-container *ngTemplateOutlet="mealSection; context: { title: 'Snack', foods: tracker.snackFoods(), type: 'snack' }"></ng-container>

      </div>
    </div>

    <!-- Meal Section Template -->
    <ng-template #mealSection let-title="title" let-foods="foods" let-type="type">
      <div class="bg-white rounded-3xl p-5 shadow-sm border border-slate-50">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-bold text-slate-800">{{ title }}</h3>
          <a [routerLink]="['/add']" [queryParams]="{type: type}" class="text-blue-500 text-sm font-semibold flex items-center gap-1 hover:text-blue-600 transition-colors">
            + Add Food
          </a>
        </div>

        @if (foods.length === 0) {
          <div class="py-4 text-center border-t border-slate-50">
             <p class="text-xs text-slate-400 italic">No food logged</p>
          </div>
        } @else {
          <div class="space-y-4">
            @for (food of foods; track food.id) {
              <div class="flex items-center gap-3">
                <!-- Image Placeholder -->
                <div class="w-12 h-12 rounded-xl bg-slate-100 flex-shrink-0 overflow-hidden relative group cursor-pointer">
                   <img [src]="'https://picsum.photos/seed/' + food.name + '/100/100'" class="w-full h-full object-cover opacity-80" alt="food">
                   <div (click)="tracker.removeFood(food.id)" class="absolute inset-0 bg-red-500/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                     <svg width="16" height="16" fill="none" stroke="white" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                   </div>
                </div>
                
                <div class="flex-1 min-w-0">
                  <div class="font-semibold text-slate-800 truncate">{{ food.name }}</div>
                  <div class="text-xs text-slate-400">{{ food.calories }} calories</div>
                </div>

                <!-- Percentage Circle (Visual Flair) -->
                <div class="w-10 h-10 rounded-full border-2 border-slate-100 flex items-center justify-center relative">
                   <span class="text-[10px] font-bold text-slate-400">{{ getCaloriePercentage(food.calories) }}%</span>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </ng-template>
  `
})
export class LogComponent {
  tracker = inject(TrackerService);

  getCaloriePercentage(cals: number): number {
    const goal = this.tracker.userGoals().calories;
    if (goal === 0) return 0;
    return Math.round((cals / goal) * 100);
  }
}