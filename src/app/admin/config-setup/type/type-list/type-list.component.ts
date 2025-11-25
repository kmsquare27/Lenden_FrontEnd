import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { format, addDays } from 'date-fns';
import { ConfirmationService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { Subject, takeUntil } from 'rxjs';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { TypeFormComponent } from '../type-form/type-form.component';
import { ITypeFilter } from '../type.model';
import { TypeService } from '../type.service';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-type-list',
  templateUrl: './type-list.component.html',
  styleUrls: ['./type-list.component.scss'],
  standalone: false,
})
export class TypeListComponent implements OnInit, OnDestroy {
  queryModel: ITypeFilter = new ITypeFilter(0, ITEMS_PER_PAGE);
  typeList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  today: Date = new Date();
  maxToDate: Date = new Date();
  minToDate: Date = new Date();

  statusOptions = [
    { name: 'Active', value: true },
    { name: 'Inactive', value: false },
  ];

  unsubscribe$ = new Subject<void>();
  ref: DynamicDialogRef | undefined;

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private typeService: TypeService,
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

    // Create a copy of queryModel for API call with formatted dates
    const apiQuery = { ...this.queryModel };

    this.typeService
      .query(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.queryModel.pageNumber = res.data.currentPage - 1;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.typeList = res.data.data || []; // Correctly map the nested data array
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load types');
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
    if (this.queryModel.typeName || this.queryModel.typeCode) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    // this.maxToDate = new Date();
    this.queryModel = new ITypeFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  deleteType(type: any) {
    const displayData = JSON.stringify(type);
    const remarksDetails = `Type Name: ${type.typeName}`;
    this.confirmationService.confirm({
      message: `Are you sure you want to delete type "${type.typeName}"?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle text-danger',
      acceptButtonStyleClass: 'p-button-danger p-button-sm',
      rejectButtonStyleClass: 'p-button-outlined p-button-secondary p-button-sm',
      accept: () => {
        const identifier = type.id;
        this.typeService
          .makeRequestDeleteType(identifier, null, displayData, remarksDetails)
          .pipe(takeUntil(this.unsubscribe$))
          .subscribe({
            next: (res: any) => {
              if (res && res.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
                this.alertService.showSuccessMessage('Type deleted successfully');
                this.getList();
              } else {
                this.alertService.showErrorMessage(res.body.responseMessage || 'Failed to delete type');
              }
            },
            error: (err: any) => {
              this.alertService.showErrorMessage('Failed to delete type');
            },
          });
      },
    });
  }

  openCreateDialog() {
    this.ref = this.dialogService.open(TypeFormComponent, {
      header: 'Create New Type',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {},
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList(); // Refresh the list when dialog closes with result
      }
    });
  }

  openEditDialog(type: any) {
    this.ref = this.dialogService.open(TypeFormComponent, {
      header: 'Edit Type',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {
        type,
      },
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList(); // Refresh the list when dialog closes with result
      }
    });
  }
}
