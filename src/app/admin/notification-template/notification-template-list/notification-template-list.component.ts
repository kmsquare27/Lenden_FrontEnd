import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { INotificationTemplateFilter } from '../notification-template.model';
import { NotificationTemplateService } from '../notification-template.service';
import { NotificationTypeEnum } from 'src/app/shared/Entity/notification-type.enum';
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
    selector: 'app-notification-template-list',
    templateUrl: './notification-template-list.component.html',
    styleUrls: ['./notification-template-list.component.scss'],
    standalone: false
})
export class NotificationTemplateListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  private destroy$ = new Subject<void>();
  queryModel: INotificationTemplateFilter = new INotificationTemplateFilter(0, 10);
  templateList: any[] = [];
  templateListFilterOps: any[] = [];
  loading = false;
  totalSize = 0;
  templateEnums = NotificationTypeEnum;
  templateName: any;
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
    this.activatedRoute.params.subscribe((params) => {
      this.queryModel.templateType = params['type'];
      this.queryModel.isActive = true;
      this.templateName = this.templateEnums[this.queryModel.templateType];
      this.initializeTableConfig();
      this.getList();
      this.getListFilter();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'notification-template-list',
      columns: [
        { field: 'name', header: 'Name', minWidth: '200px' },
        { field: 'notificationCode', header: 'Code', minWidth: '150px' },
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
      ],
      features: {
        filter: true,
        showFilterChips: true,
        create: false,
      },
      actions: [
        {
          id: 'edit',
          label: 'Edit',
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
        },
      ],
      lazy: true,
      dataKey: 'id',
      card: {
        enabled: true,
        title: 'Notification Templates',
      },
    };
  }

  protected getList(): void {
    this.loading = true;
    this.notificationTemplateService
      .query(this.queryModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.body?.data) {
            this.queryModel.pageNumber = res.body.data.currentPage;
            this.queryModel.pageSize = res.body.data.pageSize;
            this.totalSize = res.body.data.totalItems;
            this.templateList = (res.body.data.data || []).map((item: any) => ({
              ...item,
              isActive: item.isActive ? 'Active' : 'Inactive',
            }));
          } else {
            this.templateList = [];
            this.totalSize = 0;
          }
        },
        error: (err: any) => {
          this.loading = false;
          this.templateList = [];
          this.totalSize = 0;
          this.alertService.showErrorMessage(err);
        },
      });
  }

  protected getListFilter(): void {
    const filterQuery = new INotificationTemplateFilter(0, -1);
    filterQuery.templateType = this.queryModel.templateType;
    filterQuery.isActive = true;
    this.notificationTemplateService
      .query(filterQuery)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.templateListFilterOps = res.body?.data?.data || [];
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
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
        this.toggleAdvancedFilter(event.event!);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          (this.queryModel as any)[event.filterKey] = null;
        }
        this.advancedFilter?.removeFilter(event.filterKey!);
        this.queryModel.pageNumber = 0;
        this.getList();
        break;

      case 'clearFilters':
        this.queryModel = new INotificationTemplateFilter(0, this.queryModel.pageSize || 10);
        this.queryModel.templateType = this.activatedRoute.snapshot.params['type'];
        this.queryModel.isActive = true;
        this.appliedFilters = [];
        this.advancedFilter?.resetFilters();
        break;

      case 'action':
        if (event.action === 'edit' && event.data) {
          this.router.navigate(['./', 'edit', event.data.id], {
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
          key: 'templateName',
          label: 'Template Name',
          type: 'select',
          options: this.templateListFilterOps.map((t) => ({
            label: t.name,
            value: t.name,
          })),
        },
        {
          key: 'templateCode',
          label: 'Template Code',
          type: 'select',
          options: this.templateListFilterOps.map((t) => ({
            label: t.notificationCode,
            value: t.notificationCode,
          })),
        },
        {
          key: 'isActive',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: 'true' },
            { label: 'Inactive', value: 'false' },
          ],
        },
      ];

      this.initialFilterValues = {
        templateName: this.queryModel.templateName || null,
        templateCode: this.queryModel.templateCode || null,
        isActive: this.queryModel.isActive || null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;

    this.queryModel.templateName = filters['templateName'] || null;
    this.queryModel.templateCode = filters['templateCode'] || null;
    this.queryModel.isActive = filters['isActive'] || null;

    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new INotificationTemplateFilter(0, this.queryModel.pageSize);
    this.queryModel.templateType = this.activatedRoute.snapshot.params['type'];
    this.queryModel.isActive = true;
    this.appliedFilters = [];
    this.advancedFilter?.resetFilters();
    this.getList();
  }
}
