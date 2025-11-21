import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DynamicDialogService } from 'src/app/shared/services/dynamic-dialog.service';

import { IMakerCheckerRequest, IMakerCheckerRequestFilter } from '../maker-checker-request';
import { MakerCheckerRequestDetailsComponent } from '../maker-checker-request-details/maker-checker-request-details.component';

@Component({
  selector: 'app-maker-checker-request-list',
  templateUrl: './maker-checker-request-list.component.html',
  styleUrls: ['./maker-checker-request-list.component.scss'],

  standalone: false,
})
export class MakerCheckerRequestListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'maker-checker-table',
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
          minWidth: '150px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'createdBy',
          header: 'Created By (Username)',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'createdByName',
          header: 'Created By (Full Name)',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'remarks',
          header: 'Remarks',
          minWidth: '220px',
          dataType: 'long-text',
          remarksThreshold: 15,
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
      emptyMessage: 'No maker checker requests found.',
      card: {
        enabled: true,
        title: 'Maker Checker Requests',
      },
    };
  }

  queryModel: IMakerCheckerRequestFilter = new IMakerCheckerRequestFilter(0, 10);
  requestList: IMakerCheckerRequest[] = [];
  totalSize = 0;
  loading = false;
  ref?: DynamicDialogRef;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private dialogService: DynamicDialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getList();
  }

  getList(): void {
    this.loading = true;
    this.tempRequestService
      .query(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.requestList = (res.data.data ?? []).map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
          }));
          this.loading = false;
        },
        error: (err: any) => {
          // this.alertService.showErrorMessage(err);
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
        this.showDetails(event.data);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          if (event.filterKey === 'featureCode') this.queryModel.featureCode = null;
          if (event.filterKey === 'createdBy') this.queryModel.createdBy = null;
          if (event.filterKey === 'fromDate') this.queryModel.fromDate = null;
          if (event.filterKey === 'toDate') this.queryModel.toDate = null;
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new IMakerCheckerRequestFilter(0, 10);
        // Clear chips displayed by the reusable table
        this.appliedFilters = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: getList() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'featureCode', label: 'Feature Name', type: 'text', placeholder: 'Feature Name' },
        { key: 'createdBy', label: 'Created By', type: 'text', placeholder: 'Created By' },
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

    // Build applied filters for display
    this.appliedFilters = [];
    if (f['featureCode']) {
      this.appliedFilters.push({
        key: 'featureCode',
        label: 'Feature Code',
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
    // Clear chips when reset originates from Advanced Filter
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }

  // showRemarksDialog(remarks: string): void {
  //   this.ref = this.dialogService.open(RemarksDetailsComponent, {
  //     data: { remarks },
  //     header: 'Remarks',
  //     width: '50%',
  //     contentStyle: { overflow: 'auto' },
  //     baseZIndex: 10000,
  //     maximizable: true,
  //   });
  // }

  handleRowAction(actionId: string, rowData: any): void {
    if (actionId === 'approve' || actionId === 'reject') {
      this.confirmationService.confirm({
        message: `Are you sure that you want to ${actionId === 'approve' ? 'Approve' : 'Reject'}?`,
        header: 'Update Status',
        icon: 'pi pi-exclamation-triangle',
        accept: () => {
          this.tempRequestService.checkRequest(rowData.id, actionId === 'approve' ? 1 : 0).subscribe({
            next: (res) => {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
              this.getList();
            },
            error: (err) => {
              this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
            },
          });
        },
        reject: () => {
          this.alertService.showWarningMessage();
        },
      });
    } else if (actionId === 'details') {
      this.showDetails(rowData);
    }
    // else if (actionId === 'remarks') {
    //   this.showRemarksDialog(rowData.remarks);
    // }
  }

  showDetails(details: any): void {
    const isMobile = window.innerWidth <= 768;
    this.ref = this.dialogService.open(MakerCheckerRequestDetailsComponent, {
      data: details,
      header: details.featureCode,
      width: isMobile ? '70%' : '40%',
      maximizable: true,
    });
    this.ref.onClose.subscribe(() => {
      if (this.tempRequestService.checkStatusUpdated()) {
        this.getList();
      }
    });
  }

  ngOnDestroy(): void {
    if (this.ref) {
      this.ref.close();
    }
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
