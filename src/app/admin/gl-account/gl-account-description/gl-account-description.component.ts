import { Component } from '@angular/core';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-gl-account-description',
    templateUrl: './gl-account-description.component.html',
    standalone: false
})
export class GlAccountDescriptionComponenet {
  constructor(public dialogConfig: DynamicDialogConfig) {}
}