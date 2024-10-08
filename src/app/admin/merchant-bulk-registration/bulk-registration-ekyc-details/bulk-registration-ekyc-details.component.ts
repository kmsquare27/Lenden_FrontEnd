import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-bulk-registration-ekyc-details',
  templateUrl: './bulk-registration-ekyc-details.component.html',
  styleUrls: ['./bulk-registration-ekyc-details.component.scss']
})
export class BulkRegistrationEkycDetailsComponent {
  ekycDetails: any;
  ekycKeys: any;
  dateOfBirth: any;

  constructor(
    public dialogRef: DynamicDialogRef,
    public dialogConfig: DynamicDialogConfig,
    public router: Router,
    private alertService: AlertService,
    private confirmationService: ConfirmationService,
    private tempRequestService: TempRequestService
  ) { }

  ngOnInit() {
    this.ekycDetails = JSON.parse(this.dialogConfig.data.ekycData);

    const date = new Date(this.ekycDetails.dateOfBirth);
    // Extract year, month, and day from the Date object
    var year = date.getFullYear();
    var month = (date.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-indexed
    var day = date.getDate().toString().padStart(2, '0');

    // Format the extracted values into "YYYY-MM-DD" format
    this.dateOfBirth = `${day}-${month}-${year}`;

    this.ekycKeys = Object.keys(this.ekycDetails)
    console.log(this.ekycDetails);
    console.log(this.ekycKeys);
  }
}
