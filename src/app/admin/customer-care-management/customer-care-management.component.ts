import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { addDays } from 'date-fns';
import { OverlayPanel } from 'primeng/overlaypanel';
import {
  getUserTypesAsOptions,
  KYCStatus,
  UserType,
} from 'src/app/shared/common/common.constant';
import { CommonService } from 'src/app/shared/services/common.service';
import { Subject, takeUntil } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ICustomerCareQueryModel } from './customer-care-management-query.interface';
import { CustomerCareQueryModel } from './customer-care-management-query.model';
import { CustomerCareService } from './customer-care.service';

@Component({
  selector: 'app-customer-care-management',
  templateUrl: './customer-care-management.component.html',
  styleUrls: ['./customer-care-management.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class CustomerCareManagementComponent implements OnInit, OnDestroy {
  userTypes: { label: string; value: UserType | null }[] = [
    { label: 'ALL TYPES', value: null },
    ...getUserTypesAsOptions([UserType.SELF, UserType.ADMIN]),
  ];
  userList: any[] = [];
  totalSize: number = 0;

  queryModel: ICustomerCareQueryModel = new CustomerCareQueryModel();

  today: Date = new Date();
  maxTodate: Date = new Date();
  minTodate: Date = new Date();
  maxDobDate: Date = new Date(); // Maximum date for Date of Birth (18 years ago)

  statusOptions = [
    { label: 'Submitted', value: KYCStatus.KYC_SUBMITTED },
    { label: 'Approved', value: KYCStatus.KYC_APPROVED },
    { label: 'Rejected', value: KYCStatus.KYC_REJECTED },
    { label: 'Reverted', value: KYCStatus.KYC_REVERTED },
  ];

  unsubscribe$ = new Subject<boolean>();

  constructor(
    private commonService: CommonService,
    private customerService: CustomerCareService,
    private alertService: AlertService,
    private router: Router
  ) {}

  get hasQueryModelValues(): boolean {
    const nonFilterKeys = ['pageNumber', 'pageSize', 'sortBy', 'sortOrder'];

    return Object.entries(this.queryModel)
      .filter(([key, value]) => !nonFilterKeys.includes(key))
      .some(([key, value]) => value !== null && value !== undefined && value !== '');
  }

  ngOnInit(): void {
    this.queryModel = new CustomerCareQueryModel();
    const today = new Date();
    this.maxDobDate = today;

    this.getUserList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  // onChangeUserType(event: any) {
  //   console.log('Selected User Type:', event);
  // }

  onSearch(event: any) {
    this.getUserList();
  }

  setDays(dayCount: number) {
    const today = new Date();
    const startDate = addDays(today, -dayCount);
    this.queryModel.fromDate = startDate;
    this.queryModel.toDate = today;
    this.maxTodate = today;
    this.minTodate = new Date(startDate);
  }

  resetCalenders() {
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
  }

  applyFilter() {
    if (!this.hasQueryModelValues) {
      return;
    }

    if (this.queryModel.fromDate && this.queryModel.toDate) {
      if (this.queryModel.fromDate instanceof Date) {
        this.queryModel.fromDate = this.commonService.formatDate(
          this.queryModel.fromDate
        );
      }
      if (this.queryModel.toDate instanceof Date) {
        this.queryModel.toDate = this.commonService.formatDate(
          this.queryModel.toDate
        );
      }
    }

    this.getUserList();
  }

  onFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.applyFilter();
    op.hide();
  }

  goToViewDetails(event: any) {
    if (event && event.user) {
      this.router.navigate(['/admin/customer-care-management/user', event.user.phoneNumber]);
    }
  }

  protected loadData(event: any) {
    if (this.userList.length > 0) {
      this.queryModel = {
        ...this.commonService.getPaginationQuery(event, this.queryModel),
      };
      this.getUserList();
    }
  }

  onResetFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    if (this.hasQueryModelValues) {
      this.queryModel = new CustomerCareQueryModel();
      this.getUserList();
    }
    op.hide();
  }

  setMaxToDate() {
    const value = this.queryModel.fromDate;
    this.queryModel.toDate = null;

    if (!value) {
      return;
    }

    let nextNumberDays = this.today;
    // if (isAfter(nextNumberDays, new Date())) {
    //   nextNumberDays = new Date();
    // }
    this.maxTodate = new Date(nextNumberDays);
    this.minTodate = new Date(value);
  }

  private getUserList() {
    this.customerService
      .getUserList(this.queryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.userList = [];
          this.totalSize = 0;

          if (!res.data) {
            this.alertService.showErrorMessage(res.responseMessage);
            return;
          }

          if (res.responseCode !== 'S100000') {
            this.alertService.showErrorMessage(res.responseMessage);
            return;
          }

          if (res.data.data && res.data.data.length == 0) {
            this.alertService.showWarningMessage('No data found');
            return;
          }

          this.userList = res.data.data;
          this.totalSize = res.data.totalItems || 0;
        },
        error: (err) => {
          console.error('Error fetching user list:', err);
          this.userList = [];
          this.totalSize = 0;
        },
      });
  }
}
