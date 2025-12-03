import { Component, inject, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TrackerService } from '../../services/tracker.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col h-screen bg-slate-50 pb-20">
      
      <!-- Header -->
      <div class="bg-white p-4 pt-6 shadow-sm border-b border-slate-100 flex items-center justify-between z-10">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gradient-to-br from-indigo-400 to-purple-600 rounded-full flex items-center justify-center text-white shadow-md">
             <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          </div>
          <div>
            <h1 class="text-lg font-bold text-slate-800">Coach</h1>
            <p class="text-xs text-slate-500">AI Nutritionist</p>
          </div>
        </div>
        
        <button (click)="tracker.clearChat()" class="text-xs text-slate-400 font-semibold hover:text-slate-600 px-3 py-1 rounded-full bg-slate-50 hover:bg-slate-100 transition-colors">
          Clear Chat
        </button>
      </div>

      <!-- Messages Area -->
      <div #scrollContainer class="flex-1 overflow-y-auto p-4 space-y-4">
        @if (tracker.chatHistory().length === 0) {
          <div class="flex flex-col items-center justify-center h-full text-slate-400 space-y-4 opacity-60">
             <div class="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"></path><path d="M8.5 8.5v.01"></path><path d="M16 8v.01"></path><path d="M12 16v.01"></path></svg>
             </div>
             <p class="text-sm text-center max-w-[200px]">Ask me about your diet, food calories, or healthy recipes!</p>
          </div>
        }

        @for (msg of tracker.chatHistory(); track $index) {
          <div [class]="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'">
            <div 
              [class]="msg.role === 'user' 
                ? 'bg-blue-500 text-white rounded-2xl rounded-tr-sm' 
                : 'bg-white text-slate-700 border border-slate-100 shadow-sm rounded-2xl rounded-tl-sm'"
              class="max-w-[80%] p-4 text-sm leading-relaxed whitespace-pre-wrap">
              {{ msg.text }}
            </div>
          </div>
        }

        @if (isLoading()) {
          <div class="flex justify-start">
            <div class="bg-white text-slate-400 border border-slate-100 shadow-sm rounded-2xl rounded-tl-sm p-4 flex gap-1">
              <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
              <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
              <span class="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
            </div>
          </div>
        }
      </div>

      <!-- Input Area -->
      <div class="p-4 bg-white border-t border-slate-100">
        <form (submit)="sendMessage()" class="flex items-center gap-2">
          <input 
            [(ngModel)]="currentMessage" 
            name="message"
            placeholder="Type a message..." 
            class="flex-1 bg-slate-50 border-none rounded-full px-5 py-3 focus:ring-2 focus:ring-blue-100 outline-none text-slate-700"
            [disabled]="isLoading()"
          >
          <button 
            type="submit" 
            [disabled]="!currentMessage || isLoading()"
            class="w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-blue-200 hover:bg-blue-600 transition-all disabled:opacity-50 disabled:shadow-none">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </form>
      </div>

    </div>
  `
})
export class ChatComponent implements AfterViewChecked {
  tracker = inject(TrackerService);
  currentMessage = '';
  isLoading = signal(false);

  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }

  async sendMessage() {
    if (!this.currentMessage.trim() || this.isLoading()) return;

    const msg = this.currentMessage;
    this.currentMessage = '';
    this.isLoading.set(true);

    try {
      await this.tracker.sendChatMessage(msg);
    } finally {
      this.isLoading.set(false);
    }
  }
}