
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TrackerService } from '../../services/tracker.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-4 pb-20">
      <div class="flex items-center gap-3 mb-6">
        <div class="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-md">
           <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6">
              <path d="M20.5 3.5c-4 0-9 2-12 8 1 5-4 10-6 10 0-9 4-18 18-18z" opacity="0.9"/>
              <path stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M8 15l3-3 2 2 4-4"/>
           </svg>
        </div>
        <h2 class="text-2xl font-bold text-slate-800">Profile & Goals</h2>
      </div>
      
      <!-- Profile Hub Card -->
      @if (tracker.userProfile(); as profile) {
        <div class="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6 relative overflow-hidden">
           
           <!-- Header -->
           <div class="flex items-center gap-4 relative z-10 mb-6">
              <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-3xl shadow-inner">
                {{ profile.sex === 'male' ? '👨' : '👩' }}
              </div>
              <div>
                <div class="font-bold text-slate-800 text-lg flex items-center gap-1">
                  {{ profile.name || 'User' }}
                  @if (profile.isVerified) {
                    <div class="text-blue-500" title="Verified Account">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                    </div>
                  }
                </div>
                <div class="text-xs text-slate-400">{{ profile.email || 'No email connected' }}</div>
              </div>
           </div>

           <!-- Level Stats -->
           <div class="grid grid-cols-3 gap-4 border-t border-slate-50 pt-4">
              <div class="text-center">
                <div class="text-2xl font-black text-slate-800">{{ tracker.level() }}</div>
                <div class="text-[10px] uppercase font-bold text-slate-400">Level</div>
              </div>
              <div class="text-center border-l border-slate-50">
                <div class="text-2xl font-black text-slate-800">{{ tracker.xp() }}</div>
                <div class="text-[10px] uppercase font-bold text-slate-400">Total XP</div>
              </div>
              <div class="text-center border-l border-slate-50">
                <div class="text-2xl font-black text-yellow-500">{{ tracker.stars() }}</div>
                <div class="text-[10px] uppercase font-bold text-slate-400">Stars</div>
              </div>
           </div>
           
           <!-- Decorative BG -->
           <div class="absolute -top-10 -right-10 w-40 h-40 bg-gradient-to-br from-slate-50 to-blue-50 rounded-full opacity-50 pointer-events-none"></div>
        </div>
      }
      
      <!-- Mini Game: Nutri-Spin -->
      <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 shadow-lg shadow-indigo-200 mb-6 text-white relative overflow-hidden">
         <div class="relative z-10">
           <div class="flex justify-between items-start mb-4">
             <div>
               <h3 class="font-bold text-lg">Nutri-Spin</h3>
               <p class="text-xs text-indigo-100">Spend 3 Stars to win Badges & XP!</p>
             </div>
             <div class="bg-white/20 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">
               ⭐ {{ tracker.stars() }}
             </div>
           </div>
           
           <button (click)="tracker.spinWheel()" [disabled]="tracker.stars() < 3" class="w-full py-3 bg-white text-indigo-600 font-bold rounded-xl shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] transition-transform active:scale-95">
             Spin Wheel (3 ⭐)
           </button>
         </div>
         
         <!-- BG Decor -->
         <div class="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
      </div>

      <!-- Trophy Case -->
      <div class="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
        <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Badge Collection</h3>
        @if (tracker.badges().length === 0) {
          <div class="text-center py-6 text-slate-300 text-sm italic">
            No badges yet. Spin the wheel to win!
          </div>
        } @else {
          <div class="flex flex-wrap gap-2">
            @for (badge of tracker.badges(); track badge) {
              <div class="bg-yellow-50 text-yellow-800 px-3 py-1.5 rounded-lg text-xs font-bold border border-yellow-100 flex items-center gap-1 shadow-sm">
                🏆 {{ badge }}
              </div>
            }
          </div>
        }
      </div>

      <!-- Settings Form -->
      <div class="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
        <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Daily Targets</h3>
        
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Calorie Budget</label>
            <input type="number" [(ngModel)]="goals.calories" (change)="save()" class="w-full p-3 bg-slate-50 rounded-xl border-none focus:ring-2 focus:ring-emerald-500">
          </div>
          
          <div class="grid grid-cols-3 gap-3">
             <div>
                <label class="block text-xs font-medium text-blue-600 mb-1">Protein (g)</label>
                <input type="number" [(ngModel)]="goals.protein" (change)="save()" class="w-full p-2 bg-blue-50 text-blue-900 rounded-lg border-none focus:ring-2 focus:ring-blue-500 text-sm">
             </div>
             <div>
                <label class="block text-xs font-medium text-yellow-600 mb-1">Carbs (g)</label>
                <input type="number" [(ngModel)]="goals.carbs" (change)="save()" class="w-full p-2 bg-yellow-50 text-yellow-900 rounded-lg border-none focus:ring-2 focus:ring-yellow-500 text-sm">
             </div>
             <div>
                <label class="block text-xs font-medium text-rose-600 mb-1">Fat (g)</label>
                <input type="number" [(ngModel)]="goals.fat" (change)="save()" class="w-full p-2 bg-rose-50 text-rose-900 rounded-lg border-none focus:ring-2 focus:ring-rose-500 text-sm">
             </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 mb-6">
        <h3 class="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Data Management</h3>
        <button (click)="tracker.exportDataToCSV()" class="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 text-white rounded-xl hover:bg-slate-900 transition-colors mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Export CSV
        </button>
        <p class="text-xs text-slate-400 mt-4 text-center">
          CalorieWise uses local storage. Clearing your browser cache will remove your data.
        </p>
      </div>

      <div class="text-center">
         <button (click)="resetApp()" class="text-xs text-red-400 hover:text-red-600 underline">Reset Onboarding (Debug)</button>
      </div>
    </div>
  `
})
export class SettingsComponent {
  tracker = inject(TrackerService);
  goals = { ...this.tracker.userGoals() };

  save() {
    this.tracker.updateGoals(this.goals);
  }

  resetApp() {
    if(confirm('Reset onboarding status? This will return you to the welcome screen.')) {
      this.tracker.resetOnboarding();
      window.location.reload();
    }
  }
}
