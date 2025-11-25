import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { Subject, takeUntil } from 'rxjs';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { GroupService } from '../../group/group.service';
import { IGroupPermissionFilter } from '../group-permission.model';
import { GroupPermissionService } from '../group-permission.service';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-group-permission-list',
  templateUrl: './group-permission-list.component.html',
  standalone: false,
})
export class GroupPermissionListComponent implements OnInit, OnDestroy {
  queryModel: IGroupPermissionFilter = new IGroupPermissionFilter(0, ITEMS_PER_PAGE);
  permissionList: any[] = [];
  isLoading = false;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  statusOptions = [
    { name: 'Allowed', value: true },
    { name: 'Denied', value: false },
  ];

  userTypeFilterOptions: Array<{ label: string; value: number }> = [];
  groupFilterOptions: Array<{ label: string; value: string }> = [];

  unsubscribe$ = new Subject<void>();

  constructor(
    public router: Router,
    private route: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private groupPermissionService: GroupPermissionService,
    private groupService: GroupService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.userTypeFilterOptions = USER_TYPE_LIST.map((u: any) => ({
      label: u.label,
      value: Number(u.value),
    }));
    this.getGroupList();
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  protected getGroupList(): void {
    this.groupService
      .list()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          if (res && res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.groupFilterOptions = res.data || [];
          } else {
            this.alertService.showErrorMessage('Failed to load groups');
          }
        },
        error: (err: any) => {
          console.error(err);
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
          this.totalSize = res.data?.totalItems || 0;
          this.permissionList = res.data?.data || [];
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load group permissions');
        },
      });
  }

  protected loadData(event: TableLazyLoadEvent): void {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    // if (this.queryModel.groupName || this.queryModel.groupCode || this.queryModel.userType || this.queryModel.hasPermission !== undefined) {

    if (this.queryModel.groupCode || this.queryModel.userType) {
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
      },
    });
  }

  openEditPage(permission: any): void {
    // Remap string userType to numeric value
    const userTypeValue = this.mapUserTypeToNumeric(permission.userType);
    this.router.navigate(['./edit', permission.groupCode, userTypeValue], { relativeTo: this.route });
  }

  private mapUserTypeToNumeric(userTypeString: string): number {
    const userType = USER_TYPE_LIST.find((u: any) => u.label.toLowerCase() === userTypeString?.toLowerCase());
    return userType ? Number(userType.value) : 0;
  }
}
