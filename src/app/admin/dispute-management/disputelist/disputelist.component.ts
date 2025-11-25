import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { saveAs } from 'file-saver';
import { Subject, takeUntil } from 'rxjs';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ComplainFilter } from '../dispute-management.model';
import { DisputeService } from '../dispute.service';

@Component({
  selector: 'app-dispute-list',
  templateUrl: './disputelist.component.html',
  styleUrls: ['./disputelist.component.scss'],
  standalone: false,
})
export class DisputeListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: ComplainFilter = new ComplainFilter(0, 10);
  disputeList: any[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  $unsubscribe = new Subject<void>();

  // Conditional button visibility
  showRaiseButton = false;
  statusOptions: { label: string; value: string }[] = [];

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private disputeService: DisputeService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.checkRaiseButtonVisibility();
    this.loadDisputes();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'dispute-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'complainRefNo',
          header: 'Complaint ID',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
        },
        {
          field: 'userIdentity',
          header: 'User Identity',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'transactionRefNo',
          header: 'Transaction Ref No',
          minWidth: '180px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
        },
        {
          field: 'transactionFeatureName',
          header: 'Type',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'complainDetails',
          header: 'Description',
          minWidth: '220px',
          dataType: 'long-text',
          remarksThreshold: 15,
          remarksShowEllipsis: true,
          remarksButtonLabel: '',
          remarksPopoverTitle: 'Description',
          remarksButtonConfig: { severity: 'secondary', link: true },
          filterable: false,
        },
        {
          field: 'statusLabel',
          header: 'Status',
          minWidth: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            Initiated: 'info',
            Pending: 'warn',
            Resolved: 'success',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'elapsedTime',
          header: 'Elapsed Time',
          minWidth: '250px',
          filterable: false,
        },
        {
          field: 'createdDate',
          header: 'Created Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
      ],
      features: {
        export: true,
        filter: true,
        showFilterChips: true,
        create: this.showRaiseButton,
        rowHover: true,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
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
      dataKey: 'complainRefNo',
      lazy: true,
      emptyMessage: 'No disputes found.',
      card: {
        enabled: true,
        title: 'Complaint List',
      },
    };
  }

  private checkRaiseButtonVisibility(): void {
    this.disputeService
      .fetchAccount()
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (response) => {
          if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const roles = response.data.roleList || [];
            const hasCustomerCareRole = roles.some((role) => {
              const name = role.roleName?.toLowerCase().trim();
              return name === 'customer-care';
            });

            this.showRaiseButton = hasCustomerCareRole;
            this.statusOptions = [
              { label: 'Initiated', value: '0' },
              { label: 'Pending', value: '1' },
              { label: 'Resolved', value: '2' },
            ];

            // Update table config to reflect button visibility
            if (this.tableConfig.features) {
              this.tableConfig.features.create = this.showRaiseButton;
            }
          } else {
            this.alertService.showCommonAlertMessage('Failed to fetch user roles');
          }
        },
        error: (_error) => {
          this.alertService.showCommonAlertMessage('Error fetching user roles');
        },
      });
  }

  protected loadDisputes(): void {
    this.loading = true;
    this.disputeService
      .getDisputes(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          // Handle both response structures (with responseCode or direct body)
          const responseData = res.body?.data || res.data?.data || res.body || res.data || [];
          const responseCode = res.responseCode || res.body?.responseCode;

          if (responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL || !responseCode) {
            // Check if paginated response
            if (res.data?.currentPage !== undefined) {
              // Don't overwrite queryModel.pageNumber - it's already 0-based from getPaginationQuery
              // Only update pageSize and totalSize from response
              this.queryModel.pageSize = res.data.pageSize;
              this.totalSize = res.data.totalItems;
              // Transform data - use queryModel.pageNumber which is already 0-based
              this.disputeList = res.data.data.map((item: any, index: number) => ({
                ...item,
                rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
                statusLabel: this.getStatusText(item.complainStatus),
                elapsedTime: this.getElapsedTimeDisplay(item.createdDate),
              }));
            } else if (res.body?.data?.currentPage !== undefined) {
              // Don't overwrite queryModel.pageNumber - it's already 0-based from getPaginationQuery
              // Only update pageSize and totalSize from response
              this.queryModel.pageSize = res.body.data.pageSize;
              this.totalSize = res.body.data.totalItems;
              // Transform data - use queryModel.pageNumber which is already 0-based
              this.disputeList = res.body.data.data.map((item: any, index: number) => ({
                ...item,
                rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
                statusLabel: this.getStatusText(item.complainStatus),
                elapsedTime: this.getElapsedTimeDisplay(item.createdDate),
              }));
            } else {
              // Non-paginated response - all data returned
              const allData = Array.isArray(responseData) ? responseData : [];
              this.totalSize = allData.length;
              // Apply client-side pagination
              const startIndex = this.queryModel.pageNumber * this.queryModel.pageSize;
              const endIndex = startIndex + this.queryModel.pageSize;
              const paginatedData = allData.slice(startIndex, endIndex);

              // Transform data
              this.disputeList = paginatedData.map((item: any, index: number) => ({
                ...item,
                rowIndex: startIndex + index + 1,
                statusLabel: this.getStatusText(item.complainStatus),
                elapsedTime: this.getElapsedTimeDisplay(item.createdDate),
              }));
            }
          } else {
            this.alertService.showAlertMessage(responseCode, res.responseMessage || res.body?.responseMessage);
          }
        },
        error: (_err: any) => {
          this.alertService.showCommonAlertMessage(
            _err.error?.responseMessage || 'Error loading disputes',
            _err.error?.responseCode
          );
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
        this.loadDisputes();
        break;
      }

      case 'create':
        this.router.navigate(['/admin/complain/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'export':
        this.exportDisputes();
        break;

      case 'action':
        if (event.action === 'view') {
          this.router.navigate(['/admin/complain/dispute-details', event.data.complainRefNo], {
            state: { disputeData: event.data },
          });
        }
        break;

      case 'rowClick':
        this.router.navigate(['/admin/complain/dispute-details', event.data.complainRefNo], {
          state: { disputeData: event.data },
        });
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'complainRefNo') this.queryModel.complainRefNo = null;
          if (event.filterKey === 'transactionRefNo') this.queryModel.transactionRefNo = null;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = null;
            this.queryModel.toDate = null;
          }
          if (event.filterKey === 'complainStatus') this.queryModel.complainStatus = null;
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.loadDisputes();
        }
        break;

      case 'clearFilters':
        this.queryModel = new ComplainFilter(0, 10);
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: loadDisputes() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  // Advanced filter toggle
  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'complainRefNo',
          label: 'Complaint ID',
          type: 'text',
          placeholder: 'Filter By Complaint ID',
        },
        {
          key: 'transactionRefNo',
          label: 'Transaction Reference No',
          type: 'text',
          placeholder: 'Filter By Transaction Reference No',
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
        {
          key: 'complainStatus',
          label: 'Status',
          type: 'select',
          options:
            this.statusOptions.length > 0
              ? this.statusOptions
              : [
                  { label: 'Initiated', value: '0' },
                  { label: 'Pending', value: '1' },
                  { label: 'Resolved', value: '2' },
                ],
        },
      ];
      this.initialFilterValues = {
        complainRefNo: this.queryModel.complainRefNo || null,
        transactionRefNo: this.queryModel.transactionRefNo || null,
        dateRange:
          this.queryModel.fromDate && this.queryModel.toDate
            ? [new Date(this.queryModel.fromDate), new Date(this.queryModel.toDate)]
            : null,
        complainStatus: this.queryModel.complainStatus || null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    const current = this.queryModel;
    this.queryModel = new ComplainFilter(current.pageNumber, current.pageSize);
    this.queryModel.complainRefNo = f['complainRefNo'] ?? null;
    this.queryModel.transactionRefNo = f['transactionRefNo'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.complainStatus = f['complainStatus'] ?? null;
    this.queryModel.pageNumber = 0;
    this.loadDisputes();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new ComplainFilter(0, 10);
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.loadDisputes();
  }

  exportDisputes(): void {
    const params: any = {};

    if (this.queryModel.complainRefNo) {
      params.complainRefNo = this.queryModel.complainRefNo;
    }
    if (this.queryModel.transactionRefNo) {
      params.transactionRefNo = this.queryModel.transactionRefNo;
    }
    if (this.queryModel.fromDate) {
      params.fromDate =
        typeof this.queryModel.fromDate === 'string'
          ? this.queryModel.fromDate
          : this.commonService.formatDate(new Date(this.queryModel.fromDate));
    }
    if (this.queryModel.toDate) {
      params.toDate =
        typeof this.queryModel.toDate === 'string'
          ? this.queryModel.toDate
          : this.commonService.formatDate(new Date(this.queryModel.toDate));
    }
    if (this.queryModel.complainStatus) {
      params.complainStatus = this.queryModel.complainStatus;
    }

    this.disputeService
      .exportDisputes(params)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (blob) => {
          saveAs(blob, 'Complain List Report.xlsx');
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Export failed',
            err.error?.responseCode
          );
        },
      });
  }

  getStatusText(status: number): string {
    switch (status) {
      case 0:
        return 'Initiated';
      case 1:
        return 'Pending';
      case 2:
        return 'Resolved';
      default:
        return 'Unknown';
    }
  }

  getElapsedTimeDisplay(createdDate: string | Date): string {
    const created = new Date(createdDate);
    const now = new Date();
    const diffInMs = now.getTime() - created.getTime();
    const diffInSeconds = Math.floor(diffInMs / 1000);
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const remainingHours = diffInHours % 24;
    const remainingMinutes = diffInMinutes % 60;

    const parts = [];

    if (diffInDays > 0) {
      parts.push(`${diffInDays} day${diffInDays !== 1 ? 's' : ''}`);
    }

    if (remainingHours > 0) {
      parts.push(`${remainingHours} hr${remainingHours !== 1 ? 's' : ''}`);
    }

    if (remainingMinutes > 0 || (diffInDays === 0 && diffInHours === 0)) {
      parts.push(`${remainingMinutes} min${remainingMinutes !== 1 ? 's' : ''}`);
    }
    if (diffInSeconds < 60) {
      return 'Just now';
    }

    return parts.join(' ');
  }
}
