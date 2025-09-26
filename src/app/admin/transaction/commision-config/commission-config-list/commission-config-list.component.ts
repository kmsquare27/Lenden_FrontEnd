import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TableLazyLoadEvent } from 'primeng/table';

import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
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
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-commission-config-list',
    templateUrl: './commission-config-list.component.html',
    styleUrls: ['./commission-config-list.component.scss'],
    standalone: false
})
export class CommissionConfigListComponent {
  queryModel: ICommissionConfigFilter = new ICommissionConfigFilter(0, 10);
  commissionConfigs: ICommissionConfig[] = [];
  totalSize = 0;
  configSelectors: any = [];
  isLoading = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  fromDate: string | null = null;
  toDate: string | null = null;
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    protected commissionConfigService: CommissionConfigService
  ) {}

  getConfigSelectors() {
    const model = new ICommissionConfigFilter(0, -1);
    this.commissionConfigService.query(model).subscribe({
      next: (res: any) => {
        this.configSelectors = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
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

  ngOnInit(): void {
    this.getConfigSelectors();
  }

  protected getList() {
    this.commissionConfigService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.commissionConfigs = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }
}
