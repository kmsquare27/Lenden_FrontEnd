import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  formatNumberWithFourDecimals,
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
} from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';

import { EmoneyService } from '../../emoney/emoney.service';
import { UserType } from '../../transaction/settlement-configuration/settlement-configuration.model';
import { PayoutService } from '../payout.service';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-payout-details',
  templateUrl: './payout-details.component.html',
  styleUrls: ['./payout-details.component.scss'],
  standalone: false,
})
export class PayoutDetailsComponent implements OnInit {
  selectedRequest: any;
  requestType: string = '';
  userType: number | null = null;
  displayDialog: boolean = false;
  remarks: string = '';
  emoneyStatus = EMONEY_STATUS;
  showStatusUpdateAction: boolean = false;
  returnUrl: string = '';

  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    private router: Router,
    private payoutService: PayoutService,
    private emoneyService: EmoneyService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.selectedRequest = history.state.selectedRequest;
    this.requestType = history.state.requestType || '';
    this.userType = history.state.userType;

    // Determine return URL based on request type and user type
    if (this.requestType === 'pending-payout') {
      this.returnUrl = '/admin/payout/pending';
    } else if (this.requestType === 'first-level-payout') {
      // Check userType to determine correct route
      if (this.userType === UserType.Merchant) {
        this.returnUrl = '/admin/payout/merchant-payout-level-1-pending';
      } else if (this.userType === UserType.Distributor) {
        this.returnUrl = '/admin/payout/distributor-payout-level-1-pending';
      }
    } else if (this.requestType === 'all-requests') {
      this.returnUrl = '/admin/payout/merchant-all-payout-request';
    }

    if (!this.selectedRequest && !this.requestType) {
      this.goBack();
    }

    // Determine if status update action should be shown
    this.showStatusUpdateAction = this.requestType === 'pending-payout' || this.requestType === 'first-level-payout';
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

      // Choose the appropriate service based on request type
      const updateService =
        this.requestType === 'first-level-payout'
          ? this.payoutService.updatePayoutFirstLevelStatus(payload)
          : this.emoneyService.updatePayoutStatus(payload);

      updateService.subscribe({
        next: (res) => {
          this.alertService.showCommonAlertMessage(
            res.responseMessage || res.body?.responseMessage,
            res.responseCode || res.body?.responseCode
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

      // Choose the appropriate service based on request type
      const updateService =
        this.requestType === 'first-level-payout'
          ? this.payoutService.updatePayoutFirstLevelStatus(payload)
          : this.emoneyService.updatePayoutStatus(payload);

      updateService.subscribe({
        next: (res) => {
          this.alertService.showCommonAlertMessage(
            res.responseMessage || res.body?.responseMessage,
            res.responseCode || res.body?.responseCode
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
      replaceUrl: true,
    });
  }
}
