import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { IUNSanctionedUser, IUNSanctionedUserFilter } from '../un-sanction.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { UnSanctionService } from '../un-sanction.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterField,
  AdvancedFilterApplyEvent,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';

@Component({
  selector: 'app-un-sanction-list',
  templateUrl: './un-sanction-list.component.html',
  styleUrls: ['./un-sanction-list.component.scss'],
  standalone: false,
})
export class UnSanctionListComponent implements OnInit {
  unSanctions: IUNSanctionedUser[] | any[] = [];
  queryModel: IUNSanctionedUserFilter = new IUNSanctionedUserFilter(0, 10);
  totalSize = 0;

  tableConfig!: DataTableConfig;
  loading = false;
  appliedFilters: { key: string; label: string; value: any }[] = [];

  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  constructor(
    private router: Router,
    protected commonService: CommonService,
    protected unSanctionService: UnSanctionService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.initializeTableConfig();
    this.getList();
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'un-sanctioned-users-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'nid',
          header: 'NID',
          minWidth: '160px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
        },
        {
          field: 'phoneNumber',
          header: 'Mobile Number',
          minWidth: '160px',
          filterable: false,
        },
        {
          field: 'unscrStartDate',
          header: 'Sanction Start Date',
          minWidth: '170px',
          dataType: 'date',
          dateDisplayMode: 'date-only',
          filterable: false,
        },
        {
          field: 'unscrEndDate',
          header: 'Sanction End Date',
          minWidth: '170px',
          dataType: 'date',
          dateDisplayMode: 'date-only',
          filterable: false,
        },
        {
          field: 'status',
          header: 'Sanction Status',
          minWidth: '150px',
          filterable: false,
          dataType: 'status',
          statusConfig: {
            map: {
              true: {
                label: 'Sanctioned',
                severity: 'danger',
              },
              false: {
                label: 'Unsanctioned',
                severity: 'success',
              },
            },
          },
        },
      ],
      features: {
        export: false,
        filter: true,
        showFilterChips: true,
        create: true,
        rowHover: true,
      },
      actions: [
        {
          id: 'edit',
          label: 'Edit',
          icon: 'fa-regular fa-pen-to-square',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'nid',
      lazy: true,
      emptyMessage: 'No UN sanctioned users found.',
      card: {
        enabled: true,
        title: 'UN Sanctioned Users',
      },
    };
  }

  protected getList() {
    this.loading = true;
    this.unSanctionService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.unSanctions = res.data.data.map((item: any, index: number) => ({
          ...item,
          rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
        }));
      },
      error: (err: any) => {
        this.loading = false;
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

      case 'create':
        this.router.navigate(['/admin/un-sanction/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'nid') this.queryModel.nid = null as any;
          if (event.filterKey === 'phoneNumber') this.queryModel.phoneNumber = null as any;
          if (event.filterKey === 'status') this.queryModel.status = null as any;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = null as any;
            this.queryModel.toDate = null as any;
          }
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'action':
        if (event.action === 'edit') {
          this.router.navigate(['/admin/un-sanction/edit', event.data.nid]);
        }
        break;

      case 'clearFilters':
        this.queryModel = new IUNSanctionedUserFilter(0, 10);
        this.appliedFilters = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        this.getList();
        break;
    }
  }

  private toggleAdvancedFilter(event: any) {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'nid',
          label: 'NID',
          type: 'text',
          placeholder: 'Enter NID',
        },
        {
          key: 'phoneNumber',
          label: 'Mobile Number',
          type: 'text',
          placeholder: 'Enter Mobile Number',
        },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { label: 'Active', value: true },
            { label: 'Inactive', value: false },
          ],
        },
        {
          key: 'fromDate',
          label: 'Sanction Date',
          type: 'date',
        },
      ];
      this.initialFilterValues = {
        nid: this.queryModel.nid || null,
        phoneNumber: this.queryModel.phoneNumber || null,
        status: this.queryModel.status ?? null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate as any) : null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent) {
    const f = event.filters;
    const current = this.queryModel;
    this.queryModel = new IUNSanctionedUserFilter(current.pageNumber, current.pageSize);
    this.queryModel.nid = f['nid'] ?? null;
    this.queryModel.phoneNumber = f['phoneNumber'] ?? null;
    this.queryModel.status = f['status'] ?? null;
    this.queryModel.fromDate = f['fromDate'] ?? null;
    this.queryModel.toDate = f['fromDate'] ?? null;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset() {
    this.queryModel = new IUNSanctionedUserFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }
}
