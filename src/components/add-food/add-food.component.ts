
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TrackerService, FoodItem, MealType } from '../../services/tracker.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-add-food',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="p-5 flex flex-col h-full bg-white">
      
      <!-- Header -->
      <div class="flex items-center gap-4 mb-6">
        <button (click)="router.navigate(['/dashboard'])" class="p-2 -ml-2 rounded-full hover:bg-slate-50 text-slate-400">
           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <h2 class="text-xl font-bold text-slate-800">Add Entry</h2>
      </div>

      <!-- Meal Type Selector -->
      <div class="mb-6">
        <label class="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Meal</label>
        <div class="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
           @for (type of mealTypes; track type) {
             <button 
               (click)="selectedMealType.set(type)"
               class="px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 capitalize whitespace-nowrap"
               [class.bg-blue-500]="selectedMealType() === type"
               [class.text-white]="selectedMealType() === type"
               [class.scale-105]="selectedMealType() === type"
               [class.shadow-md]="selectedMealType() === type"
               [class.bg-slate-100]="selectedMealType() !== type"
               [class.text-slate-500]="selectedMealType() !== type"
               [class.hover:scale-105]="selectedMealType() === type"
               [class.hover:bg-slate-200]="selectedMealType() !== type"
             >
               {{ type }}
             </button>
           }
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex p-1 bg-slate-50 rounded-xl mb-6 border border-slate-100">
        <button 
          (click)="activeTab.set('camera')" 
          [class.bg-white]="activeTab() === 'camera'"
          [class.shadow-sm]="activeTab() === 'camera'"
          [class.text-blue-600]="activeTab() === 'camera'"
          class="flex-1 py-2 text-sm font-medium rounded-lg transition-all text-slate-400 flex items-center justify-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          Camera Scan
        </button>
        <button 
          (click)="activeTab.set('manual')"
          [class.bg-white]="activeTab() === 'manual'"
          [class.shadow-sm]="activeTab() === 'manual'"
          [class.text-blue-600]="activeTab() === 'manual'"
          class="flex-1 py-2 text-sm font-medium rounded-lg transition-all text-slate-400">
          Manual Entry
        </button>
      </div>

      <!-- ERROR MESSAGE -->
      @if (errorMessage()) {
        <div class="p-3 mb-4 bg-red-50 text-red-500 rounded-xl text-sm font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
           <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
           {{ errorMessage() }}
        </div>
      }

      <!-- CAMERA SCAN TAB -->
      @if (activeTab() === 'camera') {
        <div class="flex-1 flex flex-col gap-4">
          
          <div class="space-y-2">
            <textarea 
              [(ngModel)]="promptText" 
              placeholder="Or describe meal here (e.g. 'Oatmeal with berries')" 
              class="w-full p-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-100 outline-none resize-none h-24 text-slate-700 placeholder-slate-400 text-sm"
            ></textarea>
          </div>

          <div class="space-y-2 flex-1">
            <label class="flex flex-col items-center justify-center w-full h-full min-h-[200px] border-2 border-dashed border-slate-200 rounded-3xl cursor-pointer bg-slate-50 hover:bg-white hover:border-blue-300 transition-all relative overflow-hidden group">
              @if (previewImage()) {
                <img [src]="previewImage()" class="absolute inset-0 w-full h-full object-cover" />
                <button (click)="clearImage($event)" class="absolute top-2 right-2 bg-black/50 p-1.5 rounded-full text-white backdrop-blur-sm z-10">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              } @else {
                <div class="flex flex-col items-center justify-center pt-5 pb-6 text-slate-400 group-hover:text-blue-500 transition-colors">
                  <div class="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4 text-blue-500">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                  </div>
                  <p class="text-sm font-bold">Tap to Scan Food</p>
                  <p class="text-xs text-slate-300 mt-1">Take a photo or upload</p>
                </div>
              }
              <!-- capture="environment" forces rear camera on mobile -->
              <input type="file" accept="image/*" capture="environment" class="hidden" (change)="handleImageUpload($event)" />
            </label>
          </div>

          <button 
            (click)="analyzeFood()" 
            [disabled]="loading() || (!promptText() && !previewImage())"
            class="w-full bg-blue-500 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 mt-auto mb-6 hover:bg-blue-600 transition-colors">
            @if (loading()) {
              <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Scanning...
            } @else {
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              Analyze
            }
          </button>
        </div>
      }

      <!-- MANUAL TAB -->
      @if (activeTab() === 'manual') {
        <div class="flex-1 flex flex-col gap-4">
           <div class="space-y-1">
             <label class="text-xs font-semibold text-slate-400 uppercase">Name</label>
             <input [(ngModel)]="manualForm.name" type="text" placeholder="e.g. Grilled Salmon" class="w-full p-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-100 outline-none">
           </div>
           
           <div class="grid grid-cols-2 gap-4">
             <div class="space-y-1">
               <label class="text-xs font-semibold text-slate-400 uppercase">Calories</label>
               <input [(ngModel)]="manualForm.calories" type="number" class="w-full p-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-blue-100 outline-none">
             </div>
             <div class="space-y-1">
               <label class="text-xs font-semibold text-blue-500 uppercase">Protein (g)</label>
               <input [(ngModel)]="manualForm.protein" type="number" class="w-full p-4 rounded-2xl bg-blue-50 text-blue-900 border-none focus:ring-2 focus:ring-blue-200 outline-none">
             </div>
             <div class="space-y-1">
               <label class="text-xs font-semibold text-cyan-500 uppercase">Carbs (g)</label>
               <input [(ngModel)]="manualForm.carbs" type="number" class="w-full p-4 rounded-2xl bg-cyan-50 text-cyan-900 border-none focus:ring-2 focus:ring-cyan-200 outline-none">
             </div>
             <div class="space-y-1">
               <label class="text-xs font-semibold text-purple-500 uppercase">Fat (g)</label>
               <input [(ngModel)]="manualForm.fat" type="number" class="w-full p-4 rounded-2xl bg-purple-50 text-purple-900 border-none focus:ring-2 focus:ring-purple-200 outline-none">
             </div>
           </div>

           <button 
             (click)="addManual()" 
             [disabled]="!manualForm.name"
             class="w-full bg-slate-800 text-white font-semibold py-4 rounded-2xl mt-auto mb-6 hover:bg-slate-900 transition-colors disabled:opacity-50 shadow-lg shadow-slate-200">
             Save Entry
           </button>
        </div>
      }
    </div>

    <!-- AI Result Modal -->
    @if (aiResults().length > 0) {
      <div class="absolute inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">
        <div class="bg-white w-full max-w-sm rounded-[2rem] p-6 shadow-2xl animate-in slide-in-from-bottom-10 fade-in duration-300">
          <h3 class="text-lg font-bold text-slate-800 mb-4">Scan Results</h3>
          
          <div class="max-h-60 overflow-y-auto space-y-3 mb-6 no-scrollbar">
            @for (item of aiResults(); track $index) {
              <div class="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <div class="font-bold text-slate-800">{{ item.name }}</div>
                  <div class="text-xs text-slate-500 mt-1 font-medium">{{ item.calories }} kcal</div>
                  <div class="text-[10px] text-slate-400 mt-0.5">P:{{ item.protein }} C:{{ item.carbs }} F:{{ item.fat }}</div>
                </div>
                <button (click)="removeAiResult($index)" class="w-8 h-8 flex items-center justify-center rounded-full bg-white border border-slate-100 text-slate-400 hover:text-red-500 hover:bg-red-50 hover:border-red-100 transition-all">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
            }
          </div>

          <div class="flex gap-3">
             <button (click)="cancelAi()" class="flex-1 py-4 rounded-2xl bg-slate-100 text-slate-600 font-bold hover:bg-slate-200 transition-colors">Discard</button>
             <button (click)="confirmAi()" class="flex-1 py-4 rounded-2xl bg-blue-500 text-white font-bold shadow-lg shadow-blue-200 hover:bg-blue-600 transition-colors">Add All</button>
          </div>
        </div>
      </div>
    }
  `
})
export class AddFoodComponent implements OnInit {
  tracker = inject(TrackerService);
  router = inject(Router);
  route = inject(ActivatedRoute);

  mealTypes: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];
  selectedMealType = signal<MealType>('breakfast');

  activeTab = signal<'camera' | 'manual'>('camera');
  promptText = signal('');
  previewImage = signal<string | null>(null);
  loading = signal(false);
  errorMessage = signal<string>('');
  aiResults = signal<any[]>([]);

  manualForm = {
    name: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0
  };

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['type'] && this.mealTypes.includes(params['type'])) {
        this.selectedMealType.set(params['type']);
      }
    });
  }

  handleImageUpload(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.errorMessage.set('');
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.previewImage.set(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  clearImage(e: Event) {
    e.stopPropagation();
    e.preventDefault();
    this.previewImage.set(null);
    this.errorMessage.set('');
  }

  async analyzeFood() {
    this.loading.set(true);
    this.errorMessage.set('');
    try {
      const results = await this.tracker.analyzeFood(this.promptText(), this.previewImage());
      if (results.length === 0) {
        this.errorMessage.set("No food identified. Please try a clearer photo.");
      } else {
        this.aiResults.set(results);
      }
    } catch (error) {
      console.error(error);
      this.errorMessage.set("Analysis failed. Please check your connection and try again.");
    } finally {
      this.loading.set(false);
    }
  }

  removeAiResult(index: number) {
    this.aiResults.update(res => res.filter((_, i) => i !== index));
  }

  confirmAi() {
    this.aiResults().forEach(item => {
      this.tracker.addFood({
        name: item.name,
        calories: Number(item.calories),
        protein: Number(item.protein),
        carbs: Number(item.carbs),
        fat: Number(item.fat),
        mealType: this.selectedMealType()
      });
    });
    this.reset();
    this.router.navigate(['/meals']);
  }

  cancelAi() {
    this.aiResults.set([]);
  }

  addManual() {
    this.tracker.addFood({
      name: this.manualForm.name,
      calories: this.manualForm.calories,
      protein: this.manualForm.protein,
      carbs: this.manualForm.carbs,
      fat: this.manualForm.fat,
      mealType: this.selectedMealType()
    });
    this.reset();
    this.router.navigate(['/meals']);
  }

  reset() {
    this.aiResults.set([]);
    this.promptText.set('');
    this.previewImage.set(null);
    this.errorMessage.set('');
    this.manualForm = { name: '', calories: 0, protein: 0, carbs: 0, fat: 0 };
  }
}
