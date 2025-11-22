import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import {
  DataTableAction,
  DataTableColumn,
  DataTableConfig,
  DataTableEvent,
  DataTableLazyLoadEvent,
} from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';

import { UserManagementService } from './user-management.service';
import { AdminUser, UserFilter } from './user.model';

@Component({
  selector: 'app-user-management',
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.scss'],
  standalone: false,
})
export class UserManagementComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  private destroy$ = new Subject<void>();

  userList: AdminUser[] = [];
  isLoading: boolean = false;
  queryModel: UserFilter = new UserFilter(0, 10);
  totalRecords: number = 0;

  // Data Table Configuration
  columns: DataTableColumn[] = [
    { field: 'firstName', header: 'First Name' },
    { field: 'lastName', header: 'Last Name' },
    { field: 'userName', header: 'Username' },
    { field: 'email', header: 'Email' },
    {
      field: 'active',
      header: 'Status',
      dataType: 'status',
    },
    {
      field: 'updatedDate',
      header: 'Updated',
      dataType: 'date',
    },
  ];

  rowActions: DataTableAction[] = [
    {
      id: 'reset-password',
      label: 'Send Email to Reset Password',
      icon: 'pi pi-send',
      severity: 'secondary',
    },
    {
      id: 'edit',
      label: 'Edit',
      icon: 'fa-regular fa-pen-to-square',
      severity: 'secondary',
    },
    {
      id: 'view',
      label: 'View Details',
      icon: 'pi pi-eye',
      severity: 'secondary',
    },
  ];

  tableConfig: DataTableConfig = {
    tableId: 'user-management-list',
    columns: this.columns,
    features: {
      export: false,
      filter: true,
      create: true,
      showFilterChips: true,
    },
    actions: [...this.rowActions],
    card: {
      enabled: true,
      title: 'User List',
    },
  };

  // Advanced Filter Configuration
  advancedFilterFields: AdvancedFilterField[] = [
    {
      key: 'name',
      label: 'Username',
      type: 'text',
      placeholder: 'Filter by Username',
    },
    {
      key: 'email',
      label: 'Email',
      type: 'text',
      placeholder: 'Filter by Email',
    },
    {
      key: 'isActive',
      label: 'Is Active',
      type: 'boolean',
      placeholder: 'Active Status',
    },
    {
      key: 'dateRange',
      label: 'Date Range',
      type: 'dateRange',
      placeholder: 'Select Date Range',
      rangeKeys: { from: 'fromDate', to: 'toDate' },
      maxDate: new Date(),
    },
  ];

  constructor(
    private router: Router,
    private alertService: AlertService,
    private userService: UserManagementService,
    protected commonService: CommonService,
    private confirmationDialogService: ConfirmationDialogService
  ) {}

  ngOnInit(): void {
    this.getUserList();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getUserList(): void {
    this.isLoading = true;
    this.userService
      .getUserList(this.queryModel)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalRecords = res.data.totalItems;
            this.userList = res.data.data || [];
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
            this.userList = [];
            this.totalRecords = 0;
          }
        },
        error: () => {
          this.isLoading = false;
          this.userList = [];
          this.totalRecords = 0;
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
        this.getUserList();
        break;
      }

      case 'create':
        this.router.navigate(['/admin/users/create']);
        break;

      case 'filter':
        this.advancedFilter?.toggle(event.event!);
        break;

      case 'action':
        if (event.action === 'reset-password' && event.data) {
          this.sendResetEmail(event.data.id);
        } else if (event.action === 'edit' && event.data) {
          this.router.navigate(['/admin/users/edit', event.data.id]);
        } else if (event.action === 'view' && event.data) {
          this.router.navigate(['/admin/users/details', event.data.id]);
        }
        break;

      case 'filterRemove':
        if (event.filterKey === 'fromDate') {
          // Date range uses fromDate as chip key
          this.queryModel.fromDate = null;
          this.queryModel.toDate = null;
        } else if (event.filterKey) {
          (this.queryModel as any)[event.filterKey] = null;
        }
        this.advancedFilter?.removeFilter(event.filterKey!);
        this.queryModel.pageNumber = 0;
        this.getUserList();
        break;

      case 'clearFilters':
        this.queryModel = new UserFilter(0, this.queryModel.pageSize || 10);
        this.advancedFilter?.resetFilters();
        // Note: getUserList() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const filters = event.filters;

    // Apply filters to query model
    this.queryModel.name = filters['name'] || null;
    this.queryModel.email = filters['email'] || null;
    this.queryModel.isActive = filters['isActive'] !== undefined ? filters['isActive'] : null;
    this.queryModel.fromDate = filters['fromDate'] || null;
    this.queryModel.toDate = filters['toDate'] || null;

    // Reset pagination and fetch data
    this.queryModel.pageNumber = 0;
    this.getUserList();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new UserFilter(0, this.queryModel.pageSize);
    this.getUserList();
  }

  sendResetEmail(id: number): void {
    this.confirmationDialogService.confirm({
      message: 'Are you sure you want to send a password reset email to this user?',
      header: 'Send Password Reset Email',
      accept: () => {
        this.userService
          .sendResetEmail(id.toString())
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: (res: any) => {
              if (res.body?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
                this.alertService.showCommonAlertMessage(res.body?.responseMessage, res.body?.responseCode);
              } else {
                this.alertService.showAlertMessage(res.body?.responseCode, res.body?.responseMessage);
              }
            },
          });
      },
    });
  }
}
