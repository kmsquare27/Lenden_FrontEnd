import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IMerchantRequest,
  IMerchantRequestFilter,
} from '../merchant-request.model';
import { MerchantService } from '../../merchant.service';

@Component({
    selector: 'app-merchant-request-list',
    templateUrl: './merchant-request-list.component.html',
    styleUrls: ['./merchant-request-list.component.scss'],
    standalone: false
})
export class MerchantRequestListComponent {
  merchantRequests: IMerchantRequest[] | any[] = [];
  queryModel: IMerchantRequestFilter = new IMerchantRequestFilter(0, 10);
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  status = [
    { value: true, name: 'Active' },
    { value: true, name: 'Password Need To Reset' },
    { value: true, name: 'Account Restricted' },
    { value: true, name: 'Account Temporary Blocked' },
    { value: true, name: 'Account Inactive' },
    { value: true, name: 'Password Expired' },
    { value: true, name: 'Basic Customer' },
    { value: true, name: 'Unauthorized Customer' },
    { value: true, name: 'Customer Pin Not Set' },
    { value: true, name: 'Unauthorized Customer Force Password Change' },
    { value: true, name: 'Device Binding Needed' },
    { value: true, name: 'Customer Password Pin Reset' },
  ];

  eKYCStatus = [
    { value: 1, name: 'Basic' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  accountType = [
    { value: 1, name: 'Personal Retail' },
    { value: 2, name: 'Merchant' },
  ];

  accountSource = [
    { value: 1, name: 'Self' },
    { value: 2, name: 'Bulk' },
  ];

  checkerMakerStatus = [
    { value: 0, name: 'Reinitiate' },
    { value: 1, name: 'Initiate' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];
  checkerStatus: any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    protected commonService: CommonService,
    protected confirmationService: ConfirmationService,
    protected alertService: AlertService,
    protected merchantService: MerchantService
  ) {}

  ngOnInit(): void {
    this.checkerStatus =
      this.activatedRoute.snapshot.params['checkerStatus'] || '';
    if (this.checkerStatus) {
      this.queryModel.checkerMakerStatus = this.checkerStatus;
    }
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.merchantService.merchantReqQuery(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.merchantRequests = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  // getAccountStatus(value: any) {
  //   return this.accountStatus.find(el => el.value === value)?.name;
  // }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  getCheckerMakerStatus(value: any) {
    return this.checkerMakerStatus.find((el) => el.value === value)?.name;
  }
  getEKYCStatus(value: any) {
    return this.eKYCStatus.find((el) => el.value === value)?.name;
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

    if (
      this.queryModel.userIdentity ||
      this.queryModel.name ||
      this.queryModel.nid ||
      this.queryModel.accountType ||
      this.queryModel.accountSource ||
      this.queryModel.ekycLevel ||
      this.queryModel.checkerMakerStatus ||
      this.queryModel.isActive ||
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
    this.queryModel = new IMerchantRequestFilter(0, 10);
    this.getList();
    op.hide();
  }
}
