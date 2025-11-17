import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  ISettlementConfigurationFilter,
  ISettlementConfigurationResponse,
} from '../settlement-configuration.model';
import { SettlementConfigurationService } from '../settlement-configuration.service';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { ReconciliationService } from '../../../reconciliation/reconciliation.service';
import { forkJoin } from 'rxjs';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DialogService } from 'primeng/dynamicdialog';
import { SettlementConfigRateCardDetailsComponent } from '../settlement-config-rate-card-details/settlement-config-rate-card-details.component';

@Component({
  selector: 'app-settlement-configuration-list',
  templateUrl: './settlement-configuration-list.component.html',
  styleUrls: ['./settlement-configuration-list.component.scss'],
  providers: [DialogService],
})
export class SettlementConfigurationListComponent implements OnInit {
  // Data models
  queryModel: ISettlementConfigurationFilter =
    new ISettlementConfigurationFilter(0, 10);
  configurationList: ISettlementConfigurationResponse[] = [];

  // UI state
  isLoading = false;
  isLoadingGlAccounts = true;

  // Dropdown data
  transactionFeatures: any[] = [];
  glAccounts: any[] = [];

  // Pagination
  itemsPerPage = ITEMS_PER_PAGE;
  totalSize = 0;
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
    private reconciliationService: ReconciliationService,
    private settlementConfigurationService: SettlementConfigurationService,
    public dialogService: DialogService
  ) {}

  ngOnInit(): void {
    // Load initial dropdowns and first page, matching payout list patterns
    this.isInitialized = true;
    this.loadInitialData();
  }

  protected loadData(event: LazyLoadEvent): void {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  private loadInitialData(): void {
    this.isLoading = true;

    forkJoin({
      features: this.reconciliationService
        .getFeatureCodeDropDown()
        .pipe(catchError(() => of({ data: [] }))),
      glAccounts: this.reconciliationService
        .getAllGlAccounts()
        .pipe(catchError(() => of({ data: [] }))),
      list: this.settlementConfigurationService
        .getSettlementConfigurationList(this.queryModel)
        .pipe(catchError(() => of({ responseCode: 'ERROR', data: {} }))),
    }).subscribe({
      next: (response: any) => {
        // Set dropdown data
        this.transactionFeatures = response.features.data;
        this.glAccounts = [...response.glAccounts.data];
        this.isLoadingGlAccounts = false;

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
      .getSettlementConfigurationList(this.queryModel)
      .subscribe({
        next: (res: any) => this.processListResponse(res),
        error: () => {
          this.alertService.showCommonAlertMessage(
            'Failed to load settlement configurations',
            'ERROR'
          );
          this.isLoading = false;
        },
      });
  }

  private processListResponse(res: any): void {
    if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
      this.queryModel.pageNumber = res.data.currentPage;
      this.queryModel.pageSize = res.data.pageSize;
      this.totalSize = res.data.totalItems;
      this.configurationList = [...res.data.data];
      this.settlementConfigurationService.mapAccountsNames(
        this.configurationList,
        this.glAccounts
      );
    } else {
      this.configurationList = [];
      this.alertService.showCommonAlertMessage(
        res.responseMessage || 'Failed to load settlement configurations',
        'ERROR'
      );
    }
    this.isLoading = false;
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    if (!this.isFilterEmpty()) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    if (this.isFilterEmpty()) {
      return;
    }
    this.queryModel = new ISettlementConfigurationFilter(0, 10);
    this.getList();
    op.hide();
  }

  isFilterEmpty(): boolean {
    return !(
      this.queryModel.configurationName ||
      this.queryModel.featureCode ||
      this.queryModel.fromGlAccount ||
      this.queryModel.toGlAccount ||
      this.queryModel.status
    );
  }

  getStatusClass(status: boolean): string {
    return status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  getStatusText(status: boolean): string {
    return status ? 'Active' : 'Inactive';
  }

  showRateCard(event: Event, rateCard: string): void {
    event.stopPropagation();

    try {
      if (rateCard && rateCard.trim() !== '' && rateCard !== '{}') {
        const parsedRateCard = JSON.parse(rateCard);

        // Map account names for all nested objects in the rate card
        this.mapRateCardAccountNames(parsedRateCard);

        this.formattedRateCard = parsedRateCard;
        this.dialogService.open(SettlementConfigRateCardDetailsComponent, {
          header: 'Rate Card Details',
          width: '50%',
          data: { rateCard: this.formattedRateCard },
          baseZIndex: 10000,
          contentStyle: { 'max-height': '500px', overflow: 'auto' },
        });
      }
    } catch (error) {
      this.alertService.showCommonAlertMessage(
        'Invalid rate card format',
        'ERROR'
      );
    }
  }

  private mapRateCardAccountNames(rateCard: any): void {
    // Helper function to map account name for a given object
    const mapAccountName = (obj: any) => {
      if (obj && obj.account) {
        const account = this.glAccounts.find((acc) => acc.id === +obj.account);
        obj.accountName = account?.name || '-';
      }
    };

    // Map account names for all possible rate card structures
    if (rateCard.debitFromLiabilityAccount) {
      mapAccountName(rateCard.debitFromLiabilityAccount);
    }

    if (rateCard.creditToTCSAccount) {
      mapAccountName(rateCard.creditToTCSAccount);
    }

    // Handle preSettlement section
    if (rateCard.preSettlement) {
      Object.keys(rateCard.preSettlement).forEach((key) => {
        mapAccountName(rateCard.preSettlement[key]);
      });
    }

    // Handle postSettlement section
    if (rateCard.postSettlement) {
      Object.keys(rateCard.postSettlement).forEach((key) => {
        mapAccountName(rateCard.postSettlement[key]);
      });
    }

    // Handle any other nested objects
    Object.keys(rateCard).forEach((key) => {
      if (
        typeof rateCard[key] === 'object' &&
        rateCard[key] !== null &&
        ![
          'preSettlement',
          'postSettlement',
          'debitFromLiabilityAccount',
          'creditToTCSAccount',
        ].includes(key)
      ) {
        mapAccountName(rateCard[key]);
      }
    });
  }

  // protected getTransactionFeatureDescription(
  //   featureCode: string | undefined
  // ): string {
  //   if (!featureCode) return '';
  //   const feature = this.transactionFeatures.find(
  //     (f) => f.transactionFeatureCode === featureCode
  //   );
  //   return feature?.transactionFeatureDescription || featureCode || '';
  // }
}
