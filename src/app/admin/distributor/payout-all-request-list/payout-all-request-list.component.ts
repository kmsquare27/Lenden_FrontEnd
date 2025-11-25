import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import saveAs from 'file-saver';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
  getOnlyStatusList,
} from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { IEmoneyRequestFilter } from '../../emoney/emoney.model';
import { EmoneyService } from '../../emoney/emoney.service';

@Component({
  selector: 'app-payout-all-request-list',
  templateUrl: './payout-all-request-list.component.html',
  styleUrls: ['./payout-all-request-list.component.scss'],
  standalone: false,
})
export class PayoutAllRequestListComponent implements OnInit, OnDestroy {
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
  ref?: DynamicDialogRef;

  private unsubscribe$ = new Subject<void>();

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private emoneyService: EmoneyService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getList();
    // this.emoneyStatus = getOnlyStatusList(true);
  }

  ngOnDestroy(): void {
    if (this.ref) {
      this.ref.close();
    }
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'distributor-payout-all-requests-table',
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
          field: 'userName',
          header: 'Distributor Name',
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
          field: 'approvedBy',
          header: 'Checker',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'approvedBy',
          header: 'Approver',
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
          field: 'withdrawalDate',
          header: 'Withdrawal Date',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'transactionNumber',
          header: 'Transaction No.',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'referenceNo',
          header: 'Reference No.',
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
          field: 'checkerComments',
          header: 'Comments (Approver)',
          minWidth: '200px',
          dataType: 'long-text',
          remarksThreshold: 20,
          remarksShowEllipsis: true,
          remarksButtonLabel: '',
          remarksPopoverTitle: 'Comments',
          remarksButtonConfig: { severity: 'secondary', link: true },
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
        export: true,
        create: true,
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
      emptyMessage: 'No distributor payout requests found.',
      card: {
        enabled: true,
        title: 'Distributor Payout Requests',
      },
    };
  }

  getList(): void {
    this.loading = true;
    this.queryModel.userType = 4;
    this.emoneyService
      .queryPayoutAll(this.queryModel)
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

      case 'export':
        this.exportReport();
        break;

      case 'create':
        this.router.navigate(['/admin/distributor/payout/request']);
        break;

      case 'action':
        if (event.action === 'details') {
          this.router.navigate(['/admin/distributor/payout/details'], {
            state: { selectedRequest: event.data },
          });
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

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'bankName', label: 'Bank Name', type: 'text', placeholder: 'Enter Bank Name' },
        { key: 'userIdentity', label: 'User Identity', type: 'text', placeholder: 'Enter User Identity' },
      ];

      this.initialFilterValues = {
        bankName: this.queryModel.bankName || null,
        userIdentity: this.queryModel.userIdentity || null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.bankName = f['bankName'] ?? null;
    this.queryModel.userIdentity = f['userIdentity'] ?? null;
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

    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IEmoneyRequestFilter(0, 10);
    this.appliedFilters = [];
    this.getList();
  }

  isFilterEmpty(): boolean {
    return !(
      this.queryModel.bankName ||
      this.queryModel.userIdentity ||
      this.queryModel.tnxRefNo ||
      this.queryModel.fromAccountNumber ||
      this.queryModel.routingNumber ||
      this.queryModel.amount ||
      this.queryModel.status ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    );
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el: any) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return (EMONEY_STATUS_STYLE as any)[key] ?? 'bg-blue-100 text-blue-800';
  }

  exportReport() {
    this.emoneyService
      .exportRequestHistory(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
          }
        },
      });
  }

  downloadFile(res: any) {
    const fileName = 'distributor-payout-requests';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }
}
