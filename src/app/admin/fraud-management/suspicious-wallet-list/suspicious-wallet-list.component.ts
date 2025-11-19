import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { Subject, takeUntil } from 'rxjs';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { SuspiciousFilter } from '../fraud.model';
import { FraudService } from '../fraud.service';

@Component({
  selector: 'app-suspicious-wallet-list',
  templateUrl: './suspicious-wallet-list.component.html',
  styleUrls: ['./suspicious-wallet-list.component.scss'],
  standalone: false,
})
export class SuspiciousWalletListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  queryModel: SuspiciousFilter = new SuspiciousFilter(0, 10);
  suspiciousWallets: any[] = [];
  loading = false;
  totalSize = 0;

  private unsubscribe$ = new Subject<void>();

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected confirmationService: ConfirmationService,
    protected commonService: CommonService,
    protected fraudService: FraudService,
    protected messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getList();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'suspicious-wallet-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'ruleName',
          header: 'Rule Name',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'userIdentity',
          header: 'Wallet No.',
          minWidth: '150px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'createdAt',
          header: 'Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'transactionFeatureName',
          header: 'Service',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'status',
          header: 'Status',
          minWidth: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            'Action Taken': 'success',
            Pending: 'warn',
          },
          filterable: false,
        },
      ],
      features: {
        filter: true,
        rowHover: true,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
      },
      actions: [
        {
          id: 'details',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'info',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No suspicious wallets found.',
      card: {
        enabled: true,
        title: 'Suspicious Wallet List',
      },
    };
  }

  getList(): void {
    this.loading = true;
    this.fraudService
      .querySuspicious(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.suspiciousWallets = (res.data.data ?? []).map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            status: item.status === 2 ? 'Action Taken' : item.status === 1 ? 'Pending' : item.status,
          }));
          this.loading = false;
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          this.loading = false;
        },
      });
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.getList();
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action) {
          this.handleRowAction(event.action, event.data);
        }
        break;

      case 'rowClick':
        this.showDetailsDialog(event.data);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          if (event.filterKey === 'userIdentity') this.queryModel.userIdentity = undefined;
          if (event.filterKey === 'fromDate') this.queryModel.fromDate = undefined;
          if (event.filterKey === 'toDate') this.queryModel.toDate = undefined;
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.appliedFilters = [];
        this.queryModel = new SuspiciousFilter(0, 10);
        this.getList();
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'userIdentity', label: 'Wallet No.', type: 'text', placeholder: 'Wallet No.' },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
          dateFormat: 'YYYY-MM-DD',
        },
      ];

      this.initialFilterValues = {
        userIdentity: this.queryModel.userIdentity || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.userIdentity = f['userIdentity'] ?? undefined;
    this.queryModel.fromDate = f['fromDate'] ?? undefined;
    this.queryModel.toDate = f['toDate'] ?? undefined;
    this.queryModel.pageNumber = 0;

    // Build applied filters for display
    this.appliedFilters = [];
    if (f['userIdentity']) {
      this.appliedFilters.push({
        key: 'userIdentity',
        label: 'Wallet No.',
        value: f['userIdentity'],
      });
    }
    if (f['fromDate']) {
      this.appliedFilters.push({
        key: 'fromDate',
        label: 'From Date',
        value: f['fromDate'],
      });
    }
    if (f['toDate']) {
      this.appliedFilters.push({
        key: 'toDate',
        label: 'To Date',
        value: f['toDate'],
      });
    }

    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new SuspiciousFilter(0, 10);
    this.appliedFilters = [];
    this.getList();
  }

  handleRowAction(actionId: string, rowData: any): void {
    if (actionId === 'details') {
      this.showDetailsDialog(rowData);
    }
  }

  showDetailsDialog(wallet: any): void {
    this.router.navigate(['/admin/fraud-management/suspicious-wallet-details', wallet.id], { state: { wallet } });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
