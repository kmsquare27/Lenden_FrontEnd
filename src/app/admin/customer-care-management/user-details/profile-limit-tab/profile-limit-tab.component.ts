import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';

interface DailyLimit {
  transactionFeatureCode: string;
  transactionFeatureName: string;
  dailyTransactionMaxLimit: number;
  dailyTransactionMaxLimitAmount: number;
  dailyTransactionMaxLimitUsage: number;
  dailyTransactionMaxLimitAmountUsage: number;
  dailyPerTransactionMinLimit: number;
  dailyPerTransactionMaxLimit: number;
  dailyTransactionNoLimit: boolean;
}

interface MonthlyLimit {
  transactionFeatureCode: string;
  transactionFeatureName: string;
  monthlyTransactionMaxLimit: number;
  monthlyPerTransactionMinLimit: number;
  monthlyPerTransactionMaxLimit: number;
  monthlyTransactionMaxLimitAmount: number;
  monthlyTransactionMaxLimitUsage: number | null;
  monthlyTransactionMaxLimitAmountUsage: number | null;
  monthlyTransactionNoLimit: boolean;
}

interface ProfileLimitData {
  daily: DailyLimit[];
  monthly: MonthlyLimit[];
}

@Component({
  selector: 'app-profile-limit-tab',
  templateUrl: './profile-limit-tab.component.html',
  styleUrls: ['./profile-limit-tab.component.scss']
})
export class ProfileLimitTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;

  profileLimitData: ProfileLimitData = { daily: [], monthly: [] };
  currentLimits: any[] = [];
  selectedPeriod: string = 'daily';
  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadProfileLimits();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  setPeriod(period: string): void {
    this.selectedPeriod = period;
    this.updateCurrentLimits();
  }

  updateCurrentLimits(): void {
    if (this.selectedPeriod === 'daily') {
      this.currentLimits = this.profileLimitData.daily;
    } else if (this.selectedPeriod === 'monthly') {
      this.currentLimits = this.profileLimitData.monthly;
    }
  }

  loadProfileLimits(): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    this.customerCareService
      .getProfileLimits(this.userIdentity)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;

          if (response.body && response.body.responseCode === 'S100000') {
            this.profileLimitData = response.body.data || { daily: [], monthly: [] };
            this.updateCurrentLimits();
          } else {
            this.hasError = true;
            this.errorMessage = response.body?.responseMessage || 'Failed to load profile limits';
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading profile limits';
          this.profileLimitData = { daily: [], monthly: [] };
          this.currentLimits = [];
          console.error('Profile limits error:', error);
          this.alertService.showErrorMessage(this.errorMessage);
        }
      });
  }

  retryLoad(): void {
    this.loadProfileLimits();
  }

  // formatCurrency(amount: number): string {
  //   return new Intl.NumberFormat('en-BD', {
  //     style: 'currency',
  //     currency: 'BDT',
  //     minimumFractionDigits: 0,
  //     maximumFractionDigits: 0
  //   }).format(amount);
  // }

  // formatNumber(num: number): string {
  //   return new Intl.NumberFormat('en-BD').format(num);
  // }

  getUsagePercentage(used: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((used / total) * 100);
  }

  getRemainingAmount(limit: number, usage: number): number {
    return Math.max(0, limit - usage);
  }

  isNoLimit(limit: any): boolean {
    if (this.selectedPeriod === 'daily') {
      return limit.dailyTransactionNoLimit || false;
    } else {
      return limit.monthlyTransactionNoLimit || false;
    }
  }

  getTransactionLimit(limit: any): number {
    if (this.selectedPeriod === 'daily') {
      return limit.dailyTransactionMaxLimit || 0;
    } else {
      return limit.monthlyTransactionMaxLimit || 0;
    }
  }

  getAmountLimit(limit: any): number {
    if (this.selectedPeriod === 'daily') {
      return limit.dailyTransactionMaxLimitAmount || 0;
    } else {
      return limit.monthlyTransactionMaxLimitAmount || 0;
    }
  }

  getUsageCount(limit: any): number {
    if (this.selectedPeriod === 'daily') {
      return limit.dailyTransactionMaxLimitUsage || 0;
    } else {
      return limit.monthlyTransactionMaxLimitUsage || 0;
    }
  }

  getUsageAmount(limit: any): number {
    if (this.selectedPeriod === 'daily') {
      return limit.dailyTransactionMaxLimitAmountUsage || 0;
    } else {
      return limit.monthlyTransactionMaxLimitAmountUsage || 0;
    }
  }

  getPerTransactionLimit(limit: any): number {
    if (this.selectedPeriod === 'daily') {
      return limit.dailyPerTransactionMaxLimit || 0;
    } else {
      return limit.monthlyPerTransactionMaxLimit || 0;
    }
  }
}
