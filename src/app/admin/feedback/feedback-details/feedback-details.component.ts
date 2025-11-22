import { Component } from '@angular/core';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-feedback-details',
    templateUrl: './feedback-details.component.html',
    styleUrls: ['./feedback-details.component.scss'],
    standalone: false
})
export class FeedbackDetailsComponent {
  constructor(public dialogConfig: DynamicDialogConfig) {}
}
