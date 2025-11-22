import { Component } from '@angular/core';
import { DialogService, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-dynamic-details',
    templateUrl: './transaction-details-popup.component.html',
    styleUrls: ['./transaction-details-popup.component.scss'],
    standalone: false
})
export class DynamicDetailsPopupComponent {

  requestDetails: any;
  payload: any;
  dataKeys: any;
  isRawData = false;

  constructor(public dialogConfig: DynamicDialogConfig) {}

  ngOnInit() {
    this.requestDetails = this.dialogConfig.data;
    // console.log(this.requestDetails);
    // this.payload = JSON.parse(this.requestDetails?.content);
    // this.dataKeys = Object.keys(this.payload)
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
