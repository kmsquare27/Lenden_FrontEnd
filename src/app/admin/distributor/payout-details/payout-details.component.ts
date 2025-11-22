import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { formatNumberWithFourDecimals, EMONEY_STATUS, EMONEY_STATUS_STYLE } from 'src/app/shared/common/common.constant';
import { EmoneyService } from '../../emoney/emoney.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-payout-details',
  templateUrl: './payout-details.component.html',
  styleUrls: ['./payout-details.component.scss'],
  standalone: false,
})
export class PayoutDetailsComponent implements OnInit {
  selectedRequest: any;
  requestType: string = '';
  displayDialog: boolean = false;
  remarks: string = '';
  emoneyStatus = EMONEY_STATUS;
  showStatusUpdateAction: boolean = false;
  returnUrl: string = '';

  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    private router: Router,
    private emoneyService: EmoneyService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.selectedRequest = history.state.selectedRequest;
    this.requestType = history.state.requestType || '';

    // Determine return URL based on request type
    if (this.requestType === 'pending-payout') {
      this.returnUrl = '/admin/distributor/payout/request-pending';
    } else {
      this.returnUrl = '/admin/distributor/payout/all-request-list';
    }

    if (!this.selectedRequest) {
      this.goBack();
    }

    // Determine if status update action should be shown
    this.showStatusUpdateAction = this.requestType === 'pending-payout';
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return EMONEY_STATUS_STYLE[key] ?? 'bg-blue-100 text-blue-800';
  }

  updateRequestStatus() {
    this.displayDialog = true;
  }

  onApprove() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.selectedRequest.id,
        status: 4,
        comments: this.remarks,
      };

      this.emoneyService.updatePayoutStatus(payload).subscribe({
        next: (res) => {
          this.alertService.showCommonAlertMessage(
            res.body?.responseMessage || res.responseMessage,
            res.body?.responseCode || res.responseCode
          );
          this.displayDialog = false;
          this.remarks = '';
          this.goBack();
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'An error occurred',
            err.error?.responseCode || 'ERROR'
          );
        },
      });
    }
  }

  onReject() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.selectedRequest.id,
        status: 5,
        comments: this.remarks,
      };

      this.emoneyService.updatePayoutStatus(payload).subscribe({
        next: (res) => {
          this.alertService.showCommonAlertMessage(
            res.body?.responseMessage || res.responseMessage,
            res.body?.responseCode || res.responseCode
          );
          this.displayDialog = false;
          this.remarks = '';
          this.goBack();
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'An error occurred',
            err.error?.responseCode || 'ERROR'
          );
        },
      });
    }
  }

  goBack() {
    this.router.navigate([this.returnUrl], {
      replaceUrl: true
    });
  }
}
