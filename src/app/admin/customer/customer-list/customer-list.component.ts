import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AccountStatus } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICustomer, ICustomerFilter } from '../customer.model';
import { CustomerService } from '../customer.service';

@Component({
    selector: 'app-customer-list',
    templateUrl: './customer-list.component.html',
    styleUrls: ['./customer-list.component.scss'],
    standalone: false
})
export class CustomerListComponent {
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

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    protected confirmationService: ConfirmationService,
    protected customerService: CustomerService
  ) {}

  ngOnInit(): void {}

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.customerService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.customers = [...res.data.data];
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getEkycStatus(value: any) {
    return this.eKYCStatus.find((el) => el.value === value)?.name;
  }

  getAccountStatus(value: any) {
    return this.accountStatus.find((el) => el.value === value)?.name;
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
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

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate
        ? this.queryModel.fromDate.toISOString().split('T')[0]
        : '';
      this.queryModel.toDate = this.queryModel.toDate
        ? this.queryModel.toDate.toISOString().split('T')[0]
        : '';
    }
    // else if((this.queryModel.fromDate && !this.queryModel.toDate)){
    //   this.showDateWarning = true;
    // }
    // else if((!this.queryModel.fromDate && this.queryModel.toDate)){
    //   this.showDateWarning = true;
    // }
    // else{
    //   this.showDateWarning = false;
    // }

    if (
      this.queryModel.userIdentity ||
      this.queryModel.name ||
      this.queryModel.phoneNo ||
      this.queryModel.customerNid ||
      this.queryModel.status ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new ICustomerFilter(0, 10);
    // this.applyButtonDisabled = false;
    // this.showDateWarning = false;

    this.getList();
    op.hide();
  }
}
