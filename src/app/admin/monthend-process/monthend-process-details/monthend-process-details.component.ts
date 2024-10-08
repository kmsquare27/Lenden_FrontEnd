import { Component } from '@angular/core';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-monthend-process-details',
  templateUrl: './monthend-process-details.component.html',
  styleUrls: ['./monthend-process-details.component.scss']
})
export class MonthendProcessDetailsComponent {
  transactionDetails: any;

  constructor(
    public dialogRef: DynamicDialogRef,
    public dialogConfig: DynamicDialogConfig,
  ) { }

  ngOnInit() {
    this.transactionDetails = this.dialogConfig.data.transactionDetails;
    console.log(this.transactionDetails);

  }
}
