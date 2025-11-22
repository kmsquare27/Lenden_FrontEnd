import { Component } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { ProfileMakerCheckerService } from '../merchant-profile-maker-checker/profile-maker-checker.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ConfirmationService } from 'primeng/api';

@Component({
    selector: 'app-profile-checker-details',
    templateUrl: './profile-checker-details.component.html',
    styleUrls: ['./profile-checker-details.component.scss'],
    standalone: false
})
export class ProfileCheckerDetailsComponent {
  currentRequestData: any;
  comments: string = '';

  constructor(
    public ref: DynamicDialogRef,
    public config: DynamicDialogConfig,
    private merchantProfileService: ProfileMakerCheckerService,
    private alertService: AlertService,
    private confirmationService: ConfirmationService
  ) {
    this.currentRequestData = this.config.data.currentRequestData;
  }

  closeCommentForm(): void {
    this.ref.close();
  }

  getRequestDetails(data: any): { key: string; value: string }[] {
    const detailsObject = JSON.parse(data);
    //return Object.keys(detailsObject).map(key => ({ key, value: detailsObject[key] }));
    return [
      { key: 'Merchant Name', value: detailsObject.displayName },
      { key: 'Address', value: detailsObject.address },
      { key: 'Email-Address', value: detailsObject.email },
      { key: 'Point of contact', value: detailsObject.nameContactPerson },
      { key: 'POC Mobile Number', value: detailsObject.numberContactPerson },
      { key: 'POC NID Number', value: detailsObject.nidContactPerson },
      { key: 'Profile Photo', value: detailsObject.profilePhoto },
    ];
  }

  updateStatus(status: number) {
    const statusPayload = status === 2 ? 'APPROVED' : 'REJECTED';
    const payload = {
      id: this.currentRequestData.id,
      remarks: this.comments,
      status: statusPayload,
    };
    this.comments = '';
    const type = status === 2 ? 'Approve' : 'Reject';
    this.confirmationService.confirm({
      message: `Are you sure that you want to ${type}?`,
      header: 'Update Status',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass:
        status === 2 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass:
        status !== 2 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.merchantProfileService.checkProfileRequest(payload).subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.ref.close();
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
            this.ref.close();
          },
        });
      },
      reject: () => {
        this.alertService.showWarningMessage();
        this.ref.close();
      },
    });
  }
}
