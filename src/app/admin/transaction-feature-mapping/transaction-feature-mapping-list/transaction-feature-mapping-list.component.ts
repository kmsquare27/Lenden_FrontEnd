import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { QueryModel } from 'src/app/shared/common/query.model';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterField,
  AdvancedFilterApplyEvent,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { TrasactionFeatureMappingService } from '../trasaction-feature-mapping.service';

@Component({
  selector: 'app-transaction-feature-mapping-list',
  templateUrl: './transaction-feature-mapping-list.component.html',
  styleUrls: ['./transaction-feature-mapping-list.component.scss'],
  standalone: false,
})
export class TransactionFeatureMappingListComponent implements OnInit, OnDestroy {
  private $unsubscribe = new Subject<void>();
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  mappings: any[] = [];
  totalSize: number = 0;
  loading: boolean = false;
  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: any = {};

  queryModel = new QueryModel(0, 10);
  queryParams = {
    fromDate: '',
    toDate: '',
    paymentCode: '',
    paymentName: '',
    categoryName: '',
    featureName: '',
    groupCode: '',
  };

  constructor(
    private mappingService: TrasactionFeatureMappingService,
    private alertService: AlertService,
    private router: Router,
    protected activatedRoute: ActivatedRoute,
    protected commonService: CommonService
  ) {
    this.initializeTableConfig();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'transaction-feature-mapping-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '60px',
          dataType: 'text',
        },
        {
          field: 'paymentCode',
          header: 'Payment Code',
          width: '150px',
          dataType: 'text',
        },
        {
          field: 'paymentName',
          header: 'Payment Name',
          width: '200px',
          dataType: 'text',
        },
        {
          field: 'categoryName',
          header: 'Category',
          width: '150px',
          dataType: 'text',
        },
        {
          field: 'featureName',
          header: 'Feature Name',
          width: '180px',
          dataType: 'text',
        },
        {
          field: 'featureCode',
          header: 'Feature Code',
          width: '150px',
          dataType: 'text',
        },
        {
          field: 'groupCode',
          header: 'Group Code',
          width: '130px',
          dataType: 'text',
        },
        {
          field: 'createdAt',
          header: 'Created Date',
          width: '150px',
          dataType: 'date',
        },
        {
          field: 'active',
          header: 'Status',
          width: '100px',
          dataType: 'badge',
          badgeSeverityMap: { true: 'success', false: 'danger' },
        },
      ],
      features: { create: true, filter: true },
      actions: [
        { id: 'edit', label: 'Edit', icon: 'fa-regular fa-pen-to-square', severity: 'secondary', variant: 'text' },
      ],
      emptyMessage: 'No transaction feature mappings found.',
      card: { enabled: true, title: 'Bulk Transaction Feature Mapping' },
      dataKey: 'id',
      lazy: true,
    };
  }

  ngOnInit(): void {
    // Initial load to satisfy lifecycle lint and populate table before user interaction
    this.loadMappings();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad':
        if (event.event) {
          this.queryModel = {
            ...this.commonService.getPaginationQuery(event.event, this.queryModel),
          };
          this.loadMappings();
        }
        break;
      case 'create':
        this.router.navigate(['create'], { relativeTo: this.activatedRoute });
        break;
      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;
      case 'action':
        if (event.action === 'edit' && event.data) {
          this.router.navigate(['edit', (event.data as any).id], { relativeTo: this.activatedRoute });
        }
        break;
    }
  }

  toggleAdvancedFilter(event: Event): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        { key: 'paymentCode', label: 'Payment Code', type: 'text', placeholder: 'Enter Payment Code' },
        { key: 'paymentName', label: 'Payment Name', type: 'text', placeholder: 'Enter Payment Name' },
        { key: 'categoryName', label: 'Category Name', type: 'text', placeholder: 'Enter Category Name' },
        { key: 'featureName', label: 'Feature Name', type: 'text', placeholder: 'Enter Feature Name' },
        { key: 'groupCode', label: 'Group Code', type: 'text', placeholder: 'Enter Group Code' },
        { key: 'dateRange', label: 'Date Range', type: 'dateRange', rangeKeys: { from: 'fromDate', to: 'toDate' } },
      ];
    }
    this.advancedFilter.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;
    this.queryParams.paymentCode = filters['paymentCode'] ?? '';
    this.queryParams.paymentName = filters['paymentName'] ?? '';
    this.queryParams.categoryName = filters['categoryName'] ?? '';
    this.queryParams.featureName = filters['featureName'] ?? '';
    this.queryParams.groupCode = filters['groupCode'] ?? '';
    this.queryParams.fromDate = filters['fromDate'] ?? '';
    this.queryParams.toDate = filters['toDate'] ?? '';
    this.queryModel.pageNumber = 0;
    this.loadMappings();
  }

  onAdvancedFilterReset(): void {
    const currentPageSize = this.queryModel.pageSize;
    this.queryModel = new QueryModel(0, currentPageSize);
    this.queryParams = {
      fromDate: '',
      toDate: '',
      paymentCode: '',
      paymentName: '',
      categoryName: '',
      featureName: '',
      groupCode: '',
    };
    this.loadMappings();
  }

  private loadMappings(): void {
    this.loading = true;

    const payload = {
      ...this.queryModel,
      ...this.queryParams,
    };

    this.mappingService
      .getTransactionFeatureMappings(payload)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.mappings = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
            }));
            this.totalSize = res.data.totalItems;
          } else {
            this.mappings = [];
            this.totalSize = 0;
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
          }
        },
        error: (err) => {
          this.loading = false;
          this.mappings = [];
          this.totalSize = 0;
          this.alertService.showCommonAlertMessage(
            err.responseMessage || 'Failed to load mappings',
            err.responseCode || 'ERROR'
          );
        },
      });
  }
}
