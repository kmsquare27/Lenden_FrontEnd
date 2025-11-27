import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AccountStatus } from 'src/app/shared/common/common.constant';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterField,
  AdvancedFilterApplyEvent,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ICustomer, ICustomerFilter } from '../customer.model';
import { CustomerService } from '../customer.service';

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.scss'],
  standalone: false,
})
export class CustomerListComponent implements OnInit {
  protected AccountStatus = AccountStatus;
  customers: ICustomer[] | any[] = [];
  queryModel: ICustomerFilter = new ICustomerFilter(0, 10);
  isLoading = false;

  predicate = 'id';
  ascending = true;
  isValid = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  eKYCStatus = [
    { value: 1, name: 'Basic' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];
  accountStatus = [
    { value: AccountStatus.ACTIVE, name: 'ACTIVE' },
    {
      value: AccountStatus.FORCE_PASSWORD_CHANGED,
      name: 'PASSWORD NEED TO RESET',
    },
    { value: AccountStatus.ACCOUNT_RESTRICTED, name: 'ACCOUNT RESTRICTED' },
    {
      value: AccountStatus.ACCOUNT_TEMPORARY_BLOCK,
      name: 'ACCOUNT TEMPORARY BLOCKED',
    },
    { value: AccountStatus.ACCOUNT_CLOSED, name: 'ACCOUNT CLOSED' },
    { value: AccountStatus.PASSWORD_EXPIRED, name: 'PASSWORD EXPIRED' },
    { value: AccountStatus.BASIC_USER, name: 'BASIC CUSTOMER' },
    { value: AccountStatus.UNAUTHORIZED_USER, name: 'UNAUTHORIZED CUSTOMER' },
    { value: AccountStatus.USER_PIN_NOT_SET, name: 'CUSTOMER PIN Customer' },
    {
      value: AccountStatus.UNAUTHORIZED_USER_FORCE_PASSWORD_CHANGE,
      name: 'Unauthorized customer force password change',
    },
    { value: AccountStatus.DEVICE_BINDING, name: 'Device binding needed' },
    {
      value: AccountStatus.FORGOT_PASSWORD,
      name: 'Customer Password Pin Reset',
    },
    {
      value: AccountStatus.ACCOUNT_LOCKED_FOR_PASSWORD_CHANGE,
      name: 'Account Locked For Password Change',
    },
    { value: AccountStatus.PIN_CHANGE_REQUIRED, name: 'PIN Change Required' },
  ];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  fromDate: string | null = null;
  toDate: string | null = null;
  applyButtonDisabled: boolean = false;
  showDateWarning: boolean = false;

  tableConfig!: DataTableConfig;
  loading = false;
  appliedFilters: { key: string; label: string; value: any }[] = [];

  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    protected confirmationService: ConfirmationService,
    protected customerService: CustomerService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'customer-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'userIdentity',
          header: 'Wallet No.',
          minWidth: '150px',
          filterable: false,
          truncate: true,
          truncateLength: 20,
          copyable: true,
          tooltipPosition: 'top',
        },
        {
          field: 'fullName',
          header: 'Name',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'businessName',
          header: 'Business Name',
          minWidth: '180px',
          filterable: false,
        },
        {
          field: 'userType',
          header: 'User Type',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'accountStatus',
          header: 'Status',
          minWidth: '170px',
          filterable: false,
          dataType: 'status',
          statusConfig: {
            map: this.accountStatus.reduce((acc, s) => {
              acc[s.value] = { label: s.name, severity: 'secondary' };
              return acc;
            }, {} as any),
            defaultSeverity: 'secondary',
          },
        },
        {
          field: 'ekycStatus',
          header: 'eKYC',
          minWidth: '140px',
          filterable: false,
          dataType: 'status',
          statusConfig: {
            map: {
              1: { label: 'Basic', severity: 'warn' },
              2: { label: 'Intermediate', severity: 'info' },
              3: { label: 'Graduate', severity: 'success' },
            },
          },
        },
        {
          field: 'referralCode',
          header: 'Referral Code',
          minWidth: '150px',
          filterable: false,
        },
        {
          field: 'onBoardingsDate',
          header: 'Onboarding Date',
          minWidth: '180px',
          dataType: 'date',
          dateDisplayMode: 'date-time',
          timezone: 'Asia/Dhaka',
          filterable: false,
        },
      ],
      features: {
        export: false,
        filter: true,
        showFilterChips: true,
        rowHover: true,
      },
      actions: [
        {
          id: 'view',
          label: 'View Details',
          icon: 'pi pi-eye',
          severity: 'secondary',
          variant: 'text',
          showLabel: false,
        },
      ],
      dataKey: 'id',
      lazy: true,
      emptyMessage: 'No customers found.',
      card: {
        enabled: true,
        title: 'All Users',
      },
    };
  }

  protected getList() {
    this.loading = true;
    this.customerService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.customers = res.data.data.map((item: any, index: number) => ({
          ...item,
          rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
        }));
      },
      error: (err: any) => {
        this.loading = false;
        console.log(err);
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      },
    });
  }

  getEkycStatus(value: any) {
    return this.eKYCStatus.find((el) => el.value === value)?.name;
  }

  getAccountStatus(value: any) {
    return this.accountStatus.find((el) => el.value === value)?.name;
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

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'action':
        if (event.action === 'view' && event.data) {
          this.router.navigate(['/admin/customers', (event.data as ICustomer).id]);
        }
        break;

      case 'rowClick':
        if (event.data) {
          this.router.navigate(['/admin/customers', (event.data as ICustomer).id]);
        }
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'name') this.queryModel.name = undefined;
          if (event.filterKey === 'phoneNo') this.queryModel.phoneNo = undefined;
          if (event.filterKey === 'status') this.queryModel.status = undefined as any;
          if (event.filterKey === 'fromDate') {
            this.queryModel.fromDate = undefined as any;
            this.queryModel.toDate = undefined as any;
          }
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'clearFilters':
        this.queryModel = new ICustomerFilter(0, 10);
        this.appliedFilters = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        this.getList();
        break;
    }
  }

  protected onInputChange() {
    if ((this.fromDate && !this.toDate) || (!this.fromDate && this.toDate)) {
      this.applyButtonDisabled = true;
    } else {
      this.applyButtonDisabled = false;
    }
  }
  // onDateSelected() {
  //   if ((this.queryModel.fromDate && !this.queryModel.toDate) || (!this.queryModel.fromDate && this.queryModel.toDate)) {

  //     // Disable the "Apply" button if either "From Date" or "To Date" is selected but not both
  //     // this.applyButtonDisabled = true;
  //     this.showToDateWarning = true;
  //   } else {
  //     // Both "From Date" and "To Date" are selected, enable the "Apply" button
  //     // this.applyButtonDisabled = false;
  //     this.showToDateWarning = false;
  //   }
  // }
  onDateSelected() {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.showDateWarning = false;
    } else {
      this.showDateWarning = true;
    }
  }

  private toggleAdvancedFilter(event: any) {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'name',
          label: 'Name',
          type: 'text',
          placeholder: 'Filter By Name',
        },
        {
          key: 'phoneNo',
          label: 'Wallet No.',
          type: 'text',
          placeholder: 'Filter By Wallet No.',
        },
        {
          key: 'status',
          label: 'Account Status',
          type: 'select',
          options: this.accountStatus.map((s) => ({ label: s.name, value: s.value })),
        },
        {
          key: 'fromDate',
          label: 'Onboarding Date',
          type: 'dateRange',
          maxDate: new Date(),
          rangeKeys: { from: 'fromDate', to: 'toDate' },
        },
      ];
      this.initialFilterValues = {
        name: this.queryModel.name || null,
        phoneNo: this.queryModel.phoneNo || null,
        status: this.queryModel.status ?? null,
        fromDate: this.queryModel.fromDate ? new Date(this.queryModel.fromDate as any) : null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent) {
    const f = event.filters;
    const current = this.queryModel;
    this.queryModel = new ICustomerFilter(current.pageNumber, current.pageSize);
    this.queryModel.name = f['name'] ?? undefined;
    this.queryModel.phoneNo = f['phoneNo'] ?? undefined;
    this.queryModel.status = f['status'] ?? undefined;
    this.queryModel.fromDate = f['fromDate'] ?? undefined;
    this.queryModel.toDate = f['toDate'] ?? undefined;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset() {
    this.queryModel = new ICustomerFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }
}
