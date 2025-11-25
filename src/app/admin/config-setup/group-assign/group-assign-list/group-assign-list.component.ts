import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { Subject, takeUntil } from 'rxjs';
import { UserType } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { GroupAssignFormComponent } from '../group-assign-form/group-assign-form.component';
import { IGroupAssignFilter } from '../group-assign.model';
import { GroupAssignService } from '../group-assign.service';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-group-assign-list',
  templateUrl: './group-assign-list.component.html',
  standalone: false,
})
export class GroupAssignListComponent implements OnInit, OnDestroy {
  queryModel: IGroupAssignFilter = new IGroupAssignFilter(0, ITEMS_PER_PAGE);
  groupAssignList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  statusOptions = [
    { name: 'Active', value: true },
    { name: 'Inactive', value: false },
  ];

  userTypes = UserType;

  unsubscribe$ = new Subject<void>();
  ref: DynamicDialogRef | undefined;

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private groupAssignService: GroupAssignService,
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

    this.groupAssignService
      .query(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.queryModel.pageNumber = res.data.currentPage - 1;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.groupAssignList = res.data.data || [];
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load group assignments');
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
    if (this.queryModel.userId || this.queryModel.groupCode || this.queryModel.active !== undefined) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IGroupAssignFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  deleteGroupAssign(groupAssign: any) {
    const displayData = JSON.stringify(groupAssign);
    const remarksDetails = `User ID: ${groupAssign.userId}, Group: ${groupAssign.groupName || groupAssign.groupCode}`;
    this.confirmationService.confirm({
      message: `Are you sure you want to delete this group assignment?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle text-danger',
      acceptButtonStyleClass: 'p-button-danger p-button-sm',
      rejectButtonStyleClass: 'p-button-outlined p-button-secondary p-button-sm',
      accept: () => {
        const identifier = groupAssign.id;
        this.groupAssignService
          .makeRequestDeleteGroupAssign(identifier, null, displayData, remarksDetails)
          .pipe(takeUntil(this.unsubscribe$))
          .subscribe({
            next: (res: any) => {
              if (res && res.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
                this.alertService.showSuccessMessage('Group assignment delete request submitted successfully');
                this.getList();
              } else {
                this.alertService.showErrorMessage(res.body.responseMessage || 'Failed to delete group assignment');
              }
            },
            error: (err: any) => {
              this.alertService.showErrorMessage('Failed to delete group assignment');
            },
          });
      },
    });
  }

  openCreateDialog() {
    this.ref = this.dialogService.open(GroupAssignFormComponent, {
      header: 'Create New Group Assignment',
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

  openEditDialog(groupAssign: any) {
    this.ref = this.dialogService.open(GroupAssignFormComponent, {
      header: 'Edit Group Assignment',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {
        groupAssign,
      },
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList();
      }
    });
  }
}
