import { Component, ViewChild } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantService } from '../../merchant.service';
import {
  IMerchantRegistered,
  IMerchantRegisteredFilter,
} from '../merchant-registered.model';

@Component({
    selector: 'app-merchant-registered-list',
    templateUrl: './merchant-registered-list.component.html',
    styleUrls: ['./merchant-registered-list.component.scss'],
    standalone: false
})
export class MerchantRegisteredListComponent {
  @ViewChild('dataTable') dataTable: any;
  merchantRegistereds: IMerchantRegistered[] | any[] = [];
  queryModel: IMerchantRegisteredFilter = new IMerchantRegisteredFilter(0, 10);
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  accountStatus = [
    { value: '1', name: 'Active' },
    { value: '2', name: 'Password Need To Reset' },
    { value: '3', name: 'Account Restricted' },
    { value: '4', name: 'Account Temporary Blocked' },
    { value: '5', name: 'Account Closed' },
    { value: '6', name: 'Password Expired' },
    { value: '7', name: 'Basic Customer' },
    { value: '8', name: 'Unauthorized Customer' },
    { value: '9', name: 'Customer Pin Not Set' },
    { value: '10', name: 'Unauthorized Customer Force Password Change' },
    { value: '11', name: 'Device Binding Needed' },
    { value: '12', name: 'Password Need To Reset' },
  ];

  settlementModeOptions = [
    { name: 'Auto', value: -1 },
    { name: 'Manual', value: 0 },
  ];

  accountType = [
    { value: 1, name: 'Personal Retail' },
    { value: 2, name: 'Merchant' },
  ];

  accountSource = [
    { value: 1, name: 'Self' },
    { value: 2, name: 'Bulk' },
  ];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    protected commonService: CommonService,
    protected confirmationService: ConfirmationService,
    protected alertService: AlertService,
    protected merchantService: MerchantService
  ) {}

  ngOnInit(): void {}

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.merchantService.merchantRegQuery(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.merchantRegistereds = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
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

    if (typeof this.queryModel.approvedDate === 'string') {
      const dateObject = new Date(this.queryModel.approvedDate);

      if (!isNaN(dateObject.getTime())) {
        this.queryModel.approvedDate = dateObject.toISOString().split('T')[0];
      } else {
        this.queryModel.approvedDate = '';
      }
    }

    let settlementInDaysOfFilterValue = false;
    if (this.queryModel.settlementInDays === 0) {
      settlementInDaysOfFilterValue = true;
    }

    if (
      this.queryModel.userIdentity ||
      this.queryModel.walletNo ||
      this.queryModel.approvedDate ||
      (this.queryModel.fromDate && this.queryModel.toDate) ||
      this.queryModel.ownerName ||
      this.queryModel.merchantName ||
      this.queryModel.accountType ||
      this.queryModel.nationalId ||
      this.queryModel.settlementInDays ||
      settlementInDaysOfFilterValue ||
      this.queryModel.accountSource
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      if (this.dataTable) {
        this.dataTable.reset();
      }
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IMerchantRegisteredFilter(0, 10);
    this.getList();
    if (this.dataTable) {
      this.dataTable.reset();
    }
    op.hide();
  }
}
