import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import {
  CommissionSelector,
  ICommissionConfig,
  ICommissionConfigFilter,
  PaymentType,
  UserType,
} from '../commission-config.model';
import { CommissionConfigService } from '../commission-config.service';

@Component({
  selector: 'app-commission-config-list',
  templateUrl: './commission-config-list.component.html',
  styleUrls: ['./commission-config-list.component.scss'],
  standalone: false,
})
export class CommissionConfigListComponent implements OnInit, OnDestroy {
  private $unsubscribe = new Subject<void>();

  queryModel: ICommissionConfigFilter = new ICommissionConfigFilter(0, 10);
  commissionConfigs: ICommissionConfig[] = [];
  totalSize = 0;
  loading = false;
  tableConfig!: DataTableConfig;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    protected commissionConfigService: CommissionConfigService
  ) {
    this.initializeTableConfig();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'commission-config-table',
      columns: [
        { field: 'rowIndex', header: 'SL', width: '60px', dataType: 'text' },
        { field: 'transactionFeatureName', header: 'Feature Name', width: '200px', dataType: 'text' },
        { field: 'userTypeLabel', header: 'User Type', width: '150px', dataType: 'text' },
        { field: 'commissionSelectorLabel', header: 'Commission Selector', width: '180px', dataType: 'text' },
        {
          field: 'fixedCommissionValueFormatted',
          header: 'Fixed Commission',
          width: '150px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
        },
        {
          field: 'percentageCommissionFormatted',
          header: 'Percentage (%)',
          width: '140px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
        },
        {
          field: 'slabMinimumAmountFormatted',
          header: 'Slab Min Amount',
          width: '150px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
        },
        {
          field: 'slabMaximumAmountFormatted',
          header: 'Slab Max Amount',
          width: '150px',
          dataType: 'text',
          bodyClass: 'text-right font-semibold',
        },
        { field: 'paymentTypeLabel', header: 'Payment Type', width: '120px', dataType: 'text' },
        {
          field: 'isActive',
          header: 'Status',
          width: '100px',
          dataType: 'badge',
          badgeSeverityMap: { true: 'success', false: 'danger' },
        },
      ],
      features: { create: true, filter: false },
      actions: [
        { id: 'edit', label: 'Edit', icon: 'fa-regular fa-pen-to-square', severity: 'secondary', variant: 'text' },
      ],
      emptyMessage: 'No commission configs found.',
      card: { enabled: true, title: 'Commission Config List' },
      dataKey: 'id',
      lazy: true,
    };
  }

  ngOnInit(): void {
    this.getList();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  getUserType(type: number): string {
    return UserType[type] || 'Third Party - Aggregator';
  }

  getCommissionSelector(selector: number): string {
    switch (selector) {
      case CommissionSelector.Fixed:
        return 'Fixed';
      case CommissionSelector.Percentage:
        return 'Percentage';
      case CommissionSelector.Lower:
        return 'Lower';
      case CommissionSelector.Higher:
        return 'Higher';
      default:
        return 'Unknown';
    }
  }

  getPaymentType(type: number): string {
    switch (type) {
      case PaymentType.Instant:
        return 'Instant';
      case PaymentType.Monthly:
        return 'Monthly';
      case PaymentType.NDays:
        return 'N Days';
      default:
        return 'Unknown';
    }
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
      case 'action':
        if (event.action === 'edit' && event.data) {
          this.router.navigate(['edit', (event.data as any).id], { relativeTo: this.activatedRoute });
        }
        break;
    }
  }

  private getList(): void {
    this.loading = true;
    this.commissionConfigService
      .query(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.commissionConfigs = res.data.data.map((item: ICommissionConfig, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              userTypeLabel: this.getUserType(item.userType),
              commissionSelectorLabel: this.getCommissionSelector(item.commissionSelector),
              fixedCommissionValueFormatted: formatNumberWithFourDecimals(item.fixedCommissionValue),
              percentageCommissionFormatted: formatNumberWithFourDecimals(item.percentageCommission),
              slabMinimumAmountFormatted: formatNumberWithFourDecimals(item.slabMinimumAmount),
              slabMaximumAmountFormatted: formatNumberWithFourDecimals(item.slabMaximumAmount),
              paymentTypeLabel: this.getPaymentType(item.paymentType),
            }));
          } else {
            this.commissionConfigs = [];
            this.totalSize = 0;
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.alertService.showErrorMessage(err);
          this.commissionConfigs = [];
          this.totalSize = 0;
        },
      });
  }
}
