import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
    selector: 'app-maker-checker-request-details',
    templateUrl: './debit-card-operations-maker-checker-request-details.component.html',
    styleUrls: ['./debit-card-operations-maker-checker-request-details.component.scss'],
    standalone: false
})
export class DebitCardOperationsMakerCheckerRequestDetailsComponent {

  requestDetails: any;
  payload: any;
  dataKeys: any;
  isRawData = false;
  remarks: any = '';

  constructor(
    public dialogRef: DynamicDialogRef,
    public dialogConfig: DynamicDialogConfig,
    public router: Router,
    private alertService: AlertService,
    private confirmationService: ConfirmationService,
    private tempRequestService: TempRequestService
  ) { }

  ngOnInit() {
    this.requestDetails = this.dialogConfig.data;
    console.log(this.requestDetails);
    this.payload = JSON.parse(this.requestDetails?.displayData);
    this.dataKeys = Object.keys(this.payload)
  }

  toggleView() {
    this.isRawData = !this.isRawData;
  }

  updateStatus(id: any, status: any) {
    const type = status === 1 ? 'Approve' : 'Reject';
    const remarks = this.remarks;
    this.confirmationService.confirm({
      message: `Are you sure that you want to ${type}?`,
      header: 'Update Status',
      icon: 'pi pi-exclamation-circle',
      rejectButtonStyleClass: status === 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass: status !== 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.tempRequestService.checkRequest(id, status, remarks)
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
              this.dialogRef.close();
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
            }
          })
      },
      reject: () => {
        this.alertService.showWarningMessage();
      }
    });
  }
}
