import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterField,
  AdvancedFilterApplyEvent,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ITermsCondition, ITermsConditionFilter } from '../terms-condition.model';
import { TermsConditionService } from '../terms-condition.service';

@Component({
  selector: 'app-terms-condition-list',
  templateUrl: './terms-condition-list.component.html',
  styleUrls: ['./terms-condition-list.component.scss'],
  standalone: false,
})
export class TermsConditionListComponent implements OnInit {
  queryModel: ITermsConditionFilter = new ITermsConditionFilter(0, 10);
  termsConditionList: ITermsCondition[] | any[] = [];

  userTypes = [
    { code: 1, name: 'Customer' },
    { code: 2, name: 'Merchant' },
  ];
  userType: any = { '1': 'Customer', '2': 'Merchant' };

  totalSize = 0;

  tableConfig!: DataTableConfig;
  loading = false;
  appliedFilters: { key: string; label: string; value: any }[] = [];

  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  constructor(
    private router: Router,
    private termsConditionService: TermsConditionService,
    private alertService: AlertService,
    private commonService: CommonService
  ) {}

  ngOnInit() {
    this.initializeTableConfig();
    this.getList();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'terms-condition-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'userTypeName',
          header: 'User',
          minWidth: '160px',
          filterable: false,
        },
        {
          field: 'instructionCode',
          header: 'Code',
          minWidth: '160px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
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
          icon: 'pi pi-pencil',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'instructionCode',
      lazy: true,
      emptyMessage: 'No terms & conditions found.',
      card: {
        enabled: true,
        title: 'All Terms & Conditions',
      },
    };
  }

  protected getList() {
    this.loading = true;
    this.termsConditionService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.termsConditionList = res.body.data.data.map((item: any, index: number) => ({
          ...item,
          rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
          userTypeName: this.userType[item.userType],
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
        this.router.navigate(['/admin/terms-and-condition/create']);
        break;

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'edit' && event.data) {
          const data = event.data as ITermsCondition & { userType: any };
          this.router.navigate(['/admin/terms-and-condition/edit', data.instructionCode, data.userType]);
        }
        break;

      case 'rowClick':
        if (event.data) {
          const data = event.data as ITermsCondition & { userType: any };
          this.router.navigate(['/admin/terms-and-condition/edit', data.instructionCode, data.userType]);
        }
        break;

      case 'filterRemove':
        if (event.filterKey === 'userType') {
          this.queryModel.userType = undefined;
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new ITermsConditionFilter(0, 10);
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
          key: 'userType',
          label: 'User Types',
          type: 'select',
          options: this.userTypes.map((t) => ({ label: t.name, value: t.code })),
        },
      ];
      this.initialFilterValues = {
        userType: this.queryModel.userType || null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent) {
    const f = event.filters;
    const current = this.queryModel;
    this.queryModel = new ITermsConditionFilter(current.pageNumber, current.pageSize);
    this.queryModel.userType = f['userType'] ?? undefined;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset() {
    this.queryModel = new ITermsConditionFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }
}
