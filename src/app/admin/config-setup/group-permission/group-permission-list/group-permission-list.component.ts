import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent, ConfirmationService } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { IGroupPermissionFilter } from '../group-permission.model';
import { GroupPermissionService } from '../group-permission.service';
import { GroupPermissionFormComponent } from '../group-permission-form/group-permission-form.component';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-group-permission-list',
  templateUrl: './group-permission-list.component.html',
})
export class GroupPermissionListComponent implements OnInit, OnDestroy {
  queryModel: IGroupPermissionFilter = new IGroupPermissionFilter(0, ITEMS_PER_PAGE);
  permissionList: any[] = [];
  isLoading = false;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  userTypeFilterOptions: Array<{ label: string; value: number }> = [];

  unsubscribe$ = new Subject<void>();
  ref: DynamicDialogRef | undefined;

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private groupPermissionService: GroupPermissionService,
    private dialogService: DialogService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.loadUserTypeOptions();
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();

    if (this.ref) {
      this.ref.close();
    }
  }

  private loadUserTypeOptions(): void {
    this.groupPermissionService
      .getUserTypeList()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const list = res?.data ?? res ?? [];
          this.userTypeFilterOptions = (list || []).map((u: any) => ({
            label: u.name || u.label || `${u.value}`,
            value: u.value ?? u.id,
          }));
        },
      });
  }

  protected getList(): void {
    this.isLoading = true;

    const apiQuery = { ...this.queryModel };

    this.groupPermissionService
      .getAll(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.queryModel.pageNumber = res.data?.currentPage - 1 || 0;
          this.queryModel.pageSize = res.data?.pageSize || ITEMS_PER_PAGE;
          this.totalSize = res.data?.totalItems || res.length || 0;
          this.permissionList = res.data?.data || res || [];

          // Map user type names
          this.permissionList.map((permission) => {
            permission.userTypeName = this.commonService.getUserTypeNameById(
              permission.userType
            );
          });
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load group permissions');
        },
      });
  }

  protected loadData(event: LazyLoadEvent): void {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    if (this.queryModel.group || this.queryModel.userType) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.queryModel = new IGroupPermissionFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  deletePermission(permission: any): void {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete the permissions for group ${permission.group}?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        // Note: Implement delete API endpoint if available
        this.alertService.showErrorMessage('Delete functionality to be implemented');
      }
    });
  }

  openCreateDialog(): void {
    this.ref = this.dialogService.open(GroupPermissionFormComponent, {
      header: 'Create Group Permissions',
      width: '900px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {}
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList();
      }
    });
  }

  openEditDialog(permission: any): void {
    this.ref = this.dialogService.open(GroupPermissionFormComponent, {
      header: `Edit Permissions - ${permission.group}`,
      width: '900px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {
        permission
      }
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList();
      }
    });
  }
}
