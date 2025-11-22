import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of, Subject, takeUntil } from 'rxjs';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterField,
  AdvancedFilterApplyEvent,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { TransactionConfigSelectorService } from '../../transaction-config-selector/transaction-config-selector.service';
import {
  ITransactionMonthlyChargeSlab,
  ITransactionMonthlyChargeSlabFilter,
} from '../transaction-monthly-charge-slab.model';
import { TransactionMonthlyChargeSlabService } from '../transaction-monthly-charge-slab.service';

@Component({
  selector: 'app-transaction-monthly-charge-slab-list',
  templateUrl: './transaction-monthly-charge-slab-list.component.html',
  styleUrls: ['./transaction-monthly-charge-slab-list.component.scss'],
  standalone: false,
})
export class TransactionMonthlyChargeSlabListComponent implements OnInit, OnDestroy {
  private $unsubscribe = new Subject<void>();
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  queryModel: ITransactionMonthlyChargeSlabFilter = new ITransactionMonthlyChargeSlabFilter(0, 10);
  transactionMonthlyChargeSlabs: ITransactionMonthlyChargeSlab[] = [];
  loading = false;
  totalSize = 0;
  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: any = {};
  configSelectors: any[] = [];
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    private transactionConfigSelectorService: TransactionConfigSelectorService,
    protected transactionMonthlyChargeSlabService: TransactionMonthlyChargeSlabService
  ) {
    this.initializeTableConfig();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'transaction-monthly-charge-slab-table',
      columns: [
        { field: 'rowIndex', header: 'SL', width: '60px', dataType: 'text' },
        { field: 'selectorName', header: 'Selector', width: '200px', dataType: 'text' },
        {
          field: 'monthlyTotalTransactionMinCountFormatted',
          header: 'Min Count',
          width: '120px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
        },
        {
          field: 'monthlyTotalTransactionMaxCountFormatted',
          header: 'Max Count',
          width: '120px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
        },
        {
          field: 'monthlyTotalTransactionMinAmountFormatted',
          header: 'Min Amount',
          width: '140px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
        },
        {
          field: 'monthlyTotalTransactionMaxAmountFormatted',
          header: 'Max Amount',
          width: '140px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
        },
        {
          field: 'chargeValueInPercentFormatted',
          header: 'Percentage',
          width: '120px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
        },
      ],
      features: { create: true, filter: true },
      actions: [
        { id: 'edit', label: 'Edit', icon: 'fa-regular fa-pen-to-square', severity: 'secondary', variant: 'text' },
      ],
      emptyMessage: 'No monthly charge slabs found.',
      card: { enabled: true, title: 'Transaction Monthly Charge Slab List' },
      dataKey: 'id',
      lazy: true,
    };
  }

  private loadDropdowns(): void {
    const model = new ITransactionMonthlyChargeSlabFilter(0, -1);
    forkJoin({
      selectors: this.transactionConfigSelectorService.query(model).pipe(catchError(() => of({ data: { data: [] } }))),
    })
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe((res) => {
        this.configSelectors = (res.selectors as any).data?.data || [];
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
          this.router.navigate(['edit', (event.data as any).id], { relativeTo: this.activatedRoute });
        }
        break;
    }
  }

  toggleAdvancedFilter(event: Event): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'selectorCode',
          label: 'Selector Name',
          type: 'select',
          placeholder: 'Select Config Selector',
          options: this.configSelectors.map((selector: any) => ({
            label: selector.selectorName,
            value: selector.selectorCode,
          })),
        },
      ];
    }
    this.advancedFilter.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;
    this.queryModel.selectorCode = filters['selectorCode'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    const currentPageSize = this.queryModel.pageSize;
    this.queryModel = new ITransactionMonthlyChargeSlabFilter(0, currentPageSize);
    this.getList();
  }

  private getList(): void {
    this.loading = true;
    this.transactionMonthlyChargeSlabService
      .query(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.transactionMonthlyChargeSlabs = res.data.data.map(
              (item: ITransactionMonthlyChargeSlab, index: number) => ({
                ...item,
                rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
                selectorName: (item as any).selectorName || (item as any).selectorId || '-',
                monthlyTotalTransactionMinCountFormatted: formatNumberWithFourDecimals(
                  (item as any).monthlyTotalTransactionMinCount
                ),
                monthlyTotalTransactionMaxCountFormatted: formatNumberWithFourDecimals(
                  (item as any).monthlyTotalTransactionMaxCount
                ),
                monthlyTotalTransactionMinAmountFormatted: formatNumberWithFourDecimals(
                  (item as any).monthlyTotalTransactionMinAmount
                ),
                monthlyTotalTransactionMaxAmountFormatted: formatNumberWithFourDecimals(
                  (item as any).monthlyTotalTransactionMaxAmount
                ),
                chargeValueInPercentFormatted: `${formatNumberWithFourDecimals((item as any).chargeValueInPercent)} %`,
              })
            );
          } else {
            this.transactionMonthlyChargeSlabs = [];
            this.totalSize = 0;
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.alertService.showErrorMessage(err);
          this.transactionMonthlyChargeSlabs = [];
          this.totalSize = 0;
        },
      });
  }
}
