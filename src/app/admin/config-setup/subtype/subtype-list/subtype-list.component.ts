import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { TypeService } from '../../type/type.service';
import { SubTypeFormComponent } from '../subtype-form/subtype-form.component';
import { ISubTypeFilter } from '../subtype.model';
import { SubTypeService } from '../subtype.service';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-subtype-list',
  templateUrl: './subtype-list.component.html',
  styleUrls: ['./subtype-list.component.scss'],
  standalone: false,
})
export class SubTypeListComponent implements OnInit, OnDestroy {
  queryModel: ISubTypeFilter = new ISubTypeFilter(0, ITEMS_PER_PAGE);
  subTypeList: any[] = [];
  typesList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  // today: Date = new Date();
  // maxToDate: Date = new Date();
  // minToDate: Date = new Date();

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
    private subTypeService: SubTypeService,
    private typeService: TypeService,
    private dialogService: DialogService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit(): void {
    this.loadTypesList();
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();

    if (this.ref) {
      this.ref.close();
    }
  }

  openCreateDialog() {
    this.ref = this.dialogService.open(SubTypeFormComponent, {
      header: 'Create New Sub Type',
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

  openEditDialog(subType: any) {
    this.ref = this.dialogService.open(SubTypeFormComponent, {
      header: 'Edit Sub Type',
      width: '600px',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: false,
      data: {
        subType,
      },
    });

    this.ref.onClose.subscribe((result: any) => {
      if (result) {
        this.getList(); // Refresh the list when dialog closes with result
      }
    });
  }

  private loadTypesList(): void {
    this.typeService
      .list()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          if (res && res.data) {
            this.typesList = res.data;
          }
        },
        error: (err: any) => {
          // Error handled silently
        },
      });
  }

  protected getList() {
    this.isLoading = true;

    // Create a copy of queryModel for API call with formatted dates
    const apiQuery = { ...this.queryModel };

    this.subTypeService
      .query(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.queryModel.pageNumber = res.data.currentPage - 1;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.subTypeList = [...res.data.data];
        },
        error: (err: any) => {
          this.isLoading = false;
          // this.alertService.showErrorMessage('Failed to load sub types');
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
    if (this.queryModel.subtypeName || this.queryModel.subtypeCode || this.queryModel.typeId) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    // this.maxToDate = new Date();
    this.queryModel = new ISubTypeFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  protected hasActiveFilters(): boolean {
    return !!(this.queryModel.subtypeName || this.queryModel.subtypeCode || this.queryModel.typeId);
  }
}
