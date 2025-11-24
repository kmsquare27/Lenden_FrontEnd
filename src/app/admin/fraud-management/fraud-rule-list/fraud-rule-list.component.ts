import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { FraudService } from '../fraud.service';
import { IFraudRuleFilter } from '../fraud.model';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import {
  DataTableConfig,
  DataTableEvent,
  DataTableLazyLoadEvent,
} from 'src/app/shared/models/data-table-config.model';

@Component({
    selector: 'app-fraud-rule-list',
    templateUrl: './fraud-rule-list.component.html',
    styleUrls: ['./fraud-rule-list.component.scss'],
    standalone: false
})
export class FraudRuleListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  private destroy$ = new Subject<void>();
  queryModel: IFraudRuleFilter = {
    pageNumber: 0,
    pageSize: 10,
  };

  fraudRules: any[] = [];
  loading = false;
  totalSize = 0;

  displayDialog = false;
  selectedFraudRule: any = null;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  // Add these enums from config component
  timeUnits = [
    { name: 'Second', value: 0 },
    { name: 'Minute', value: 1 },
    { name: 'Hour', value: 2 },
    { name: 'Day', value: 3 },
    { name: 'Week', value: 4 },
    { name: 'Month', value: 5 },
    { name: 'Year', value: 6 },
  ];

  userTypes = [
    { name: 'Customer', code: 1 },
    { name: 'Merchant', code: 2 },
    { name: 'Agent', code: 3 },
    { name: 'Distributor', code: 4 },
    { name: 'Dsr', code: 5 },
    { name: 'Self', code: 6 },
    { name: 'Admin', code: 7 },
    { name: 'Personal Retail A/C', code: 8 },
  ];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected confirmationService: ConfirmationService,
    protected commonService: CommonService,
    protected fraudService: FraudService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getList();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'fraud-rule-list',
      columns: [
        { field: 'ruleName', header: 'Rule Name', minWidth: '200px' },
        { field: 'description', header: 'Description', minWidth: '250px' },
        { field: 'transactionCount', header: 'Transaction Count/Volume', minWidth: '180px' },
        {
          field: 'startDate',
          header: 'Start Date',
          dataType: 'date',
          dateFormat: 'MMM d, y',
          minWidth: '150px',
        },
        {
          field: 'endDate',
          header: 'End Date',
          dataType: 'date',
          dateFormat: 'MMM d, y',
          minWidth: '150px',
        },
        {
          field: 'isActive',
          header: 'Status',
          dataType: 'badge',
          badgeSeverityMap: {
            'Active': 'success',
            'Inactive': 'danger',
          },
          width: '120px',
        },
      ],
      features: {
        filter: true,
        showFilterChips: true,
        create: true,
        
      },
      actions: [
        {
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
        },
        {
          id: 'edit',
          label: 'Edit',
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
        },
      ],
      lazy: true,
      dataKey: 'id',
      card: {
        enabled: true,
        title: 'Fraud Rules',
      },
    };
  }

  protected getList(): void {
    this.loading = true;
    this.fraudService
      .query(this.queryModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.loading = false;

          // Align response handling with other reusable-table based lists
          if (res?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL && res.data && res.data.data) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;

            this.fraudRules = res.data.data.map((item: any, index: number) => ({
              ...item,
              // Optional row index (for SL columns if needed later)
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              // Map boolean status to badge-friendly string
              isActive: item.isActive ? 'Active' : 'Inactive',
            }));
          } else if (Array.isArray(res)) {
            this.fraudRules = res.map((item: any, index: number) => ({
              ...item,
              rowIndex: index + 1,
              isActive: item.isActive ? 'Active' : 'Inactive',
            }));
            this.totalSize = res.length;
          } else if (res?.data && Array.isArray(res.data)) {
            this.fraudRules = res.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: index + 1,
              isActive: item.isActive ? 'Active' : 'Inactive',
            }));
            this.totalSize = res.data.length;
          } else {
            this.fraudRules = [];
            this.totalSize = 0;

            if (res?.responseCode && res?.responseMessage) {
              this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
            }
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.fraudRules = [];
          this.totalSize = 0;
          this.alertService.showCommonAlertMessage(
            err?.error?.responseMessage || 'Error loading data',
            err?.error?.responseCode
          );
        },
      });
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.getList();
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event!);
        break;

      case 'filterRemove':
        if (event.filterKey === 'fromDate') {
          this.queryModel.fromDate = undefined;
          this.queryModel.toDate = undefined;
        } else if (event.filterKey) {
          (this.queryModel as any)[event.filterKey] = undefined;
        }
        this.advancedFilter?.removeFilter(event.filterKey!);
        this.queryModel.pageNumber = 0;
        this.getList();
        break;

      case 'clearFilters':
        this.queryModel = {
          pageNumber: 0,
          pageSize: this.queryModel.pageSize || 10,
        };
        this.advancedFilter?.resetFilters();
        break;

      case 'create':
        this.router.navigate(['create'], { relativeTo: this.activatedRoute });
        break;

      case 'action':
        if (event.action === 'view' && event.data) {
          this.showDetails(event.data);
        } else if (event.action === 'edit' && event.data) {
          this.router.navigate(['./edit', event.data.id], {
            relativeTo: this.activatedRoute,
          });
        }
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'ruleName',
          label: 'Rule Name',
          type: 'text',
          placeholder: 'Enter rule name',
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];

      this.initialFilterValues = {
        ruleName: this.queryModel.ruleName || null,
        dateRange:
          this.queryModel.fromDate && this.queryModel.toDate
            ? [new Date(this.queryModel.fromDate), new Date(this.queryModel.toDate)]
            : null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;

    this.queryModel.ruleName = filters['ruleName'] || undefined;
    this.queryModel.fromDate = filters['fromDate']
      ? new Date(filters['fromDate']).toISOString().split('T')[0]
      : undefined;
    this.queryModel.toDate = filters['toDate']
      ? new Date(filters['toDate']).toISOString().split('T')[0]
      : undefined;

    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = {
      pageNumber: 0,
      pageSize: this.queryModel.pageSize,
    };
    this.getList();
  }

  showDetails(fraudRule: any): void {
    this.selectedFraudRule = fraudRule;
    this.displayDialog = true;
  }

  getDetailsArray(): Array<{ label: string; value: any }> {
    if (!this.selectedFraudRule) return [];

    return [
      { label: 'Rule Name', value: this.selectedFraudRule.ruleName },
      { label: 'Description', value: this.selectedFraudRule.description },
      {
        label: 'User Type',
        value: this.getUserTypeName(this.selectedFraudRule.userType),
      },
      {
        label: 'Service Name',
        value: this.selectedFraudRule.transactionFeatureName,
      },
      {
        label: 'Transaction Count',
        value: this.selectedFraudRule.transactionCount || 'N/A',
      },
      {
        label: 'Transaction Volume',
        value: this.selectedFraudRule.transactionCount || 'N/A',
      },
      {
        label: 'Time Interval',
        value: this.selectedFraudRule.timeInterval
          ? `${this.selectedFraudRule.timeInterval} ${this.getTimeUnitName(
              this.selectedFraudRule.unitOfTime
            )}`
          : 'N/A',
      },
      {
        label: 'Start Date',
        value: this.formatDate(this.selectedFraudRule.startDate),
      },
      {
        label: 'End Date',
        value: this.formatDate(this.selectedFraudRule.endDate),
      },
      {
        label: 'Status',
        value: this.selectedFraudRule.isActive ? 'Active' : 'Inactive',
      },
      {
        label: 'Same Sender',
        value: this.selectedFraudRule.isSameSender ? 'Yes' : 'No',
      },
      {
        label: 'Same Receiver',
        value: this.selectedFraudRule.isSameReceiver ? 'Yes' : 'No',
      },
      {
        label: 'Same Amount',
        value: this.selectedFraudRule.isSameAmount ? 'Yes' : 'No',
      },
      {
        label: 'Is Ratio',
        value: this.selectedFraudRule.isRatio ? 'Yes' : 'No',
      },
    ];
  }

  private getUserTypeName(code: number): string {
    const userType = this.userTypes.find((type) => type.code === code);
    return userType ? userType.name : 'N/A';
  }

  private getTimeUnitName(value: number): string {
    const unit = this.timeUnits.find((unit) => unit.value === value);
    return unit ? unit.name : 'N/A';
  }

  private formatDate(date: string): string {
    return date ? new Date(date).toLocaleDateString() : 'N/A';
  }
}
