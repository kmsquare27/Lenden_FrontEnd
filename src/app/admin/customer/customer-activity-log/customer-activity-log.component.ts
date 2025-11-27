import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { format } from 'date-fns';
import { Subject, takeUntil } from 'rxjs';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterField,
  AdvancedFilterApplyEvent,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ICustomerActivityLogFilter } from '../customer.model';
import { CustomerService } from '../customer.service';

@Component({
  selector: 'app-customer-activity-log',
  templateUrl: './customer-activity-log.component.html',
  styleUrls: ['./customer-activity-log.component.scss'],
  standalone: false,
})
export class CustomerActivityLogComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: ICustomerActivityLogFilter = new ICustomerActivityLogFilter(0, 10);

  activityLogs: any[] = [];
  totalSize = 0;
  loading = false;
  exportLoading = false;
  exportDialogVisible = false;
  exportDateRange: Date[] | null = null;
  exportFilters: {
    userIdentity?: string;
    activityTypeCode?: string;
    activityStatusCode?: string;
  } = {};

  activityStatusList: any[] = [];
  activityTypeList: any[] = [];

  appliedFilters: { key: string; label: string; value: any }[] = [];
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  maxToDate: any = new Date();

  // Dynamic labels
  userIdentityLabel: string = 'Wallet No.';
  activityTypeLabel: string = 'Activity Type';
  activityStatusLabel: string = 'Activity Status';
  fromDateLabel: string = 'From Date';
  toDateLabel: string = 'To Date';

  filterRangeInDays: number = 7;

  // Detail view properties
  visible: boolean = false;
  request: any;
  response: any;
  metadata: any;
  requestTableData: any;
  responseTableData: any;
  metadataTableData: any;
  isRawDataReq = false;
  isRawDataRes = false;
  isRawDataMeta = false;
  error?: string;
  stringRequest: boolean = false;
  stringResponse: boolean = false;
  stringMetadata: boolean = false;

  $unsubscribe = new Subject<void>();

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private customerService: CustomerService
  ) {}

  ngOnInit() {
    this.initializeTableConfig();
    this.loadReportDefinition();
    this.getList();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'customer-activity-log-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
          sortable: false,
        },
        {
          field: 'userIdentity',
          header: 'Wallet No.',
          minWidth: '150px',
          filterable: false,
          copyable: true,
          truncate: true,
          truncateLength: 20,
        },
        {
          field: 'activityTypeName',
          header: 'Activity Name',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'activityStatus',
          header: 'Activity Status',
          minWidth: '150px',
          filterable: false,
          dataType: 'status',
          statusConfig: {
            map: {
              Initiate: { label: 'Initiate', severity: 'info', icon: 'pi pi-circle' },
              Success: { label: 'Success', severity: 'success', icon: 'pi pi-check-circle' },
              Pending: { label: 'Pending', severity: 'warn', icon: 'pi pi-clock' },
              Failed: { label: 'Failed', severity: 'danger', icon: 'pi pi-times-circle' },
            },
            defaultSeverity: 'secondary',
          },
        },
        {
          field: 'activityDate',
          header: 'Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
          timezone: 'Asia/Dhaka',
        },
      ],
      features: {
        export: true,
        filter: true,
        showFilterChips: true,
        rowHover: true,
        clickableRows: true,
        stripedRows: true,
      },
      actions: [
        {
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No activity logs found.',
      card: {
        enabled: true,
        title: "User's Activity Log",
      },
      labels: {
        export: 'Export',
      },
    };
  }

  private loadReportDefinition() {
    this.customerService
      .getDynamicReportAll('R-USER-ACTIVITY-LOG')
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res) => {
          const defs = Array.isArray(res?.data) ? res.data : [];
          const def = defs.find((d: any) => d.reportCode === 'R-USER-ACTIVITY-LOG');
          if (def?.dynamicParameterDtoList) {
            this.applyDynamicParameters(def.dynamicParameterDtoList);
          }
          if (def?.filterRangeInDays) {
            this.filterRangeInDays = def.filterRangeInDays;
          }
        },
        error: (err) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }

  private applyDynamicParameters(params: any[]) {
    const findParam = (key: string) => params.find((p) => p.parameterKey === key);

    const statusParam = findParam('status');
    if (statusParam?.hasDropdown && Array.isArray(statusParam.dropdownOptionDtoList)) {
      this.activityStatusList = statusParam.dropdownOptionDtoList.map((opt: any) => ({
        name: opt.displayText,
        value: opt.value,
      }));
    }
    if (statusParam?.parameterDisplayName) {
      this.activityStatusLabel = statusParam.parameterDisplayName;
    }

    const typeParam = findParam('activityType');
    if (typeParam?.hasDropdown && Array.isArray(typeParam.dropdownOptionDtoList)) {
      this.activityTypeList = typeParam.dropdownOptionDtoList.map((opt: any) => ({
        name: opt.displayText,
        value: opt.value,
      }));
    }
    if (typeParam?.parameterDisplayName) {
      this.activityTypeLabel = typeParam.parameterDisplayName;
    }

    const userParam = findParam('userIdentity');
    if (userParam?.parameterDisplayName) {
      this.userIdentityLabel = userParam.parameterDisplayName;
    }

    const fromParam = findParam('fromDate');
    if (fromParam?.parameterDisplayName) {
      this.fromDateLabel = fromParam.parameterDisplayName;
    }

    const toParam = findParam('toDate');
    if (toParam?.parameterDisplayName) {
      this.toDateLabel = toParam.parameterDisplayName;
    }
  }

  protected getList() {
    this.loading = true;
    this.customerService
      .activityLog(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.body?.data) {
            this.queryModel.pageNumber = res.body.data.currentPage;
            this.queryModel.pageSize = res.body.data.pageSize;
            this.totalSize = res.body.data.totalItems;
            this.activityLogs = res.body.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            }));
          }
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

      case 'export':
        this.openExportDialog();
        break;

      case 'action':
        if (event.action === 'view') {
          this.showRequest(event.data);
        }
        break;

      case 'rowClick':
        this.showRequest(event.data);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'userIdentity') this.queryModel.userIdentity = null;
          if (event.filterKey === 'activityTypeCode') this.queryModel.activityTypeCode = null;
          if (event.filterKey === 'activityStatusCode') this.queryModel.activityStatusCode = null;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = null;
            this.queryModel.toDate = null;
          }
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new ICustomerActivityLogFilter(0, 10);
        this.appliedFilters = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        break;
    }
  }

  toggleAdvancedFilter(event: any) {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'userIdentity',
          label: this.userIdentityLabel,
          type: 'text',
          placeholder: `Enter ${this.userIdentityLabel}`,
        },
        {
          key: 'activityTypeCode',
          label: this.activityTypeLabel,
          type: 'select',
          options: this.activityTypeList,
          optionLabel: 'name',
          optionValue: 'value',
        },
        {
          key: 'activityStatusCode',
          label: this.activityStatusLabel,
          type: 'select',
          options: this.activityStatusList,
          optionLabel: 'name',
          optionValue: 'value',
        },
        {
          key: 'fromDate',
          label: 'Date Range',
          type: 'dateRange',
          maxDate: new Date(),
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];
      this.initialFilterValues = {
        userIdentity: this.queryModel.userIdentity || null,
        activityTypeCode: this.queryModel.activityTypeCode || null,
        activityStatusCode: this.queryModel.activityStatusCode || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent) {
    const f = event.filters;
    const current = this.queryModel;
    this.queryModel = new ICustomerActivityLogFilter(current.pageNumber, current.pageSize);
    this.queryModel.userIdentity = f['userIdentity'] ?? null;
    this.queryModel.activityTypeCode = f['activityTypeCode'] ?? null;
    this.queryModel.activityStatusCode = f['activityStatusCode'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset() {
    this.queryModel = new ICustomerActivityLogFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }

  // Export dialog methods
  openExportDialog() {
    this.exportDialogVisible = true;
  }

  resetExportFilters() {
    this.exportDateRange = null;
    this.exportFilters = {};
  }

  confirmExport() {
    if (!this.exportDateRange || this.exportDateRange.length !== 2) {
      this.alertService.showCommonAlertMessage('Date range is required', 'VALIDATION');
      return;
    }

    const [start, end] = this.exportDateRange;
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > this.filterRangeInDays) {
      this.alertService.showErrorMessage(`Download request date range cannot exceed ${this.filterRangeInDays} days.`);
      return;
    }

    const payload: any = {
      reportCode: 'R-USER-ACTIVITY-LOG',
      fromDate: format(start, 'yyyy-MM-dd'),
      toDate: format(end, 'yyyy-MM-dd'),
    };

    if (this.exportFilters.userIdentity) {
      payload.userIdentity = this.exportFilters.userIdentity;
    }
    if (this.exportFilters.activityTypeCode) {
      payload.activityType = this.exportFilters.activityTypeCode;
    }
    if (this.exportFilters.activityStatusCode) {
      payload.status = this.exportFilters.activityStatusCode;
    }

    this.exportLoading = true;
    this.customerService
      .generateDynamicReport(payload)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res) => {
          this.exportLoading = false;
          if (res?.responseCode === 'S100000' || res?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showSuccessMessage(res.responseMessage || 'Report generation requested successfully');
          } else {
            this.alertService.showCommonAlertMessage(
              res?.responseMessage || 'Failed to request report generation',
              res?.responseCode
            );
          }
          this.exportDialogVisible = false;
          this.resetExportFilters();
        },
        error: () => {
          this.exportLoading = false;
        },
      });
  }

  // Detail view methods
  showRequest(activityLog: any) {
    this.stringRequest = false;
    this.stringResponse = false;
    this.stringMetadata = false;

    if (!activityLog.request.trim().startsWith('{')) {
      this.stringRequest = true;
      this.request = activityLog.request;
    } else {
      this.request = JSON.parse(activityLog.request);
      this.requestTableData = Object.keys(this.request).map((key) => ({
        key,
        value: this.request[key],
      }));
    }

    if (!activityLog.response.trim().startsWith('{')) {
      this.stringResponse = true;
      this.response = activityLog.response;
    } else {
      this.response = JSON.parse(activityLog.response);
      this.responseTableData = Object.keys(this.response).map((key) => ({
        key,
        value: this.response[key],
      }));
    }

    if (activityLog.metaData) {
      if (!activityLog.metaData.trim().startsWith('{')) {
        this.stringMetadata = true;
        this.metadata = activityLog.metaData;
      } else {
        this.metadata = JSON.parse(activityLog.metaData);
        this.metadataTableData = Object.keys(this.metadata).map((key) => ({
          key,
          value: this.metadata[key],
        }));
      }
    } else {
      this.metadata = null;
      this.metadataTableData = null;
    }

    this.error = activityLog.error;
    this.visible = true;
  }

  toggleViewReq() {
    this.isRawDataReq = !this.isRawDataReq;
  }

  toggleViewRes() {
    this.isRawDataRes = !this.isRawDataRes;
  }

  toggleViewMeta() {
    this.isRawDataMeta = !this.isRawDataMeta;
  }

  toggleReq() {
    if (!this.visible) {
      this.isRawDataReq = false;
      this.request = null;
      this.requestTableData = null;

      this.isRawDataRes = false;
      this.responseTableData = null;
      this.response = null;

      this.isRawDataMeta = false;
      this.metadata = null;
      this.metadataTableData = null;
    }
  }
}
