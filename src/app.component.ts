
import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { TrackerService } from './services/tracker.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="h-screen flex flex-col max-w-md mx-auto bg-slate-50 shadow-2xl overflow-hidden relative font-sans">
      
      <!-- Main Content Area -->
      <main class="flex-1 overflow-y-auto relative no-scrollbar">
        <router-outlet></router-outlet>
      </main>

      <!-- Bottom Navigation (Hidden on Onboarding) -->
      @if (tracker.isOnboardingComplete()) {
        <nav class="bg-white border-t border-slate-100 px-6 py-2 flex justify-between items-center z-20 pb-5 pt-3">
          
          <!-- Dashboard -->
          <a routerLink="/dashboard" routerLinkActive="text-blue-500" class="flex flex-col items-center text-slate-300 gap-1 transition-colors group">
            <div class="p-1 rounded-lg group-hover:bg-slate-50 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            </div>
            <span class="text-[10px] font-semibold">Dashboard</span>
          </a>
          
          <!-- Meals -->
          <a routerLink="/meals" routerLinkActive="text-blue-500" class="flex flex-col items-center text-slate-300 gap-1 transition-colors group">
            <div class="p-1 rounded-lg group-hover:bg-slate-50 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"/><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M12 2v2"/><path d="M12 22v-2"/><path d="m17 20.66-1-1.73"/><path d="M11 10.27 7 3.34"/></svg>
            </div>
            <span class="text-[10px] font-semibold">Meals</span>
          </a>

          <!-- Add Button (FAB-like in Nav) -->
          <a routerLink="/add" class="flex flex-col items-center justify-center -mt-8 group">
            <div class="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center shadow-lg shadow-blue-200 text-white transition-transform active:scale-95 group-hover:bg-blue-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            </div>
            <span class="text-[10px] font-semibold text-slate-400 mt-1">Log</span>
          </a>

          <!-- Coach (Chat) -->
          <a routerLink="/chat" routerLinkActive="text-blue-500" class="flex flex-col items-center text-slate-300 gap-1 transition-colors group">
            <div class="p-1 rounded-lg group-hover:bg-slate-50 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            </div>
            <span class="text-[10px] font-semibold">Coach</span>
          </a>

          <!-- More (Settings) -->
          <a routerLink="/settings" routerLinkActive="text-blue-500" class="flex flex-col items-center text-slate-300 gap-1 transition-colors group">
            <div class="p-1 rounded-lg group-hover:bg-slate-50 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>
            </div>
            <span class="text-[10px] font-semibold">More</span>
          </a>
        </nav>
      }
    </div>
  `
})
export class AppComponent implements OnInit {
  tracker = inject(TrackerService);
  router = inject(Router);

  ngOnInit() {
    if (!this.tracker.isOnboardingComplete()) {
      // Use replaceUrl to avoid back button loops
      this.router.navigate(['/onboarding'], { replaceUrl: true });
    }
  }
}
