import { Location } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
  getUserTypeLabel,
} from 'src/app/shared/common/common.constant';
import { EmoneyService } from '../../emoney/emoney.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-e-money-details',
  templateUrl: './e-money-details.component.html',
  styleUrls: ['./e-money-details.component.scss'],
})
export class EMoneyDetailsComponent implements OnInit, OnDestroy {
  selectedRequest: any;
  emoneyStatus = EMONEY_STATUS;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  showStatusUpdateAction: boolean = false;
  displayDialog: boolean = false;
  remarks: string = '';
  unsubscribe$ = new Subject<void>();
  getUserTypeLabel = getUserTypeLabel;
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private location: Location,
    private emoneyService: EmoneyService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state as {
      selectedRequest: any;
      showStatusUpdateAction?: boolean;
    };
    if (state?.selectedRequest) {
      this.selectedRequest = state.selectedRequest;
      this.showStatusUpdateAction = state.showStatusUpdateAction || false;
    } else if (history.state.selectedRequest) {
      this.selectedRequest = history.state.selectedRequest;
      this.showStatusUpdateAction =
        history.state.showStatusUpdateAction || false;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  isImage(fileType: string): boolean {
    const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
    const extension = fileType.toLowerCase().split('.').pop();
    return imageExtensions.includes(extension || '');
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return EMONEY_STATUS_STYLE[key] ?? 'bg-blue-100 text-blue-800';
  }

  goBack(): void {
    this.location.back();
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
      this.emoneyService
        .updateFirstLevelEmoneyStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.displayDialog = false;
            this.remarks = '';
            // Update the selected request status locally
            if (this.selectedRequest) {
              this.selectedRequest.status = 4;
            }
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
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
      this.emoneyService
        .updateFirstLevelEmoneyStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.displayDialog = false;
            this.remarks = '';
            // Update the selected request status locally
            if (this.selectedRequest) {
              this.selectedRequest.status = 5;
            }
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    }
  }
}
