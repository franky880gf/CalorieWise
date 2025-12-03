
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TrackerService, UserProfile, UserGoals } from '../../services/tracker.service';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      <!-- Progress Bar (except step 0) -->
      @if (step() > 0 && step() < 9) {
        <div class="w-full bg-slate-200 h-1">
          <div class="bg-emerald-500 h-1 transition-all duration-300" [style.width.%]="(step() / 8) * 100"></div>
        </div>
      }

      <!-- Steps Container -->
      <div class="flex-1 flex flex-col p-6 max-w-md mx-auto w-full justify-center">

        <!-- Step 0: Welcome / Login -->
        @if (step() === 0) {
          <div class="flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            <!-- Logo Container -->
            <div class="flex flex-col items-center gap-4 group cursor-default select-none mb-4">
              <div class="w-28 h-28 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-[2rem] shadow-2xl shadow-emerald-200 flex items-center justify-center text-white transform transition-all duration-500 ease-out group-hover:scale-105 group-hover:rotate-3 group-hover:shadow-emerald-300">
                 <!-- Leaf & Chart Logo -->
                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-16 h-16">
                    <path d="M20.5 3.5c-4 0-9 2-12 8 1 5-4 10-6 10 0-9 4-18 18-18z" opacity="0.9"/>
                    <path stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M8 15l3-3 2 2 4-4"/>
                    <path stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M17 10h-3v3"/>
                 </svg>
              </div>
              <div>
                <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">
                  <span class="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-600">Calorie</span>Wise
                </h1>
                <p class="text-slate-500 mt-2 font-medium">Your health journey starts here.</p>
              </div>
            </div>
            
            <div class="w-full space-y-4">
              <!-- Facebook Login -->
              <button (click)="socialLogin('facebook')" [disabled]="isVerifying()" class="w-full py-3 px-4 bg-[#1877F2] text-white rounded-xl font-bold flex items-center justify-center gap-3 shadow-sm hover:opacity-90 transition-opacity disabled:opacity-70 disabled:cursor-wait">
                @if (isVerifying() && form.authProvider === 'facebook') {
                  <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                } @else {
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M9.998 21.065V13.06h-2.8v-3.32h2.8V7.5c0-2.67 1.577-4.14 3.92-4.14 1.122 0 2.296.2 2.296.2v2.623h-1.293c-1.324 0-1.737.82-1.737 1.66v2.1h2.95l-.473 3.32h-2.478v8.005a11.97 11.97 0 0 0 11.72-11.96 11.96 11.96 0 0 0-11.96-11.96 11.96 11.96 0 0 0-11.96-11.96 11.96 11.96 0 0 0 10.955 11.957Z"/></svg>
                }
                Continue with Facebook
              </button>

              <!-- Google Login -->
              <button (click)="socialLogin('google')" [disabled]="isVerifying()" class="w-full py-3 px-4 bg-white text-slate-600 border border-slate-200 rounded-xl font-bold flex items-center justify-center gap-3 shadow-sm hover:bg-slate-50 transition-colors disabled:opacity-70 disabled:cursor-wait">
                 @if (isVerifying() && form.authProvider === 'google') {
                   <svg class="animate-spin h-5 w-5 text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                 } @else {
                   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .533 5.333.533 12S5.867 24 12.48 24c3.44 0 6.1-1.147 7.96-3.067 1.947-1.933 2.533-5.08 2.533-7.293 0-.667-.067-1.32-.173-1.92h-10.32z" fill="#4285F4"/><path d="M.533 12c0 6.667 5.333 12 11.947 12 3.44 0 6.1-1.147 7.96-3.067l-2.32-2.334c-.813.56-1.92 1.04-3.507 1.04-3.773 0-6.947-2.587-8.093-6.2l-3.92 3.027C4.64 20.373 8.307 24 12.48 24z" fill="#34A853"/><path d="M4.387 11.44c-.28-.853-.44-1.76-.44-2.693 0-.933.16-1.84.44-2.693l3.92 3.027c-.227.693-.36 1.44-.36 2.213 0 .773.133 1.52.36 2.213L4.387 11.44z" fill="#FBBC05"/><path d="M12.48 3.813c1.773 0 3.187.64 4.2 1.587l2.32-2.32C16.987 1.027 15.08 0 12.48 0 8.307 0 4.64 3.627 2.547 7.333l3.92 3.027c1.147-3.613 4.32-6.2 8.093-6.2z" fill="#EB4335"/></svg>
                 }
                Sign in with Google
              </button>

              @if (authMessage) {
                <div class="text-xs text-center font-medium transition-colors duration-300" 
                     [class.text-red-500]="authError"
                     [class.text-emerald-600]="!authError">
                   {{ authMessage }}
                </div>
              }

              <div class="relative py-2">
                <div class="absolute inset-0 flex items-center"><div class="w-full border-t border-slate-200"></div></div>
                <div class="relative flex justify-center text-xs uppercase"><span class="bg-slate-50 px-2 text-slate-400">Or</span></div>
              </div>

              <button (click)="nextStep()" [disabled]="isVerifying()" class="w-full py-3.5 bg-emerald-500 text-white rounded-xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-600 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70">
                Continue with Email
              </button>
            </div>
            
            <p class="text-xs text-slate-400">By continuing, you agree to our Terms and Privacy Policy.</p>
          </div>
        }

        <!-- Step 1: Identity -->
        @if (step() === 1) {
          <div class="flex flex-col space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
             <div class="text-center">
               <h2 class="text-2xl font-bold text-slate-800">Tell Us About You</h2>
               <p class="text-sm text-slate-500 mt-2">Essential for accurate calorie calculations.</p>
             </div>

             <div class="space-y-4">
                <label class="block text-sm font-semibold text-slate-600">Biological Sex</label>
                <div class="grid grid-cols-2 gap-4">
                   <button (click)="form.sex = 'male'" 
                     [class]="form.sex === 'male' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md scale-[1.02]' : 'border-slate-200 text-slate-500 hover:border-emerald-200'"
                     class="p-4 border-2 rounded-2xl font-medium transition-all duration-200 flex flex-col items-center gap-2">
                     <span class="text-2xl">👨</span> Male
                   </button>
                   <button (click)="form.sex = 'female'"
                     [class]="form.sex === 'female' ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md scale-[1.02]' : 'border-slate-200 text-slate-500 hover:border-emerald-200'"
                     class="p-4 border-2 rounded-2xl font-medium transition-all duration-200 flex flex-col items-center gap-2">
                     <span class="text-2xl">👩</span> Female
                   </button>
                </div>
             </div>

             <div class="space-y-2">
               <label class="block text-sm font-semibold text-slate-600">Date of Birth</label>
               <input 
                  type="date" 
                  [(ngModel)]="form.dob" 
                  (change)="validateDate()"
                  [class.border-red-500]="dateError"
                  class="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:border-emerald-500 outline-none text-slate-800"
               >
               @if (dateError) {
                 <div class="text-red-500 text-xs font-medium flex items-center gap-1">
                   <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                   {{ dateError }}
                 </div>
               }
             </div>

             <button [disabled]="!form.dob || dateError" (click)="validateAndContinue()" class="w-full py-4 bg-slate-800 text-white rounded-2xl font-semibold mt-4 disabled:opacity-50 disabled:cursor-not-allowed">Continue</button>
          </div>
        }

        <!-- Step 2: Body Metrics -->
        @if (step() === 2) {
          <div class="flex flex-col space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
             <div class="text-center">
               <h2 class="text-2xl font-bold text-slate-800">Your Starting Point</h2>
               <p class="text-sm text-slate-500 mt-2">To establish your baseline.</p>
             </div>
             
             <div class="space-y-4">
               <div>
                 <label class="block text-sm font-semibold text-slate-600 mb-1">Height (cm)</label>
                 <input type="number" [(ngModel)]="form.height" placeholder="e.g. 175" class="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:border-emerald-500 outline-none text-lg">
               </div>
               <div>
                 <label class="block text-sm font-semibold text-slate-600 mb-1">Weight (kg)</label>
                 <input type="number" [(ngModel)]="form.weight" placeholder="e.g. 70" class="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:border-emerald-500 outline-none text-lg">
               </div>
             </div>

             <button [disabled]="!form.height || !form.weight" (click)="nextStep()" class="w-full py-4 bg-slate-800 text-white rounded-2xl font-semibold mt-4 disabled:opacity-50">Continue</button>
          </div>
        }

        <!-- Step 3: Goal Type -->
        @if (step() === 3) {
          <div class="flex flex-col space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
             <div class="text-center">
               <h2 class="text-2xl font-bold text-slate-800">What's Your Mission?</h2>
               <p class="text-sm text-slate-500 mt-2">Choose your primary objective.</p>
             </div>

             <div class="space-y-3">
               @for (g of goals; track g.value) {
                 <button (click)="form.goalType = g.value"
                   [class]="form.goalType === g.value ? 'border-emerald-500 bg-emerald-50 shadow-md scale-[1.02]' : 'border-slate-200 bg-white hover:border-emerald-200'"
                   class="w-full p-5 border-2 rounded-2xl text-left transition-all duration-200 flex items-center justify-between group">
                   <div>
                     <div [class]="form.goalType === g.value ? 'text-emerald-800' : 'text-slate-800'" class="font-bold text-lg">{{ g.label }}</div>
                     <div class="text-xs text-slate-500">{{ g.desc }}</div>
                   </div>
                   @if (form.goalType === g.value) {
                     <div class="text-emerald-500"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
                   }
                 </button>
               }
             </div>

             <button (click)="nextStep()" class="w-full py-4 bg-slate-800 text-white rounded-2xl font-semibold mt-4">Continue</button>
          </div>
        }

        <!-- Step 4: Target Weight -->
        @if (step() === 4) {
          <div class="flex flex-col space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
             <div class="text-center">
               <h2 class="text-2xl font-bold text-slate-800">Set Your Target</h2>
               <p class="text-sm text-slate-500 mt-2">What is your ideal weight?</p>
             </div>

             <div>
               <label class="block text-sm font-semibold text-slate-600 mb-1">Target Weight (kg)</label>
               <input type="number" [(ngModel)]="form.targetWeight" placeholder="e.g. 65" class="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:border-emerald-500 outline-none text-lg">
             </div>

             <button [disabled]="!form.targetWeight" (click)="nextStep()" class="w-full py-4 bg-slate-800 text-white rounded-2xl font-semibold mt-4 disabled:opacity-50">Continue</button>
          </div>
        }

        <!-- Step 5: Activity Level -->
        @if (step() === 5) {
          <div class="flex flex-col space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
             <div class="text-center">
               <h2 class="text-2xl font-bold text-slate-800">How Active Are You?</h2>
               <p class="text-sm text-slate-500 mt-2">Be honest for the best results!</p>
             </div>

             <div class="space-y-3">
               @for (a of activities; track a.value) {
                 <button (click)="form.activityLevel = a.value"
                   [class]="form.activityLevel === a.value ? 'border-emerald-500 bg-emerald-50 shadow-md scale-[1.02]' : 'border-slate-200 bg-white hover:border-emerald-200'"
                   class="w-full p-4 border-2 rounded-2xl text-left transition-all duration-200 group">
                   <div [class]="form.activityLevel === a.value ? 'text-emerald-800' : 'text-slate-800'" class="font-bold">{{ a.label }}</div>
                   <div class="text-xs text-slate-500 mt-1">{{ a.desc }}</div>
                 </button>
               }
             </div>

             <button (click)="calculate()" class="w-full py-4 bg-slate-800 text-white rounded-2xl font-semibold mt-4">Calculate Plan</button>
          </div>
        }

        <!-- Step 6: The Result -->
        @if (step() === 6) {
          <div class="flex flex-col space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
             <div class="text-center">
               <h2 class="text-2xl font-bold text-slate-800">Your Daily Goal</h2>
               <p class="text-sm text-slate-500 mt-2">Based on your data, here is your budget.</p>
             </div>

             <div class="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl flex flex-col items-center relative overflow-hidden group">
                <div class="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 to-teal-500"></div>
                <div class="text-sm font-bold text-slate-400 uppercase tracking-wide mb-2">Daily Budget</div>
                <div class="text-5xl font-black text-slate-800 mb-2">{{ calculatedGoals.calories }}</div>
                <div class="text-sm text-slate-500 font-medium">Calories / Day</div>

                <div class="grid grid-cols-3 gap-4 w-full mt-8 pt-6 border-t border-slate-100">
                  <div class="text-center">
                    <div class="text-lg font-bold text-emerald-600">{{ calculatedGoals.protein }}g</div>
                    <div class="text-[10px] uppercase text-slate-400 font-bold">Protein</div>
                  </div>
                  <div class="text-center">
                    <div class="text-lg font-bold text-yellow-600">{{ calculatedGoals.carbs }}g</div>
                    <div class="text-[10px] uppercase text-slate-400 font-bold">Carbs</div>
                  </div>
                  <div class="text-center">
                    <div class="text-lg font-bold text-rose-600">{{ calculatedGoals.fat }}g</div>
                    <div class="text-[10px] uppercase text-slate-400 font-bold">Fat</div>
                  </div>
                </div>
             </div>

             <div class="text-center text-xs text-slate-400">You can adjust these goals later in settings.</div>

             <button (click)="nextStep()" class="w-full py-4 bg-emerald-500 text-white rounded-2xl font-semibold shadow-lg shadow-emerald-200 hover:bg-emerald-600 transition-all">Accept Goal</button>
          </div>
        }

        <!-- Step 7: Account (Email/Pass) -->
        @if (step() === 7) {
          <div class="flex flex-col space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
             <div class="text-center">
               <h2 class="text-2xl font-bold text-slate-800">Account Details</h2>
               <p class="text-sm text-slate-500 mt-2">Finalize your profile.</p>
             </div>

             <div class="space-y-4">
               @if (form.authProvider && form.authProvider !== 'email') {
                  <div class="p-4 bg-blue-50 text-blue-800 rounded-2xl text-sm font-medium flex items-center justify-between gap-2 border border-blue-100 shadow-sm">
                     <div class="flex items-center gap-3">
                       <div class="relative">
                         <img *ngIf="form.authProvider === 'google'" src="https://lh3.googleusercontent.com/COxitqgJr1sJnIDe8-jiKhxDx1FrYbtRHKJ9z_hELisAlapwE9LUPh6fcXIfb5vwpbMl4xl9H9TRFPc5NOO8Sb3VSgIBrfRYvW6cUA" class="w-8 h-8 rounded-full" alt="Google">
                         <div *ngIf="form.authProvider === 'facebook'" class="w-8 h-8 bg-[#1877F2] rounded-full flex items-center justify-center text-white"><svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/></svg></div>
                         
                         @if (form.isVerified) {
                           <div class="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
                             <div class="bg-blue-500 text-white rounded-full p-[2px]">
                               <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                             </div>
                           </div>
                         }
                       </div>
                       <div>
                         <div class="font-bold text-slate-800">{{ form.name }}</div>
                         <div class="text-xs text-slate-500">{{ form.email }}</div>
                       </div>
                     </div>
                     <span class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full uppercase tracking-wider">Verified</span>
                  </div>
               } @else {
                  <input type="email" [(ngModel)]="form.email" placeholder="Email Address" class="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:border-emerald-500 outline-none">
                  <input type="password" placeholder="Password" class="w-full p-4 bg-white border border-slate-200 rounded-2xl focus:border-emerald-500 outline-none">
               }
             </div>

             <button (click)="nextStep()" class="w-full py-4 bg-slate-800 text-white rounded-2xl font-semibold mt-4 hover:bg-slate-900 transition-colors">
               {{ (form.authProvider && form.authProvider !== 'email') ? 'Confirm & Continue' : 'Create Account' }}
             </button>
          </div>
        }

        <!-- Step 8: Permissions (Mock) -->
        @if (step() === 8) {
          <div class="flex flex-col space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
             <div class="text-center">
               <h2 class="text-2xl font-bold text-slate-800">Connect Health</h2>
               <p class="text-sm text-slate-500 mt-2">Sync your steps and activity.</p>
             </div>

             <div class="space-y-3">
                <div class="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl">
                   <div class="flex items-center gap-3">
                     <div class="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-500">
                       <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                     </div>
                     <span class="font-bold text-slate-700">Apple Health</span>
                   </div>
                   <div class="relative inline-flex items-center cursor-pointer">
                     <input type="checkbox" class="sr-only peer" checked disabled>
                     <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                   </div>
                </div>
             </div>

             <button (click)="nextStep()" class="w-full py-4 bg-slate-800 text-white rounded-2xl font-semibold mt-4">All Set</button>
          </div>
        }

         <!-- Step 9: Tutorial -->
        @if (step() === 9) {
          <div class="flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-right-8 duration-300">
             <div class="w-64 h-64 bg-slate-100 rounded-full flex items-center justify-center relative overflow-hidden border-4 border-slate-50 shadow-inner">
               <div class="absolute inset-0 flex flex-col items-center justify-center text-slate-300">
                  <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                  <span class="mt-4 font-bold text-sm">Tap '+' to log</span>
               </div>
               <!-- Animated Cursor -->
               <div class="absolute bottom-10 right-10 text-slate-800 animate-bounce">
                 <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M7 2l12 11.2-5.8.5 3.3 7.3-2.2.9-3.2-7.4-4.4 4z"/></svg>
               </div>
             </div>

             <div>
               <h2 class="text-2xl font-bold text-slate-800">You're Ready!</h2>
               <p class="text-slate-500 mt-2">Log your meals easily with text or photos.</p>
             </div>

             <button (click)="finish()" class="w-full py-4 bg-emerald-500 text-white rounded-2xl font-semibold shadow-lg shadow-emerald-200 hover:bg-emerald-600 transition-all hover:scale-[1.02]">Go to Dashboard</button>
          </div>
        }

      </div>
    </div>
  `
})
export class OnboardingComponent implements OnInit {
  tracker = inject(TrackerService);
  router = inject(Router);

  step = signal(0);
  dateError = '';
  
  // Auth States
  isVerifying = signal(false);
  authMessage = '';
  authError = false;

  // Form Data
  form: UserProfile = {
    sex: 'male',
    dob: '',
    height: 0,
    weight: 0,
    activityLevel: 'moderate',
    targetWeight: 0,
    authProvider: 'email',
    isVerified: false
  } as UserProfile; 

  formGoalType: 'lose' | 'maintain' | 'gain' = 'maintain';

  // Options
  goals = [
    { value: 'lose', label: 'Lose Weight', desc: 'Deficit for steady fat loss' },
    { value: 'maintain', label: 'Maintain Weight', desc: 'Keep your current physique' },
    { value: 'gain', label: 'Build Muscle', desc: 'Surplus for strength & size' }
  ] as const;

  activities = [
    { value: 'sedentary', label: 'Sedentary', desc: 'Office job, little exercise' },
    { value: 'light', label: 'Lightly Active', desc: '1-3 days/week exercise' },
    { value: 'moderate', label: 'Moderately Active', desc: '3-5 days/week exercise' },
    { value: 'active', label: 'Very Active', desc: 'Daily intense exercise' }
  ] as const;

  calculatedGoals: UserGoals = {
    calories: 2000,
    protein: 150,
    carbs: 200,
    fat: 65,
    weightGoal: 'maintain'
  };

  ngOnInit() {
    // PREVENT RE-ENTRY: If onboarding is complete, go to dashboard.
    if (this.tracker.isOnboardingComplete()) {
      this.router.navigate(['/dashboard'], { replaceUrl: true });
    }
  }

  // --- Actions ---

  async socialLogin(provider: 'google' | 'facebook') {
    this.authError = false;
    this.authMessage = `Connecting to ${provider === 'google' ? 'Google' : 'Facebook'}...`;
    this.isVerifying.set(true);
    this.form.authProvider = provider;

    // Simulate Email & Name from Provider
    const simulatedEmail = provider === 'google' ? 'user@gmail.com' : 'user@facebook.com';
    const simulatedName = provider === 'google' ? 'Google User' : 'Facebook User';

    try {
      // 1. Verify Account
      this.authMessage = "Verifying OAuth Token securely...";
      await this.tracker.verifySocialAccount(provider, simulatedEmail);
      
      this.authMessage = "Linking account data...";
      await new Promise(r => setTimeout(r, 800)); // UI pacing

      this.form.name = simulatedName;
      this.form.email = simulatedEmail;
      this.form.isVerified = true;

      // 2. Send Confirmation Email
      this.authMessage = "Sending confirmation email...";
      await this.tracker.sendConfirmationEmail(simulatedEmail);

      this.authMessage = `✓ Confirmation email sent to ${simulatedEmail}`;
      this.authError = false;
      
      // Short delay to let user read the success message before moving on
      setTimeout(() => {
        this.nextStep();
      }, 1500);

    } catch (error: any) {
      console.error(error);
      this.authError = true;
      this.authMessage = error.message || "Verification failed. Please try again.";
      this.isVerifying.set(false);
    }
  }

  nextStep() {
    this.step.update(s => s + 1);
  }

  validateDate() {
    this.dateError = '';
    if (!this.form.dob) {
      this.dateError = 'Date is required';
      return false;
    }

    const inputDate = new Date(this.form.dob);
    const now = new Date();
    const minDate = new Date('1900-01-01');

    if (isNaN(inputDate.getTime())) {
      this.dateError = 'Invalid date';
      return false;
    }

    if (inputDate > now) {
      this.dateError = 'Date cannot be in the future';
      return false;
    }

    if (inputDate < minDate) {
      this.dateError = 'Please enter a valid year (after 1900)';
      return false;
    }

    return true;
  }

  validateAndContinue() {
    if (this.validateDate()) {
      this.nextStep();
    }
  }

  calculate() {
    // Perform calculation
    const profile = { ...this.form }; // Create copy
    this.calculatedGoals = this.tracker.calculateRecommendedGoals(profile, this.formGoalType);
    this.nextStep();
  }

  finish() {
    this.tracker.updateProfile(this.form);
    this.tracker.updateGoals(this.calculatedGoals);
    this.tracker.completeOnboarding();
    // Use replaceUrl to prevent going back to onboarding
    this.router.navigate(['/dashboard'], { replaceUrl: true });
  }
}

// Extension to help with template binding
declare module '../../services/tracker.service' {
  interface UserProfile {
    goalType?: 'lose' | 'maintain' | 'gain';
  }
}
