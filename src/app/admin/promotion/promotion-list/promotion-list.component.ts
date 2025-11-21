import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { catchError, forkJoin, of, Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { IPromotionBanner, PromotionBannerFilter, linkedFeatureResponse } from '../promotion.models';
import { PromotionService } from '../promotion.service';

@Component({
  selector: 'app-promotion-list',
  templateUrl: './promotion-list.component.html',
  styleUrls: ['./promotion-list.component.scss'],
  standalone: false,
})
export class PromotionListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};
  appliedFilters: { key: string; label: string; value: any }[] = [];
  loading = false;
  private unsubscribe$ = new Subject<void>();
  queryModel: PromotionBannerFilter = new PromotionBannerFilter(0, 10);
  totalSize: number = 0;
  bannerList: IPromotionBanner[] = [];
  statusList: any;
  linkedFeatures!: linkedFeatureResponse[];
  schedulingDropdown: any;

  constructor(
    private promotionService: PromotionService,
    private commonService: CommonService,
    private alertService: AlertService,
    private datePipe: DatePipe,
    private route: Router
  ) {}

  ngOnInit(): void {
    this.statusList = [
      { label: 'Active', value: true },
      { label: 'Inactive', value: false },
    ];
    this.initializeTableConfig();
    this.getDropDowns();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'promotion-banner-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'bannerTitle',
          header: 'Banner Title',
          minWidth: '180px',
          filterable: false,
          copyable: true,
        },
        {
          field: 'scheduleTypeName',
          header: 'Schedule Type',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'linkedFeatureName',
          header: 'Linked Feature',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'userTypeName',
          header: 'User Type',
          minWidth: '120px',
          filterable: false,
        },
        {
          field: 'statusLabel',
          header: 'Status',
          width: '120px',
          filterable: false,
          dataType: 'badge',
          badgeSeverityMap: {
            Active: 'success',
            Inactive: 'danger',
          },
        },
        {
          field: 'createdDate',
          header: 'Created At',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'startDate',
          header: 'Start Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
        {
          field: 'endDate',
          header: 'End Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
      ],
      features: {
        filter: true,
        create: true,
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
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No promotional banners found.',
      card: {
        enabled: true,
        title: 'Promotional Banner List',
      },
    };
  }

  fetchBankList() {
    this.loading = true;
    this.promotionService
      .getPromotionList(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.bannerList = (res.data.data ?? []).map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            scheduleTypeName: this.getScheduleTypeName(item.schedulerType),
            linkedFeatureName: this.getlinkedFeatureLabel(item.linkedFeatureCode),
            statusLabel: item.isActive ? 'Active' : 'Inactive',
          }));
          this.loading = false;
        },
        error: (err: any) => {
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
        this.fetchBankList();
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'create':
        this.route.navigate(['/admin/promotion-banner/create']);
        break;

      case 'action':
        if (event.action) {
          this.handleRowAction(event.action, event.data);
        }
        break;

      case 'rowClick':
        this.route.navigate(['/admin/promotion-banner/details', event.data.id]);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          this.appliedFilters = this.appliedFilters.filter((f) => f.key !== event.filterKey);
          if (event.filterKey === 'bannerTitle') this.queryModel.bannerTitle = null;
          if (event.filterKey === 'isActive') this.queryModel.isActive = null;
          if (event.filterKey === 'fromDate') this.queryModel.fromDate = null;
          if (event.filterKey === 'toDate') this.queryModel.toDate = null;
          this.queryModel.pageNumber = 0;
          this.fetchBankList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new PromotionBannerFilter(0, 10);
        this.appliedFilters = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: fetchBankList() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'bannerTitle', label: 'Banner Title', type: 'text', placeholder: 'Enter banner title' },
        {
          key: 'isActive',
          label: 'Status',
          type: 'select',
          options: this.statusList.map((s: any) => ({ label: s.label, value: s.value })),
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
        bannerTitle: this.queryModel.bannerTitle || null,
        isActive: this.queryModel.isActive,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }

    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.bannerTitle = f['bannerTitle'] ?? null;
    this.queryModel.isActive = f['isActive'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['toDate'] ?? null;
    this.queryModel.pageNumber = 0;

    // Build applied filters for display
    this.appliedFilters = [];
    if (f['bannerTitle']) {
      this.appliedFilters.push({
        key: 'bannerTitle',
        label: 'Banner Title',
        value: f['bannerTitle'],
      });
    }
    if (f['isActive'] !== null && f['isActive'] !== undefined) {
      const statusLabel = this.statusList.find((s: any) => s.value === f['isActive'])?.label;
      this.appliedFilters.push({
        key: 'isActive',
        label: 'Status',
        value: statusLabel || f['isActive'],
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

    this.fetchBankList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new PromotionBannerFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.fetchBankList();
  }

  handleRowAction(actionId: string, rowData: any): void {
    if (actionId === 'view') {
      this.route.navigate(['/admin/promotion-banner/details', rowData.id]);
    } else if (actionId === 'edit') {
      this.route.navigate(['/admin/promotion-banner/edit', rowData.id]);
    }
  }

  getDropDowns() {
    forkJoin({
      scheduleTypeResponse: this.promotionService.getScheduleTypeList().pipe(catchError((error) => of(error))),
      linkedFeatureResponse: this.promotionService
        .getlinkedFeatureTypeDropDown()
        .pipe(catchError((error) => of(error))),
    })
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.linkedFeatures = [...(res?.linkedFeatureResponse.data ?? [])];
          this.schedulingDropdown = res?.scheduleTypeResponse.data;
          this.fetchBankList();
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
          this.route.navigateByUrl('/admin/promotion-banner');
        },
      });
  }

  getlinkedFeatureLabel(Code: any) {
    return this.linkedFeatures?.find((item) => item.featureCode === Code)?.featureName ?? 'Unknown';
  }

  getScheduleTypeName(data: any) {
    return (
      this.schedulingDropdown?.find((value: any) => value.scheduleTypeCode === data)?.scheduleTypeName ?? 'Unknown'
    );
  }
}
