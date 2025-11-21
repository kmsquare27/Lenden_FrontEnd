import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { Subject, takeUntil } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { KycFilter, IEkycStatResponse } from '../ekyc.model';
import { EkycService } from '../ekyc.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterField,
  AdvancedFilterApplyEvent,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';

interface EkycDetails {
  data: Array<{
    label: string;
    ocrValue: string;
    ecValue: string;
    matchingScore: number;
    referenceScore: number;
    status: boolean;
  }>;
}

@Component({
  selector: 'app-all-ekyc',
  templateUrl: './all-ekyc.component.html',
  styleUrls: ['./all-ekyc.component.scss'],
  standalone: false,
})
export class AllEkycComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];

  ekycList: IEkycStatResponse[] = [];
  queryModel: KycFilter = new KycFilter(0, 10);
  totalSize = 0;
  loading = false;

  // Dialog state
  selectedEkyc: IEkycStatResponse | null = null;
  displayDetailsDialog = false;

  private unsubscribe$ = new Subject<void>();

  // Status options for filter
  statusOptions = [
    { label: 'PENDING', value: 'PENDING' },
    { label: 'FAILED', value: 'FAILED' },
    { label: 'SUCCESS', value: 'SUCCESS' },
  ];

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private confirmationService: ConfirmationService,
    private commonService: CommonService,
    private ekycService: EkycService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'ekyc-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'nid',
          header: 'NID',
          minWidth: '150px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'phoneNumber',
          header: 'Phone Number',
          minWidth: '150px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'name',
          header: 'Name',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'submissionDate',
          header: 'Submission Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'validationDate',
          header: 'Validation Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'status',
          header: 'Status',
          minWidth: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            PENDING: 'info',
            SUCCESS: 'success',
            FAILED: 'danger',
          },
          filterable: false,
        },
      ],
      features: {
        filter: true,
        rowHover: true,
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
      dataKey: 'verificationId',
      lazy: true,
      emptyMessage: 'No eKYC records found.',
      card: {
        enabled: true,
        title: 'eKYC Statistics',
      },
    };
  }

  protected getList(): void {
    this.loading = true;
    this.ekycService
      .query(this.queryModel)
      .pipe(
        finalize(() => (this.loading = false)),
        takeUntil(this.unsubscribe$)
      )
      .subscribe({
        next: (response: any) => this.handleListResponse(response),
        error: (error: any) => this.handleListError(error),
      });
  }

  private handleListResponse(response: any): void {
    if (response?.data) {
      this.queryModel.pageNumber = response.data.currentPage;
      this.queryModel.pageSize = response.data.pageSize;
      this.totalSize = response.data.totalElements || response.data.totalItems;
      // Add row index to each item
      this.ekycList = (response.data.data || response.data.content || []).map((item: any, index: number) => ({
        ...item,
        rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
      }));
    } else {
      this.ekycList = response.map((item: any, index: number) => ({
        ...item,
        rowIndex: index + 1,
      }));
      this.totalSize = response.length;
    }
  }

  private handleListError(error: any): void {
    this.alertService.showErrorMessage('Failed to load eKYC data');
    this.ekycList = [];
    this.totalSize = 0;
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
        if (event.action === 'view') {
          this.showDetailsDialog(event.data);
        }
        break;

      case 'rowClick':
        this.showDetailsDialog(event.data);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          if (event.filterKey === 'phoneNumber') this.queryModel.phoneNumber = null;
          if (event.filterKey === 'nid') this.queryModel.nid = null;
          if (event.filterKey === 'status') this.queryModel.status = null;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = null;
            this.queryModel.toDate = null;
          }
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new KycFilter(0, 10);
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
        { key: 'phoneNumber', label: 'Phone Number', type: 'text', placeholder: 'Enter Phone Number' },
        { key: 'nid', label: 'NID', type: 'text', placeholder: 'Enter NID' },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: this.statusOptions,
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
          dateFormat: 'YYYY-MM-DD',
        },
      ];

      this.initialFilterValues = {
        phoneNumber: this.queryModel.phoneNumber || null,
        nid: this.queryModel.nid || null,
        status: this.queryModel.status || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.phoneNumber = f['phoneNumber'] ?? null;
    this.queryModel.nid = f['nid'] ?? null;
    this.queryModel.status = f['status'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;

    // Build applied filters for display
    this.appliedFilters = [];
    if (f['phoneNumber']) {
      this.appliedFilters.push({
        key: 'phoneNumber',
        label: 'Phone Number',
        value: f['phoneNumber'],
      });
    }
    if (f['nid']) {
      this.appliedFilters.push({
        key: 'nid',
        label: 'NID',
        value: f['nid'],
      });
    }
    if (f['status']) {
      const selectedStatus = this.statusOptions.find((s) => s.value === f['status']);
      this.appliedFilters.push({
        key: 'status',
        label: 'Status',
        value: selectedStatus?.label || f['status'],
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
    this.queryModel = new KycFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }

  showDetailsDialog(ekyc: IEkycStatResponse): void {
    if (!ekyc.verificationId) {
      this.alertService.showErrorMessage('Missing required data for viewing details');
      return;
    }

    this.selectedEkyc = ekyc;
    this.ekycService
      .getKycScoreMatchingDetails(ekyc.verificationId, ekyc.scoreConfigId || null)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (details: EkycDetails) => this.handleDetailsResponse(details),
        error: (error: any) => this.handleDetailsError(error),
      });
  }

  private handleDetailsResponse(details: EkycDetails): void {
    if (details?.data) {
      this.selectedEkyc = { ...this.selectedEkyc!, data: details.data };
    } else {
      this.selectedEkyc = { ...this.selectedEkyc!, data: [] };
    }
    this.displayDetailsDialog = true;
  }

  private handleDetailsError(error: any): void {
    this.alertService.showErrorMessage('Failed to load eKYC details');
    this.displayDetailsDialog = true;
  }
}
