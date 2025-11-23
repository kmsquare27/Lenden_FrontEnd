import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import {
  IMAGE_BASE_URL,
  USER_TYPE_LIST,
} from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPushNotificationFilter } from '../../notification-template.model';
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
    selector: 'app-push-notification-list',
    templateUrl: './push-notification-list.component.html',
    styleUrls: ['./push-notification-list.component.scss'],
    standalone: false
})
export class PushNotificationListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  private destroy$ = new Subject<void>();
  queryModel: IPushNotificationFilter = new IPushNotificationFilter(0, 10);
  totalSize: number = 0;
  pushNotificationList: any[] = [];
  loading: boolean = false;
  userTypeList = USER_TYPE_LIST;
  displayPreviewDialog: boolean = false;
  selectedNotification: any = null;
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
    this.getNotificationTemplateList();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'push-notification-list',
      columns: [
        {
          field: 'userType',
          header: 'User Type',
          minWidth: '150px',
        },
        { field: 'topicName', header: 'Topic Name', minWidth: '200px' },
        { field: 'title', header: 'Title', minWidth: '200px' },
        { field: 'type', header: 'Notification Type', minWidth: '150px' },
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
          id: 'preview',
          label: 'Preview',
          icon: 'fi fi-rr-preview',
          severity: 'info',
          variant: 'text',
        },
        {
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'success',
          variant: 'text',
        },
      ],
      lazy: true,
      dataKey: 'id',
      card: {
        enabled: true,
        title: 'Push Notifications',
      },
    };
  }

  getNotificationTemplateList(): void {
    this.loading = true;
    this.notificationTemplateService
      .getNotificationTemplateList(this.queryModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res?.data) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;
            this.pushNotificationList = (res.data.data || []).map((item: any) => ({
              ...item,
              userType: this.matchUserType(item.userType),
            }));
          } else {
            this.pushNotificationList = [];
            this.totalSize = 0;
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.pushNotificationList = [];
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
        this.getNotificationTemplateList();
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
        this.getNotificationTemplateList();
        break;

      case 'clearFilters':
        this.queryModel = new IPushNotificationFilter(0, this.queryModel.pageSize || 10);
        this.appliedFilters = [];
        this.advancedFilter?.resetFilters();
        break;

      case 'create':
        this.router.navigate(['./create'], { relativeTo: this.activatedRoute });
        break;

      case 'action':
        if (event.action === 'preview' && event.data) {
          this.showPreview(event.data);
        } else if (event.action === 'view' && event.data) {
          this.router.navigate(['./details', event.data.id], {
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
          label: 'Topic',
          type: 'text',
          placeholder: 'Filter by Topic Name',
        },
        {
          key: 'userType',
          label: 'User Type',
          type: 'select',
          options: this.userTypeList.map((ut) => ({
            label: ut.label,
            value: ut.value,
          })),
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
        userType: this.queryModel.userType || null,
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
    this.queryModel.userType = filters['userType'] || null;
    this.queryModel.fromDate = filters['fromDate'] || null;
    this.queryModel.toDate = filters['toDate'] || null;

    this.queryModel.pageNumber = 0;
    this.getNotificationTemplateList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IPushNotificationFilter(0, this.queryModel.pageSize);
    this.appliedFilters = [];
    this.advancedFilter?.resetFilters();
    this.getNotificationTemplateList();
  }
  getImageUrl(path: string): string {
    if (!path) return '';
    return IMAGE_BASE_URL + path;
  }
  matchUserType(userType: string): string {
    const foundType = USER_TYPE_LIST.find(
      (type: any) => Number(type.value) === Number(userType)
    );
    return foundType ? foundType.label : '';
  }

  showPreview(notification: any) {
    this.selectedNotification = notification;
    this.displayPreviewDialog = true;
  }
}
