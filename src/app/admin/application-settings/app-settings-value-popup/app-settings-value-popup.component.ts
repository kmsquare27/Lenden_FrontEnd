import { Component } from '@angular/core';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dynamic-details',
  templateUrl: './app-settings-value-popup.component.html',
  styleUrls: ['./app-settings-value-popup.component.scss'],
})
export class AppSettingsValuePopupComponent {

  requestDetails: any;
  payload: any;
  dataKeys: any;
  isRawData = true;

  constructor(public dialogConfig: DynamicDialogConfig) {}

  ngOnInit() {
    this.requestDetails = this.dialogConfig.data;
    try {
        this.payload = JSON.parse(this.requestDetails?.content);
        console.log(this.payload);
        this.dataKeys = Object.keys(this.payload);
      } catch (error) {
        this.payload = this.requestDetails?.content;
      }
  }

  toggleView() {
    this.isRawData = !this.isRawData;
  }
}