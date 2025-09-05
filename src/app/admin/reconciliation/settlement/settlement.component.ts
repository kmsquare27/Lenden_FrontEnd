import { Component, OnInit } from '@angular/core';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ReconciliationService } from '../reconciliation.service';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services/common.service';
import { SettlementConfigurationService } from '../../transaction/settlement-configuration/settlement-configuration.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { forkJoin, catchError, of } from 'rxjs';
import { SettlementList } from './settlement-response.interface';
import { sortBy } from 'lodash';

@Component({
  selector: 'app-settlement',
  templateUrl: './settlement.component.html',
  styleUrls: ['./settlement.component.scss'],
})
export class SettlementComponent implements OnInit {
  queryModel = {
    pageNumber: 0,
    pageSize: 10,
    sortBy: 'id',
    sortOrder: 'desc',
    featureCode: '',
  };
  settlementList: SettlementList[] = [];

  isLoading = false;
  isLoadingGlAccounts = true;

  transactionFeatures: any[] = [];
  glAccounts: any[] = [];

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
    private settlementConfigurationService: SettlementConfigurationService,
    private reconciliationService: ReconciliationService
  ) {}

  ngOnInit() {

  }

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
        .getSettlementList(this.queryModel)
        .pipe(catchError(() => of({ responseCode: 'ERROR', data: {} })))
    }).subscribe({
      next: (response: any) => {
        this.transactionFeatures = response.features.data;
        this.glAccounts = response.glAccounts.data;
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
    if (this.queryModel.featureCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.queryModel = {
      pageNumber: 0,
      pageSize: 10,
      sortBy: 'id',
      sortOrder: 'desc',
      featureCode: '',
    };
    this.getList();
    op.hide();
  }

  getStatusClass(status: string): string {
    return status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  }

  getStatusText(status: string): string {
    return status === 'ACTIVE' ? 'Active' : 'Inactive';
  }

  protected getTransactionFeatureDescription(featureCode: string | undefined): string {
    if (!featureCode) return '';
    const feature = this.transactionFeatures.find(
      (f) => f.transactionFeatureCode === featureCode
    );
    return feature?.transactionFeatureDescription || featureCode || '';
  }

}
