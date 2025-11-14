import { Location } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
  getUserTypeLabel,
} from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { EmoneyService } from '../../emoney/emoney.service';

@Component({
    selector: 'app-e-money-details',
    templateUrl: './e-money-details.component.html',
    styleUrls: ['./e-money-details.component.scss'],
    standalone: false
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
  level: string | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private location: Location,
    private emoneyService: EmoneyService,
    private alertService: AlertService
  ) { }

  ngOnInit() {
    // Capture query parameter 'level'
    this.route.queryParams
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((params) => {
        this.level = params['level'] || null;
      });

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

  /**
   * Get the appropriate service method based on level
   * @returns Observable for the status update API call
   */
  private getStatusUpdateMethod(payload: any) {
    if (this.level === '1') {
      return this.emoneyService.updateFirstLevelEmoneyStatus(payload);
    } else if (this.level === '2') {
      return this.emoneyService.updateStatus(payload);
    } else {
      // Default to first level if level is not specified
      return this.emoneyService.updateFirstLevelEmoneyStatus(payload);
    }
  }

  /**
   * Common method to handle status update API call
   * @param status - Status code (4 for approve, 5 for reject)
   */
  private handleStatusUpdate(status: number): void {
    if (!this.remarks?.trim()) {
      return;
    }

    const payload = {
      id: this.selectedRequest.id,
      status,
      comments: this.remarks,
    };

    this.getStatusUpdateMethod(payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.displayDialog = false;
          this.goBack();
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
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

  onApprove(): void {
    this.handleStatusUpdate(4);
  }

  onReject(): void {
    this.handleStatusUpdate(5);
  }
}
