import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';

@Component({
  selector: 'app-reset-pin-history-tab',
  templateUrl: './reset-pin-history-tab.component.html',
  styleUrls: ['./reset-pin-history-tab.component.scss'],
})
export class ResetPinHistoryTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;

  pinResetHistory: any[] = [];
  totalRecords: number = 0;
  pageSize: number = 10;
  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';
  isResettingPin: boolean = false;

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.loadPinResetHistory();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadPinResetHistory(event?: LazyLoadEvent): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    const queryParams: any = {
      pageNumber: event ? Math.floor(event.first! / event.rows!) : 0,
      pageSize: event ? event.rows : this.pageSize,
      userIdentity: this.userIdentity,
    };

    this.customerCareService
      .getPinResetHistory(queryParams)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;
          if (
            response &&
            response.body &&
            response.body.responseCode === 'S100000'
          ) {
            this.pinResetHistory = response.body.data?.data || [];
            this.totalRecords = response.body.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage =
              response.body?.responseMessage ||
              'Failed to load PIN reset history';
            this.pinResetHistory = [];
            this.totalRecords = 0;
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage =
            'An error occurred while loading PIN reset history';
          this.pinResetHistory = [];
          this.totalRecords = 0;
          console.error('PIN reset history error:', error);
          this.alertService.showErrorMessage(this.errorMessage);
        },
      });
  }

  hasPinResetData(): boolean {
    return this.pinResetHistory && this.pinResetHistory.length > 0;
  }

  formatDateTime(dateString: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Dhaka',
    });
  }

  resetUserPin(): void {
    if (!this.userIdentity) {
      this.alertService.showErrorMessage(
        'User identity is required to reset PIN'
      );
      return;
    }

    this.isResettingPin = true;

    this.customerCareService
      .resetUserPin(this.userIdentity)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isResettingPin = false;
          if (
            response &&
            response.body &&
            response.body.responseCode === 'S100000'
          ) {
            this.alertService.showSuccessMessage(
              'PIN reset request submitted successfully'
            );
            // Reload the history to show the new reset record
            this.loadPinResetHistory();
          } else {
            this.alertService.showErrorMessage(
              response.body?.responseMessage || 'Failed to reset PIN'
            );
          }
        },
        error: (error) => {
          this.isResettingPin = false;
          console.error('PIN reset error:', error);
          this.alertService.showErrorMessage(
            'An error occurred while resetting PIN'
          );
        },
      });
  }
}
