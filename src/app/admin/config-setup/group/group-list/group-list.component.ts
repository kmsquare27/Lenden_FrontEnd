import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { Subject, takeUntil } from 'rxjs';
import { USER_TYPE_LIST, UserType } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { GroupFormComponent } from '../group-form/group-form.component';
import { IGroupFilter } from '../group.model';
import { GroupService } from '../group.service';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-group-list',
  templateUrl: './group-list.component.html',
  standalone: false,
})
export class GroupListComponent implements OnInit, OnDestroy {
  queryModel: IGroupFilter = new IGroupFilter(0, ITEMS_PER_PAGE);
  groupList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  userTypeOptions = USER_TYPE_LIST;
  userTypes = UserType;

  unsubscribe$ = new Subject<void>();
  ref: DynamicDialogRef | undefined;

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private groupService: GroupService,
    private dialogService: DialogService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();

    if (this.ref) {
      this.ref.close();
    }
  }

  protected getList() {
    this.isLoading = true;

    const apiQuery = { ...this.queryModel };

    this.groupService
      .query(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.queryModel.pageNumber = res.data.currentPage - 1;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.groupList = res.data.data || [];

          this.groupList.map((group) => {
            group.userTypeName = this.commonService.getUserTypeNameById(group.userType);
          });
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load groups');
        },
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.groupCode || this.queryModel.groupName || this.queryModel.userType) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IGroupFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  deleteGroup(group: any) {
    const displayData = JSON.stringify(group);
    const remarksDetails = `Group Name: ${group.groupName}`;
    this.confirmationService.confirm({
      message: `Are you sure you want to delete group "${group.groupName}"?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle text-danger',
      acceptButtonStyleClass: 'p-button-danger p-button-sm',
      rejectButtonStyleClass: 'p-button-outlined p-button-secondary p-button-sm',
      accept: () => {
        const identifier = group.id;
        this.groupService
          .makeRequestDeleteGroup(identifier, null, displayData, remarksDetails)
          .pipe(takeUntil(this.unsubscribe$))
          .subscribe({
            next: (res: any) => {
              if (res && res.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
                this.alertService.showSuccessMessage('Group delete request submitted successfully');
                this.getList();
              } else {
                this.alertService.showErrorMessage(res.body.responseMessage || 'Failed to delete group');
              }
            },
            error: (err: any) => {
              this.alertService.showErrorMessage('Failed to delete group');
            },
          });
      },
    });
  }

  openCreateDialog() {
    this.ref = this.dialogService.open(GroupFormComponent, {
      header: 'Create New Group',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {},
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList();
      }
    });
  }

  openEditDialog(group: any) {
    this.ref = this.dialogService.open(GroupFormComponent, {
      header: 'Edit Group',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {
        group,
      },
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList();
      }
    });
  }
}
