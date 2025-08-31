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

@Component({
  selector: 'app-settlement-configuration-list',
  templateUrl: './settlement-configuration-list.component.html',
  styleUrls: ['./settlement-configuration-list.component.scss'],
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
    private settlementConfigurationService: SettlementConfigurationService
  ) {}

  ngOnInit(): void {}
  protected loadData(event: LazyLoadEvent): void {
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
    if (res.responseCode === 'S100000') {
      this.queryModel.pageNumber = res.data.currentPage;
      this.queryModel.pageSize = res.data.pageSize;
      this.totalSize = res.data.totalItems;
      this.configurationList = [...res.data.data];
      this.mapAccountNames();
    } else {
      this.configurationList = [];
      this.alertService.showCommonAlertMessage(
        res.responseMessage || 'Failed to load settlement configurations',
        'ERROR'
      );
    }
    this.isLoading = false;
  }

  private mapAccountNames(): void {
    if (this.glAccounts.length > 0 && this.configurationList.length > 0) {
      this.configurationList.forEach((config) => {
        const liabilityAccount = this.glAccounts.find(
          (account) => account.id === config.liabilityAccountId
        );
        config.liabilityAccountName =
          `${liabilityAccount?.name} (${liabilityAccount?.glCode})` || '';
        const tcsAccount = this.glAccounts.find(
          (account) => account.id === config.tcsAccountId
        );
        config.tcsAccountName =
          `${tcsAccount?.name} (${tcsAccount?.glCode})` || '';
      });
    } else if (this.configurationList.length > 0) {
      this.configurationList.forEach((config) => {
        config.liabilityAccountName = '';
        config.tcsAccountName = '';
      });
    }
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    if (this.queryModel.featureCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.queryModel = new ISettlementConfigurationFilter(0, 10);
    this.getList();
    op.hide();
  }

  getStatusClass(status: boolean): string {
    return status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  getStatusText(status: boolean): string {
    return status ? 'Active' : 'Inactive';
  }

  protected copyToClipboard(text: string, event: Event): void {
    event.stopPropagation();

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          this.alertService.showSuccessMessage(
            'Text copied to clipboard!',
            'Copied!'
          );
        })
        .catch(() => {
          this.alertService.showErrorMessage('Failed to copy to clipboard');
        });
    } else {
      this.alertService.showAlertMessage(
        'INFO',
        'Copy not supported in this context. Please copy manually.'
      );
    }
  }

  protected getTransactionFeatureDescription(
    featureCode: string | undefined
  ): string {
    if (!featureCode) return '';
    const feature = this.transactionFeatures.find(
      (f) => f.transactionFeatureCode === featureCode
    );
    return feature?.transactionFeatureDescription || featureCode || '';
  }
}
