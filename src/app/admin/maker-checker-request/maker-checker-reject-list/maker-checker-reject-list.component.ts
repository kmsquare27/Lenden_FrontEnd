import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { addDays, isAfter } from 'date-fns';
import { ConfirmationService } from 'primeng/api';
import { Subject, takeUntil } from 'rxjs';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DynamicDialogService } from 'src/app/shared/services/dynamic-dialog.service';

import { IMakerCheckerRequest, IMakerCheckerRequestFilter } from '../maker-checker-request';
import { MakerCheckerRequestDetailsComponent } from '../maker-checker-request-details/maker-checker-request-details.component';

@Component({
  selector: 'app-maker-checker-reject-list',
  templateUrl: './maker-checker-reject-list.component.html',
  styleUrls: ['./maker-checker-reject-list.component.scss'],
  standalone: false,
})
export class MakerCheckerRejectListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: IMakerCheckerRequestFilter = new IMakerCheckerRequestFilter(0, 10);
  requestList: IMakerCheckerRequest[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter configuration
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  // Memory leak prevention
  private $unsubscribe = new Subject<void>();

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private tempRequestService: TempRequestService,
    public dynamicDialogService: DynamicDialogService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getList();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'maker-checker-reject-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'featureCode',
          header: 'Feature Name',
          minWidth: '180px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'createdBy',
          header: 'Created By (Username)',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'createdByName',
          header: 'Created By (Full Name)',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'updatedBy',
          header: 'Rejected By',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'remarks',
          header: 'Remarks',
          minWidth: '220px',
          dataType: 'long-text',
          remarksThreshold: 20,
          remarksShowEllipsis: true,
          remarksButtonLabel: '',
          remarksPopoverTitle: 'Remarks',
          remarksButtonConfig: { severity: 'secondary', link: true },
          filterable: false,
        },
        {
          field: 'createdDate',
          header: 'Created At',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
      ],
      features: {
        filter: true,
        rowHover: true,
        clickableRows: true,
      },
      actions: [
        {
          id: 'details',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No rejected requests found.',
      card: {
        enabled: true,
        title: 'All Rejected Actions',
      },
    };
  }

  protected getList(): void {
    this.loading = true;

    this.tempRequestService
      .queryRejectList(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === 'S100000') {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.requestList = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              remarksDetails: item.remarks,
            }));
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          }
          this.loading = false;
        },
        error: () => {
          this.loading = false;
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
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        this.handleAction(event.action!, event.data);
        break;

      case 'rowClick':
        this.showDetails(event.data);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.onFilterRemove(event.filterKey);
        }
        break;

      case 'clearFilters':
        this.onClearAllFilters();
        break;
    }
  }

  handleAction(actionId: string, rowData: any): void {
    if (actionId === 'details') {
      this.showDetails(rowData);
    }
  }

  setMaxToDate(event?: any) {
    const value = this.queryModel.fromDate;
    if (event) {
      this.queryModel.toDate = null;
    }

    if (!value) {
      return;
    }

    if (isAfter(value, new Date())) {
      this.queryModel.toDate = new Date();
    }

    // this.maxToDate = new Date();
    // this.minToDate = new Date(value);
  }

  resetCalenders() {
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    // this.maxToDate = new Date();
    // this.minToDate = new Date();
  }

  setDays(dayCount: number) {
    const today = new Date();
    const startDate = addDays(today, -dayCount);
    this.queryModel.fromDate = startDate;
    this.queryModel.toDate = today;
    this.setMaxToDate();
  }

  protected loadData(event: any) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'featureCode',
          label: 'Feature Name',
          type: 'text',
          placeholder: 'Enter feature name',
        },
        {
          key: 'createdBy',
          label: 'Created By',
          type: 'text',
          placeholder: 'Enter username',
        },
        // Single date range controls both fromDate + toDate via rangeKeys
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
          dateFormat: 'YYYY-MM-DD',
        },
      ];

      this.initialFilterValues = {
        featureCode: this.queryModel.featureCode || null,
        createdBy: this.queryModel.createdBy || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;

    this.queryModel.featureCode = f['featureCode'] ?? null;
    this.queryModel.createdBy = f['createdBy'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;

    // Build applied filters
    this.appliedFilters = [];

    if (f['featureCode']) {
      this.appliedFilters.push({
        key: 'featureCode',
        label: 'Feature Name',
        value: f['featureCode'],
      });
    }

    if (f['createdBy']) {
      this.appliedFilters.push({
        key: 'createdBy',
        label: 'Created By',
        value: f['createdBy'],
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
    this.queryModel = new IMakerCheckerRequestFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }

  onFilterRemove(filterKey: string): void {
    this.appliedFilters = this.appliedFilters.filter((f) => f.key !== filterKey);
    this.clearFilterFromQuery(filterKey);
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onClearAllFilters(): void {
    this.queryModel = new IMakerCheckerRequestFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    // Note: getList() will be called automatically by lazy load event from table.clear()
  }

  private clearFilterFromQuery(key: string): void {
    switch (key) {
      case 'featureCode':
        this.queryModel.featureCode = null;
        break;
      case 'createdBy':
        this.queryModel.createdBy = null;
        break;
      case 'fromDate':
        this.queryModel.fromDate = null;
        break;
      case 'toDate':
        this.queryModel.toDate = null;
        break;
    }
  }

  showDetails(details: any): void {
    const parseObj = JSON.parse(details.displayData);
    if (parseObj?.startDate) {
      parseObj.startDate = this.convertTo12HourFormat(parseObj.startDate);
    }
    if (parseObj?.endDate) {
      parseObj.endDate = this.convertTo12HourFormat(parseObj.endDate);
    }
    details.displayData = JSON.stringify(parseObj);

    const isMobile = window.innerWidth <= 768;

    const ref = this.dynamicDialogService.open(MakerCheckerRequestDetailsComponent, {
      data: {
        ...details,
        fromShowDetails: true,
      },
      header: details.featureCode,
      width: isMobile ? '95%' : '50%',
    });

    ref.onClose.pipe(takeUntil(this.$unsubscribe)).subscribe();
  }

  convertTo12HourFormat(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleString('en-US', { hour12: true });
  }
}
