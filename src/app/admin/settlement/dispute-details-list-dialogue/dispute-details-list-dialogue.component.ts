import { Component } from '@angular/core';
import { DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-dispute-details-list-dialogue',
    templateUrl: './dispute-details-list-dialogue.component.html',
    styleUrls: ['./dispute-details-list-dialogue.component.scss'],
    standalone: false
})
export class DisputeDetailsListDialogueComponent {
  constructor(public dialogConfig: DynamicDialogConfig){}
}
