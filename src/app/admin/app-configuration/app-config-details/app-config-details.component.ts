import { Component } from '@angular/core';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-app-config-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-3">
      <p class="text-break">{{ config.data.content }}</p>
    </div>
  `,
  styles: [`
    .text-break {
      word-break: break-word;
      white-space: pre-wrap;
    }
  `]
})
export class AppConfigDetailsComponent {
  constructor(
    public ref: DynamicDialogRef,
    public config: DynamicDialogConfig
  ) {}
} 