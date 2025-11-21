import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { Subject, takeUntil } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { ICounterFilter } from '../counter-management.model';
import { CounterService } from '../counter-management.service';

@Component({
  selector: 'app-pending-counter-list',
  templateUrl: './pending-counter-list.component.html',
  styleUrls: ['./pending-counter-list.component.scss'],
  standalone: false,
})
export class PendingCounterListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: ICounterFilter = new ICounterFilter(0, 10);
  requestList: any[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];
  $unsubscribe = new Subject<void>();

  // Dialog states
  approveDialogVisible = false;
  rejectDialogVisible = false;
  infoDialogVisible = false;
  currentRequestData: any;
  approveComments = '';
  rejectComments = '';

  private resourceUrl: string;

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private counterService: CounterService,
    private http: HttpClient,
    private applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('merchant-bulk-disbursement/counter-portal');
  }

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
      tableId: 'pending-counter-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'userName',
          header: 'User Name',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'merchantIdentity',
          header: 'Merchant Identity',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'email',
          header: 'Email',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'mobileNo',
          header: 'Mobile No',
          minWidth: '150px',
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
        export: false,
        filter: true,
        showFilterChips: true,
        rowHover: true,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
      },
      actions: [
        {
          id: 'approve',
          label: 'Approve',
          icon: 'pi pi-check',
          severity: 'success',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'reject',
          label: 'Reject',
          icon: 'pi pi-times',
          severity: 'danger',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'info',
          label: 'Info',
          icon: 'pi pi-info-circle',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No pending counter requests found.',
      card: {
        enabled: true,
        title: 'All Initiated Counter Requests',
      },
    };
  }

  protected getList() {
    this.loading = true;
    // Build query string manually since service doesn't use it properly
    const queryStr = this.commonService.toQueryString(this.queryModel);
    const url = queryStr ? `${this.resourceUrl}/account/temp/all?${queryStr}` : `${this.resourceUrl}/account/temp/all`;

    this.http
      .get(url)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL || res.data) {
            const responseData = res.data || res.body?.data;
            this.queryModel.pageNumber = responseData.currentPage - 1;
            this.queryModel.pageSize = responseData.pageSize;
            this.totalSize = responseData.totalItems;
            // Transform data
            this.requestList = responseData.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            }));
          } else {
            const responseCode = res.responseCode || res.body?.responseCode;
            const responseMessage =
              res.responseMessage || res.body?.responseMessage || 'Failed to load pending counters';
            this.alertService.showAlertMessage(responseCode, responseMessage);
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Failed to load pending counters',
            err.error?.responseCode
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
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'approve') {
          this.openApproveDialog(event.data);
        } else if (event.action === 'reject') {
          this.openRejectDialog(event.data);
        } else if (event.action === 'info') {
          this.openInfoDialog(event.data);
        }
        break;

      case 'rowClick':
        this.openInfoDialog(event.data);
        break;

      case 'filterRemove':
        if (event.filterKey) {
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
        this.queryModel = new ICounterFilter(0, 10);
        this.appliedFilters = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: getList() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  // Advanced filter toggle
  toggleAdvancedFilter(event: any) {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'fromDate',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];
      this.initialFilterValues = {
        fromDate: this.queryModel.fromDate || null,
        toDate: this.queryModel.toDate || null,
      };
    }
    this.advancedFilter.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;

    // Apply filters to query model
    this.queryModel.fromDate = filters['fromDate'] || null;
    this.queryModel.toDate = filters['toDate'] || null;

    // Format dates if needed
    if (this.queryModel.fromDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate).toISOString().split('T')[0];
    }
    if (this.queryModel.toDate) {
      this.queryModel.toDate = new Date(this.queryModel.toDate).toISOString().split('T')[0];
    }

    // Reset pagination
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new ICounterFilter(0, 10);
    this.initialFilterValues = {};
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }

  openApproveDialog(request: any) {
    this.currentRequestData = request;
    this.approveComments = '';
    this.approveDialogVisible = true;
  }

  openRejectDialog(request: any) {
    this.currentRequestData = request;
    this.rejectComments = '';
    this.rejectDialogVisible = true;
  }

  openInfoDialog(request: any) {
    this.currentRequestData = request;
    this.infoDialogVisible = true;
  }

  updateStatus(status: number) {
    const payload = {
      id: this.currentRequestData.id,
      status,
    };
    const type = status === 1 ? 'Approve' : 'Reject';
    const comments = status === 1 ? this.approveComments : this.rejectComments;

    this.confirmationService.confirm({
      message: `Are you sure that you want to ${type}?`,
      header: 'Update Status',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: status === 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass: status !== 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.counterService
          .counterApproveReject(payload)
          .pipe(takeUntil(this.$unsubscribe))
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body?.responseMessage || res.responseMessage,
                res.body?.responseCode || res.responseCode
              );
              this.approveDialogVisible = false;
              this.rejectDialogVisible = false;
              this.queryModel.pageNumber = 0;
              this.getList();
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(
                err.error?.responseMessage || 'Failed to update status',
                err.error?.responseCode
              );
            },
          });
      },
      reject: () => {
        this.alertService.showWarningMessage();
      },
    });
  }

  onApprove() {
    this.updateStatus(1);
  }

  onReject() {
    this.updateStatus(2);
  }
}
