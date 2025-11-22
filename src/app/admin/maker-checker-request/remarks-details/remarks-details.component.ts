import { Component } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-remarks-details',
    templateUrl: './remarks-details.component.html',
    styleUrls: ['./remarks-details.component.scss'],
    standalone: false
})
export class RemarksDetailsComponent {
  constructor(public dialogConfig: DynamicDialogConfig) {}
}
