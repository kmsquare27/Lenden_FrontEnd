import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPushNotificationConfigFilter } from '../../notification-template.model';
import { NotificationTemplateService } from '../../notification-template.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import {
  DataTableConfig,
  DataTableEvent,
  DataTableLazyLoadEvent,
} from 'src/app/shared/models/data-table-config.model';

@Component({
    selector: 'app-push-notification-config-list',
    templateUrl: './push-notification-config-list.component.html',
    styleUrls: ['./push-notification-config-list.component.scss'],
    standalone: false
})
export class PushNotificationConfigListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  private destroy$ = new Subject<void>();
  queryModel: IPushNotificationConfigFilter = new IPushNotificationConfigFilter(0, 10);
  totalSize: number = 0;
  pushNotificationConfigList: any[] = [];
  loading: boolean = false;
  appliedFilters: { key: string; label: string; value: any }[] = [];

  tableConfig!: DataTableConfig;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private notificationTemplateService: NotificationTemplateService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getPushNotificationConfigList();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'push-notification-config-list',
      columns: [
        { field: 'userType', header: 'User Type', minWidth: '150px' },
        { field: 'topicName', header: 'Topic Name', minWidth: '200px' },
        { field: 'description', header: 'Description', minWidth: '250px' },
        {
          field: 'isActive',
          header: 'Status',
          dataType: 'badge',
          badgeSeverityMap: {
            'Active': 'success',
            'Inactive': 'danger',
          },
          width: '120px',
        },
        {
          field: 'createdDate',
          header: 'Created Date',
          dataType: 'date',
          dateFormat: 'MMM d, y',
          minWidth: '150px',
        },
      ],
      features: {
        filter: true,
        showFilterChips: true,
        create: true,
      },
      actions: [
        {
          id: 'edit',
          label: 'Edit',
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
        },
      ],
      lazy: true,
      dataKey: 'id',
      card: {
        enabled: true,
        title: 'Push Notification Configurations',
      },
    };
  }

  getPushNotificationConfigList(): void {
    this.loading = true;
    this.notificationTemplateService
      .getPushNotificationConfigList(this.queryModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res?.data) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.pushNotificationConfigList = (res.data.data || []).map((item: any) => ({
              ...item,
              isActive: item.isActive ? 'Active' : 'Inactive',
            }));
          } else {
            this.pushNotificationConfigList = [];
            this.totalSize = 0;
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.pushNotificationConfigList = [];
          this.totalSize = 0;
          this.alertService.showErrorMessage(
            err.error?.responseMessage || 'Error loading data',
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
        this.getPushNotificationConfigList();
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event!);
        break;

      case 'filterRemove':
        if (event.filterKey === 'fromDate') {
          this.queryModel.fromDate = null;
          this.queryModel.toDate = null;
        } else if (event.filterKey) {
          (this.queryModel as any)[event.filterKey] = null;
        }
        this.advancedFilter?.removeFilter(event.filterKey!);
        this.queryModel.pageNumber = 0;
        this.getPushNotificationConfigList();
        break;

      case 'clearFilters':
        this.queryModel = new IPushNotificationConfigFilter(0, this.queryModel.pageSize || 10);
        this.appliedFilters = [];
        this.advancedFilter?.resetFilters();
        break;

      case 'create':
        this.router.navigate(['./create'], { relativeTo: this.activatedRoute });
        break;

      case 'action':
        if (event.action === 'edit' && event.data) {
          this.router.navigate(['./edit', event.data.id], {
            relativeTo: this.activatedRoute,
          });
        }
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'topicName',
          label: 'Topic Name',
          type: 'text',
          placeholder: 'Filter by Topic Name',
        },
        {
          key: 'isActive',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: true },
            { label: 'Inactive', value: false },
          ],
        },
        {
          key: 'dateRange',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];

      this.initialFilterValues = {
        topicName: this.queryModel.topicName || null,
        isActive: this.queryModel.isActive ?? null,
        dateRange:
          this.queryModel.fromDate && this.queryModel.toDate
            ? [new Date(this.queryModel.fromDate), new Date(this.queryModel.toDate)]
            : null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;

    this.queryModel.topicName = filters['topicName'] || null;
    this.queryModel.isActive = filters['isActive'] ?? null;
    this.queryModel.fromDate = filters['fromDate'] || null;
    this.queryModel.toDate = filters['toDate'] || null;

    this.queryModel.pageNumber = 0;
    this.getPushNotificationConfigList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IPushNotificationConfigFilter(0, this.queryModel.pageSize);
    this.appliedFilters = [];
    this.advancedFilter?.resetFilters();
    this.getPushNotificationConfigList();
  }
}
