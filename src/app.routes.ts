import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { AddFoodComponent } from './components/add-food/add-food.component';
import { LogComponent } from './components/log/log.component';
import { SettingsComponent } from './components/settings/settings.component';
import { OnboardingComponent } from './components/onboarding/onboarding.component';
import { ChatComponent } from './components/chat/chat.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'add', component: AddFoodComponent },
  { path: 'meals', component: LogComponent },
  { path: 'settings', component: SettingsComponent },
  { path: 'onboarding', component: OnboardingComponent },
  { path: 'chat', component: ChatComponent }
];