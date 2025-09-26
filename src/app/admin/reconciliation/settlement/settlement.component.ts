import { Component, OnInit } from '@angular/core';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ReconciliationService } from '../reconciliation.service';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services/common.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { forkJoin, catchError, of, shareReplay } from 'rxjs';
import { SettlementList } from './settlement-response.interface';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { DialogService } from 'primeng/dynamicdialog';
import { SettlementRateCardDetailsComponent } from './settlement-rate-card-details/settlement-rate-card-details.component';
import { SettlementConfigurationService } from '../../transaction/settlement-configuration/settlement-configuration.service';
import { isAfter, format } from 'date-fns';

@Component({
    selector: 'app-settlement',
    templateUrl: './settlement.component.html',
    styleUrls: ['./settlement.component.scss'],
    providers: [DialogService],
    standalone: false
})
export class SettlementComponent implements OnInit {
  queryModel = {
    pageNumber: 0,
    pageSize: 10,
    sortBy: 'id',
    sortOrder: 'desc',
    featureCode: '',
    startDate: null as Date | string | null,
    endDate: null as Date | string | null,
  };
  settlementList: SettlementList[] = [];

  isLoading = false;
  isLoadingGlAccounts = true;

  transactionFeatures: any[] = [];
  glAccounts: any[] = [];

  itemsPerPage = ITEMS_PER_PAGE;
  totalSize = 0;

  today: Date = new Date();
  maxTodate: Date = new Date();
  minTodate: Date = new Date();

  formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  private isInitialized = false;
  formattedRateCard: any = null;

  // Status options
  readonly status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private settlementConfigurationService: SettlementConfigurationService,
    private reconciliationService: ReconciliationService,
    public dialogService: DialogService
  ) {}

  ngOnInit() {}

  protected loadData(event: TableLazyLoadEvent): void {
    if (!this.isInitialized) {
      this.isInitialized = true;
      this.loadInitialData();
    } else {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getList();
    }
  }

  private loadInitialData(): void {
    this.isLoading = true;

    forkJoin({
      features: this.reconciliationService
        .getFeatureCodeDropDown()
        .pipe(shareReplay({ bufferSize: 1, refCount: true }),
        catchError(() => of({ data: [] }))),
      glAccounts: this.reconciliationService
        .getAllGlAccounts()
        .pipe(catchError(() => of({ data: [] }))),
      list: this.settlementConfigurationService
        .getSettlementList(this.queryModel)
        .pipe(catchError(() => of({ responseCode: 'ERROR', data: {} })))
    }).subscribe({
      next: (response: any) => {
        this.transactionFeatures = response.features.data;
        this.glAccounts = response.glAccounts.data;
        this.settlementConfigurationService.setTransactionFeatures(this.transactionFeatures);
        this.settlementConfigurationService.setGLAccounts(this.glAccounts);

        this.processListResponse(response.list);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.alertService.showCommonAlertMessage(
          'Failed to load initial data',
          'ERROR'
        );
      },
    });
  }

  protected getList(): void {
    this.isLoading = true;

    this.settlementConfigurationService
      .getSettlementList(this.queryModel)
      .subscribe({
        next: (res: any) => this.processListResponse(res),
        error: () => {
          this.alertService.showCommonAlertMessage(
            'Failed to load settlements',
            'ERROR'
          );
          this.isLoading = false;
        },
      });
  }

  private processListResponse(res: any): void {
    if (res.responseCode === 'S100000') {
      this.queryModel.pageNumber = res.data.currentPage;
      this.queryModel.pageSize = res.data.pageSize;
      this.totalSize = res.data.totalItems;
      this.settlementList = [...res.data.data];
      this.settlementConfigurationService
      .mapAccountsNames(this.settlementList, this.glAccounts);
    } else {
      this.settlementList = [];
      this.alertService.showCommonAlertMessage(
        res.responseMessage || 'Failed to load settlements',
        'ERROR'
      );
    }
    this.isLoading = false;
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    if (this.queryModel.featureCode || (this.queryModel.startDate && this.queryModel.endDate)) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.queryModel.sortBy = 'id';
      this.queryModel.sortOrder = 'desc';
      if (this.queryModel.startDate) {
        this.queryModel.startDate = format(this.queryModel.startDate, 'yyyy-MM-dd');
      }
      if (this.queryModel.endDate) {
        this.queryModel.endDate = format(this.queryModel.endDate, 'yyyy-MM-dd');
      }
      this.getList();
      op.hide();
      return;
    }

    this.alertService.showCommonAlertMessage('Please select at least one filter criteria', 'ERROR');
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.queryModel = {
      pageNumber: 0,
      pageSize: 10,
      sortBy: 'id',
      sortOrder: 'desc',
      featureCode: '',
      startDate: null,
      endDate: null,
    };
    this.getList();
    op.hide();
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    return status.toLowerCase().includes('success') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  protected getTransactionFeatureDescription(featureCode: string | undefined): string {
    if (!featureCode) return '';
    const feature = this.transactionFeatures.find(
      (f) => f.transactionFeatureCode === featureCode
    );
    return feature?.transactionFeatureDescription || featureCode || '';
  }

  protected showRateCard(event: Event, rateCard: string): void {
    try {
      if (rateCard) {
        const parsedRateCard = JSON.parse(rateCard);
        // console.log(parsedRateCard);

        if (parsedRateCard.debitFromLiabilityAccount) {
          const liabilityGLAccount = this.glAccounts.find(
            acc => acc.id === +parsedRateCard.debitFromLiabilityAccount.account
          );
          parsedRateCard.debitFromLiabilityAccount.accountName = liabilityGLAccount?.name || '-';
        }

        if (parsedRateCard.creditToTCSAccount) {
          const tcsGLAccount = this.glAccounts.find(
            acc => acc.id === +parsedRateCard.creditToTCSAccount.account
          );
          parsedRateCard.creditToTCSAccount.accountName = tcsGLAccount?.name || '-';
        }

        this.formattedRateCard = parsedRateCard;
        this.dialogService.open(SettlementRateCardDetailsComponent, {
          header: 'Rate Card Details',
          width: '50%',
          data: { rateCard: this.formattedRateCard },
          baseZIndex: 10000,
          contentStyle: { "max-height": "500px", "overflow": "auto" }
        });
      }
    } catch (error) {
      this.alertService.showCommonAlertMessage('Invalid rate card format', 'ERROR');
    }
  }

  setMaxToDate() {
    const value = this.queryModel.startDate;
    this.queryModel.endDate = null;

    if (!value) {
      return;
    }

    if (isAfter(value, new Date())) {
      this.queryModel.endDate = new Date();
    }
    this.maxTodate = new Date();
    this.minTodate = new Date(value);
  }

  resetCalenders() {
    this.queryModel.startDate = null;
    this.queryModel.endDate = null;
  }
}
