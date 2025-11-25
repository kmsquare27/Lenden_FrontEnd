import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { EMONEY_STATUS, formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';

import { IEmoneyRequestFilter } from '../../emoney/emoney.model';
import { EmoneyService } from '../../emoney/emoney.service';

@Component({
  selector: 'app-distributor-payout-pending-list',
  templateUrl: './payout-pending-request-list.component.html',
  styleUrls: ['./payout-pending-request-list.component.scss'],
  standalone: false,
})
export class DistributorPayoutRequestPendingListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, 10);
  requestList: any[] = [];
  totalSize = 0;
  loading = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  emoneyStatus = EMONEY_STATUS;
  comments: any;
  currentRequestData: any;
  approveDialogVisible = false;
  rejectDialogVisible = false;
  ref?: DynamicDialogRef;

  private unsubscribe$ = new Subject<void>();

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private emoneyService: EmoneyService,
    private confirmationDialogService: ConfirmationDialogService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getList();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'distributor-payout-pending-requests-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'tnxRefNo',
          header: 'Trx Ref.',
          minWidth: '150px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'fromAccountNumber',
          header: 'From A/C',
          minWidth: '150px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'toAccountNumber',
          header: 'To A/C',
          minWidth: '150px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'merchantName',
          header: 'Merchant Name',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'portalIdentity',
          header: 'Initiator',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'purposeList',
          header: 'Purpose',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'amount',
          header: 'Amount',
          width: '150px',
          dataType: 'number',
          filterable: false,
        },
        {
          field: 'bankName',
          header: 'Bank',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'branchName',
          header: 'Branch',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'accountName',
          header: 'A/C Name',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'routingNumber',
          header: 'Routing No.',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'depositeDate',
          header: 'Deposit Date',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'updatedBy',
          header: 'Checker',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'approvedDate',
          header: 'Approved Date',
          minWidth: '150px',
          dataType: 'date',
          dateDisplayMode: 'date-only',
          filterable: false,
        },
        {
          field: 'userIdentity',
          header: 'User Identity',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'statusLabel',
          header: 'Status',
          minWidth: '120px',
          filterable: false,
        },
        {
          field: 'remarks',
          header: 'Remarks',
          minWidth: '200px',
          dataType: 'long-text',
          remarksThreshold: 20,
          remarksShowEllipsis: true,
          remarksButtonLabel: '',
          remarksPopoverTitle: 'Remarks',
          remarksButtonConfig: { severity: 'secondary', link: true },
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
      emptyMessage: 'No distributor payout pending requests found.',
      card: {
        enabled: true,
        title: 'Distributor Payout Requests Pending Approval',
      },
    };
  }

  getList(): void {
    this.loading = true;
    this.queryModel.userType = 4;
    this.emoneyService
      .queryCheckerPayout(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.requestList = (res.body.data.data ?? []).map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            statusLabel: this.getEmoneyStatus(item.status),
          }));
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
        this.router.navigate(['/admin/distributor/payout/details'], {
          state: { selectedRequest: event.data },
        });
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          if (event.filterKey === 'bankName') this.queryModel.bankName = null;
          if (event.filterKey === 'userIdentity') this.queryModel.userIdentity = null;
          if (event.filterKey === 'fromDate') this.queryModel.fromDate = null;
          if (event.filterKey === 'toDate') this.queryModel.toDate = null;
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.appliedFilters = [];
        this.queryModel = new IEmoneyRequestFilter(0, 10);
        this.getList();
        break;
    }
  }

  handleRowAction(actionId: string, rowData: any): void {
    if (actionId === 'approve') {
      this.currentRequestData = rowData;
      this.approveDialogVisible = true;
    } else if (actionId === 'reject') {
      this.currentRequestData = rowData;
      this.rejectDialogVisible = true;
    } else if (actionId === 'details') {
      this.router.navigate(['/admin/distributor/payout/details'], {
        state: { selectedRequest: rowData },
      });
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'bankName', label: 'Bank Name', type: 'text', placeholder: 'Enter Bank Name' },
        { key: 'userIdentity', label: 'User Identity', type: 'text', placeholder: 'Enter User Identity' },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
          dateFormat: 'YYYY-MM-DD',
        },
      ];

      this.initialFilterValues = {
        bankName: this.queryModel.bankName || null,
        userIdentity: this.queryModel.userIdentity || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.bankName = f['bankName'] ?? null;
    this.queryModel.userIdentity = f['userIdentity'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;

    // Build applied filters for display
    this.appliedFilters = [];
    if (f['bankName']) {
      this.appliedFilters.push({
        key: 'bankName',
        label: 'Bank Name',
        value: f['bankName'],
      });
    }
    if (f['userIdentity']) {
      this.appliedFilters.push({
        key: 'userIdentity',
        label: 'User Identity',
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
    this.queryModel = new IEmoneyRequestFilter(0, 10);
    this.appliedFilters = [];
    this.getList();
  }

  updateStatus(id: any, status: any) {
    const payload = {
      id,
      status,
      comments: this.comments,
    };
    const type = status === 4 ? 'Approve' : 'Reject';
    this.confirmationDialogService.confirm({
      message: `Are you sure that you want to ${type}?`,
      header: 'Update Status',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.emoneyService.updatePayoutStatus(payload).subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = 10;
            this.approveDialogVisible = false;
            this.rejectDialogVisible = false;
            this.comments = '';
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
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  ngOnDestroy(): void {
    if (this.ref) {
      this.ref.close();
    }
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
