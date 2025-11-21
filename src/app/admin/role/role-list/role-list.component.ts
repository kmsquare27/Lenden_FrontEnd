import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { Subject, takeUntil } from 'rxjs';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterApplyEvent,
  AdvancedFilterField,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { IRole, IRoleFilter } from '../role.model';
import { RoleService } from '../role.service';

@Component({
  selector: 'app-role-list',
  templateUrl: './role-list.component.html',
  styleUrls: ['./role-list.component.scss'],
  standalone: false,
})
export class RoleListComponent implements OnInit, OnDestroy {
  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;

  tableConfig!: DataTableConfig;
  queryModel: IRoleFilter = new IRoleFilter(0, 10);
  roles: IRole[] = [];
  totalSize = 0;
  loading = false;

  // Advanced filter
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  // Memory management
  private $unsubscribe = new Subject<void>();

  constructor(
    public router: Router,
    private roleService: RoleService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.loadRoles();
  }

  ngOnDestroy(): void {
    this.$unsubscribe.next();
    this.$unsubscribe.complete();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'role-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'name',
          header: 'Role Name',
          minWidth: '200px',
          filterable: false,
        },
        {
          field: 'statusLabel',
          header: 'Status',
          width: '120px',
          dataType: 'badge',
          badgeSeverityMap: {
            Active: 'success',
            Inactive: 'danger',
          },
          badgeRounded: true,
          filterable: false,
        },
        {
          field: 'createdAt',
          header: 'Created At',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          filterable: false,
        },
      ],
      features: {
        filter: true,
        showFilterChips: true,
        create: true,
        rowHover: true,
        frozenActionColumn: true,
        alignFrozenActionColumn: 'right',
      },
      actions: [
        {
          id: 'edit',
          label: 'Edit',
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
        {
          id: 'delete',
          label: 'Delete',
          icon: 'pi pi-trash',
          severity: 'danger',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No roles found.',
      card: {
        enabled: true,
        title: 'Roles',
      },
    };
  }

  loadRoles(): void {
    this.loading = true;
    this.roleService
      .query(this.queryModel)
      .pipe(takeUntil(this.$unsubscribe))
      .subscribe({
        next: (res: any) => {
          this.loading = false;
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.queryModel.pageNumber = res.data.currentPage;
            this.queryModel.pageSize = res.data.pageSize;
            this.totalSize = res.data.totalItems;

            // Transform data with row index and status label
            this.roles = res.data.data.map((item: any, index: number) => ({
              ...item,
              rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
              statusLabel: item.isActive ? 'Active' : 'Inactive',
            }));
          } else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          }
        },
        error: () => {
          this.loading = false;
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
        this.loadRoles();
        break;
      }

      case 'create':
        this.router.navigate(['/admin/role/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit') {
          this.router.navigate(['/admin/role/edit', event.data.id]);
        } else if (event.action === 'delete') {
          this.deleteRole(event.data.id);
        }
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'name') this.queryModel.name = null;
          if (event.filterKey === 'status') this.queryModel.status = null;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = null;
            this.queryModel.toDate = null;
          }
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.loadRoles();
        }
        break;

      case 'clearFilters':
        this.queryModel = new IRoleFilter(0, 10);
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        // Note: loadRoles() will be called automatically by lazy load event from table.clear()
        break;
    }
  }

  toggleAdvancedFilter(event: any): void {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'name',
          label: 'Role Name',
          type: 'text',
          placeholder: 'Enter role name',
        },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: 'true' },
            { label: 'Inactive', value: 'false' },
          ],
        },
        {
          key: 'fromDate',
          label: 'Date Range',
          type: 'dateRange',
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];

      this.initialFilterValues = {
        name: this.queryModel.name || null,
        status: this.queryModel.status || null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate) : null,
        toDate: this.queryModel.toDate ? new Date(this.queryModel.toDate) : null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent): void {
    const f = event.filters;
    this.queryModel.name = f['name'] ?? null;
    this.queryModel.status = f['status'] ?? null;

    // Format dates if provided
    if (f['fromDate']) {
      this.queryModel.fromDate = this.commonService.getUTCDate(new Date(f['fromDate'])).toISOString().split('T')[0];
    } else {
      this.queryModel.fromDate = null;
    }

    if (f['toDate']) {
      this.queryModel.toDate = this.commonService.getUTCDate(new Date(f['toDate'])).toISOString().split('T')[0];
    } else {
      this.queryModel.toDate = null;
    }

    this.queryModel.pageNumber = 0;
    this.loadRoles();
  }

  onAdvancedFilterReset(): void {
    this.queryModel = new IRoleFilter(0, 10);
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.loadRoles();
  }

  private deleteRole(id: any): void {
    this.confirmationService.confirm({
      message: 'Are you sure that you want to delete this Role?',
      header: 'Delete Role',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: 'confirm-dialog__reject',
      acceptButtonStyleClass: 'confirm-dialog__accept',
      accept: () => {
        this.roleService
          .delete(id)
          .pipe(takeUntil(this.$unsubscribe))
          .subscribe({
            next: (res: any) => {
              if (res) {
                this.loadRoles();
                this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
              }
            },
          });
      },
      reject: () => {
        this.alertService.showAlertMessage('Warning', 'Role is not Deleted');
      },
    });
  }
}
