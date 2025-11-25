import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { Subject, takeUntil } from 'rxjs';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { DefaultGroupRuleFormComponent } from '../default-group-rule-form/default-group-rule-form.component';
import { IDefaultGroupRuleFilter } from '../default-group-rule.model';
import { DefaultGroupRuleService } from '../default-group-rule.service';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-default-group-rule-list',
  templateUrl: './default-group-rule-list.component.html',
  standalone: false,
})
export class DefaultGroupRuleListComponent implements OnInit, OnDestroy {
  queryModel: IDefaultGroupRuleFilter = new IDefaultGroupRuleFilter(0, ITEMS_PER_PAGE);
  ruleList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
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
    private ruleService: DefaultGroupRuleService,
    private dialogService: DialogService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.userTypeFilterOptions = USER_TYPE_LIST.map((u: any) => ({
      label: u.label,
      value: Number(u.value),
    }));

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

    this.ruleService
      .query(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.queryModel.pageNumber = res.data.currentPage - 1;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.ruleList = res.data.data || [];
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load default group rules');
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
    if (
      this.queryModel.userType ||
      this.queryModel.groupCode ||
      this.queryModel.groupName
      // (this.queryModel.specificity || this.queryModel.specificity == 0) ||
      // (this.queryModel.priority || this.queryModel.priority == 0)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IDefaultGroupRuleFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  deleteRule(rule: any) {
    const displayData = JSON.stringify(rule);
    const remarksDetails = `User Type: ${rule.userType}, Group: ${rule.groupName || rule.groupCode}`;
    this.confirmationService.confirm({
      message: `Are you sure you want to delete this default group rule?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle text-danger',
      acceptButtonStyleClass: 'p-button-danger p-button-sm',
      rejectButtonStyleClass: 'p-button-outlined p-button-secondary p-button-sm',
      accept: () => {
        const identifier = rule.id;
        this.ruleService
          .makeRequestDeleteRule(identifier, null, displayData, remarksDetails)
          .pipe(takeUntil(this.unsubscribe$))
          .subscribe({
            next: (res: any) => {
              if (res && res.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
                this.alertService.showSuccessMessage('Default group rule delete request submitted successfully');
                this.getList();
              } else {
                this.alertService.showErrorMessage(res.body.responseMessage || 'Failed to delete default group rule');
              }
            },
            error: (err: any) => {
              this.alertService.showErrorMessage('Failed to delete default group rule');
            },
          });
      },
    });
  }

  openCreateDialog() {
    this.ref = this.dialogService.open(DefaultGroupRuleFormComponent, {
      header: 'Create New Default Group Rule',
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

  openEditDialog(rule: any) {
    this.ref = this.dialogService.open(DefaultGroupRuleFormComponent, {
      header: 'Edit Default Group Rule',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {
        rule,
      },
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList();
      }
    });
  }
}
