import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { catchError, forkJoin, of, Subject, takeUntil } from 'rxjs';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { formatNumberWithFourDecimals, UserType } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import {
  ITransactionAmountChargeSlabFilter,
  ITransactionAmountChargeSlab,
} from '../transaction-amount-charge-slab.model';
import { TransactionAmountChargeSlabService } from '../transaction-amount-charge-slab.service';

@Component({
  selector: 'app-transaction-amount-charge-slab-list',
  templateUrl: './transaction-amount-charge-slab-list.component.html',
  styleUrls: ['./transaction-amount-charge-slab-list.component.scss'],
  standalone: false,
})
export class TransactionAmountChargeSlabListComponent implements OnInit, OnDestroy {
  private $unsubscribe = new Subject<void>();
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  queryModel: ITransactionAmountChargeSlabFilter = new ITransactionAmountChargeSlabFilter(0, 10);
  transactionAmountChargeSlabs: ITransactionAmountChargeSlab[] = [];
  loading = false;
  totalSize = 0;
  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: any = {};
  configSelectors: any[] = [];
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  userTypeOptions = [
    { userTypeCode: UserType.CUSTOMER, userTypeName: 'Customer' },
    { userTypeCode: UserType.MERCHANT, userTypeName: 'Merchant' },
    { userTypeCode: UserType.AGENT, userTypeName: 'Agent' },
    { userTypeCode: UserType.DISTRIBUTOR, userTypeName: 'Distributor' },
    { userTypeCode: UserType.DSR, userTypeName: 'DSR' },
    { userTypeCode: UserType.RETAIL_MERCHANT, userTypeName: 'Retail Merchant' },
  ];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    private chargeService: ChargeService,
    protected transactionAmountChargeSlabService: TransactionAmountChargeSlabService
  ) {
    this.initializeTableConfig();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'transaction-amount-charge-slab-table',
      columns: [
        { field: 'rowIndex', header: 'SL', width: '60px', dataType: 'text' },
        { field: 'transactionFeatureName', header: 'Feature Name', width: '200px', dataType: 'text' },
        { field: 'transactionFeatureDescription', header: 'Feature Description', width: '250px', dataType: 'text' },
        { field: 'userTypeName', header: 'User Type', width: '150px', dataType: 'text' },
      ],
      features: { create: true, filter: true },
      actions: [
        { id: 'edit', label: 'Edit', icon: 'fa-regular fa-pen-to-square', severity: 'secondary', variant: 'text' },
      ],
      emptyMessage: 'No amount charge slabs found.',
      card: { enabled: true, title: 'Transaction Amount Charge Slab List' },
      dataKey: 'transactionFeatureCode',
      lazy: true,
    };
  }

  private loadDropdowns(): void {
    forkJoin({
      features: this.chargeService.getFeatureCodeDropDown().pipe(catchError(() => of({ data: [] }))),
    })
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe((res) => {
        this.configSelectors = ((res.features as any).data || [])
          .filter((feature: any) => feature.isTransactionalFeature === true)
          .map((feature: any) => ({
            ...feature,
            displayName: `${feature.transactionFeatureName} (${feature.userTypeName})`,
          }));
      });
  }

  ngOnInit(): void {
    this.loadDropdowns();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad':
        if (event.event) {
          this.queryModel = {
            ...this.commonService.getPaginationQuery(event.event, this.queryModel),
          };
          this.getList();
        }
        break;
      case 'create':
        this.router.navigate(['create'], { relativeTo: this.activatedRoute });
        break;
      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;
      case 'action':
        if (event.action === 'edit' && event.data) {
          this.router.navigate(['edit', (event.data as any).transactionFeatureCode], {
            relativeTo: this.activatedRoute,
          });
        }
        break;
    }
  }

  toggleAdvancedFilter(event: Event): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'transactionFeatureCode',
          label: 'Feature Name',
          type: 'select',
          placeholder: 'Select Feature',
          options: this.configSelectors.map((feature: any) => ({
            label: feature.displayName,
            value: feature.transactionFeatureCode,
          })),
        },
        {
          key: 'userType',
          label: 'User Type',
          type: 'select',
          placeholder: 'Select User Type',
          options: this.userTypeOptions.map((type) => ({ label: type.userTypeName, value: type.userTypeCode })),
        },
      ];
    }
    this.advancedFilter.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;
    this.queryModel.transactionFeatureCode = filters['transactionFeatureCode'] ?? null;
    this.queryModel.userType = filters['userType'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    const currentPageSize = this.queryModel.pageSize;
    this.queryModel = new ITransactionAmountChargeSlabFilter(0, currentPageSize);
    this.getList();
  }

  private getList(): void {
    this.loading = true;
    this.transactionAmountChargeSlabService
      .query(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.transactionAmountChargeSlabs = res.data.data.map(
              (item: ITransactionAmountChargeSlab, index: number) => ({
                ...item,
                rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              })
            );
          } else {
            this.transactionAmountChargeSlabs = [];
            this.totalSize = 0;
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.alertService.showErrorMessage(err);
          this.transactionAmountChargeSlabs = [];
          this.totalSize = 0;
        },
      });
  }
}
