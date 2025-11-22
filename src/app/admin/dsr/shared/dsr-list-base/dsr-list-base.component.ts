import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import saveAs from 'file-saver';
import { Subject, takeUntil } from 'rxjs';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { DsrListBaseService } from './dsr-list-base.service';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { DsrFilter, DsrListConfig, KycStatus } from '../../dsr.model';

@Component({
  selector: 'app-dsr-list-base',
  templateUrl: './dsr-list-base.component.html',
  styleUrls: ['./dsr-list-base.component.scss'],
  standalone: false,
})
export class DsrListBaseComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  @Input() config!: DsrListConfig;

  tableConfig!: DataTableConfig;
  queryModel: DsrFilter = new DsrFilter(0, 10);
  dsrList: any[] = [];
  totalSize = 0;
  loading = false;

  // Status dialog
  displayDialog = false;
  selectedDsr: any;
  remarks = '';
  kycStatus = KycStatus;
  selectedStatus: KycStatus | null = null;

  // Export
  isExporting = false;

  // Advanced filter state
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];
  $unsubscribe = new Subject<void>();

  constructor(
    protected dsrListService: DsrListBaseService,
    protected alertService: AlertService,
    protected commonService: CommonService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    if (!this.config.showStatusFilter && this.config.defaultStatus) {
      this.selectedStatus = this.config.defaultStatus;
      this.queryModel.status = this.config.defaultStatus;
    }
    this.getList();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'dsr-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'phoneNumber',
          header: 'Mobile',
          minWidth: '250px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
        },
        {
          field: 'fullName',
          header: 'Name',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'businessName',
          header: 'Distributor',
          minWidth: '250px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
        },
        {
          field: 'nid',
          header: 'NID',
          minWidth: '250px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
          bodyClass: 'font-semibold',
        },
        {
          field: 'dob',
          header: 'DOB',
          minWidth: '120px',
          dataType: 'date',
          dateDisplayMode: 'date-only',
          filterable: false,
        },
        {
          field: 'userLevel',
          header: 'User Level',
          minWidth: '150px',
          filterable: false,
          dataType: 'badge',
          badgeSeverityMap: {
            KYC_APPROVED: 'success',
            KYC_NOT_SUBMITTED: 'warn',
            KYC_SUBMITTED: 'info',
            KYC_REJECTED: 'danger',
            KYC_REVERTED: 'warn',
          },
          badgeRounded: true,
        },
        {
          field: 'onboarderIdentity',
          header: 'Onboarder',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'onboarderUserType',
          header: 'Onboarder Type',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'requstedAt',
          header: 'Requested At',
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
        {
          id: 'edit',
          label: 'Edit',
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'action',
          label: 'Action',
          icon: 'pi pi-check-square',
          severity: 'warn',
          variant: 'text',
          showLabel: false,
          visible: (row: any) => row.userLevel !== 'KYC_APPROVED',
        },
      ],
      dataKey: 'phoneNumber',
      lazy: true,
      emptyMessage: 'No DSR records found.',
      card: {
        enabled: true,
        title: this.config.title,
      },
    };
  }

  protected getList() {
    this.loading = true;
    const queryParams = {
      ...this.queryModel,
      status: this.selectedStatus,
    };

    this.dsrListService
      .getDsrList(queryParams)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            // Transform data
            this.dsrList = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            }));
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Failed to load DSRs',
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

      case 'export':
        this.exportDsrList();
        break;

      case 'action':
        if (event.action === 'view') {
          this.router.navigate(['/admin/dsr/details', event.data.phoneNumber]);
        } else if (event.action === 'edit') {
          this.router.navigate(['/admin/dsr/edit', event.data.phoneNumber]);
        } else if (event.action === 'action') {
          this.updateDsrStatus(event.data);
        }
        break;

      case 'rowClick':
        this.router.navigate(['/admin/dsr/details', event.data.phoneNumber]);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'userIdentity') this.queryModel.userIdentity = null;
          if (event.filterKey === 'nid') this.queryModel.nid = null;
          if (event.filterKey === 'dob') this.queryModel.dob = null;
          if (event.filterKey === 'distributorIdentity') this.queryModel.distributorIdentity = null;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = null;
            this.queryModel.toDate = null;
          }
          if (event.filterKey === 'status') this.selectedStatus = this.config.defaultStatus || null;
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new DsrFilter(0, 10);
        this.selectedStatus = this.config.defaultStatus || null;
        this.queryModel.status = this.selectedStatus;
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
      const fields: AdvancedFilterField[] = [];

      if (this.config.showStatusFilter) {
        fields.push({
          key: 'status',
          label: 'KYC Status',
          type: 'select',
          options: [
            { label: 'Not Submitted', value: KycStatus.KYC_NOT_SUBMITTED },
            { label: 'Submitted', value: KycStatus.KYC_SUBMITTED },
            { label: 'Approved', value: KycStatus.KYC_APPROVED },
            { label: 'Rejected', value: KycStatus.KYC_REJECTED },
            { label: 'Reverted', value: KycStatus.KYC_REVERTED },
          ],
        });
      }

      fields.push(
        { key: 'userIdentity', label: 'Mobile Number', type: 'text', placeholder: 'Enter mobile number' },
        { key: 'nid', label: 'NID', type: 'text', placeholder: 'Enter NID' },
        { key: 'dob', label: 'Date of Birth', type: 'date' },
        {
          key: 'fromDate',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
        { key: 'distributorIdentity', label: 'Distributor', type: 'text', placeholder: 'Enter distributor' }
      );

      this.advancedFilterFields = fields;
      this.initialFilterValues = {
        status: this.selectedStatus || null,
        userIdentity: this.queryModel.userIdentity || null,
        nid: this.queryModel.nid || null,
        dob: this.queryModel.dob ? new Date(this.queryModel.dob) : null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        distributorIdentity: this.queryModel.distributorIdentity || null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent) {
    const f = event.filters;
    const current = this.queryModel;
    this.queryModel = new DsrFilter(current.pageNumber, current.pageSize);
    this.queryModel.userIdentity = f['userIdentity'] ?? null;
    this.queryModel.nid = f['nid'] ?? null;
    this.queryModel.dob = f['dob'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.distributorIdentity = f['distributorIdentity'] ?? null;
    if (this.config.showStatusFilter) {
      this.selectedStatus = f['status'] ?? null;
      this.queryModel.status = this.selectedStatus;
    }
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset() {
    this.queryModel = new DsrFilter(0, 10);
    this.selectedStatus = this.config.defaultStatus || null;
    this.queryModel.status = this.selectedStatus;
    this.initialFilterValues = {};
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }

  // Status update methods
  updateDsrStatus(dsr: any) {
    this.selectedDsr = dsr;
    this.remarks = '';
    this.displayDialog = true;
  }

  onStatusUpdate(status: 'Approved' | 'Rejected' | 'Reverted') {
    const statusMessages = {
      Approved: {
        success: 'DSR approved successfully',
        error: 'Failed to approve DSR',
      },
      Rejected: {
        success: 'DSR rejected successfully',
        error: 'Failed to reject DSR',
      },
      Reverted: {
        success: 'DSR reverted successfully',
        error: 'Failed to revert DSR',
      },
    };

    this.dsrListService
      .updateDsrStatus(this.selectedDsr, this.remarks, status)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showSuccessMessage(statusMessages[status].success);
            this.queryModel.pageNumber = 0;
            this.getList();
          } else {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || statusMessages[status].error,
            err.error?.responseCode
          );
        },
        complete: () => {
          this.displayDialog = false;
        },
      });
  }

  onApprove() {
    this.onStatusUpdate('Approved');
  }

  onReject() {
    this.onStatusUpdate('Rejected');
  }

  onRevert() {
    this.onStatusUpdate('Reverted');
  }

  // Export
  exportDsrList() {
    if (this.isExporting) return;
    this.isExporting = true;
    const exportParams = {
      ...this.queryModel,
      status: this.selectedStatus,
    };

    this.dsrListService
      .exportDsrList(exportParams)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Failed to export DSRs',
            err.error?.responseCode
          );
        },
        complete: () => {
          this.isExporting = false;
        },
      });
  }

  downloadFile(res: any) {
    const fileName = `${this.selectedStatus ? this.selectedStatus : this.config.title} List ${new Date().toISOString().split('T')[0]}`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }
}
