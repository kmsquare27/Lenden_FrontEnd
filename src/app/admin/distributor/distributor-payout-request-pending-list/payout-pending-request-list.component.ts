import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Subject, takeUntil } from 'rxjs';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
} from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { IEmoneyRequestFilter } from '../../emoney/emoney.model';
import { EmoneyService } from '../../emoney/emoney.service';
import { PayoutService } from '../../payout/payout.service';
import { UserType } from '../../transaction/settlement-configuration/settlement-configuration.model';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-payout-request-pending-list',
  templateUrl: './payout-pending-request-list.component.html',
  styleUrls: ['./payout-pending-request-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class DistributorPayoutRequestPendingListComponent implements OnInit, OnDestroy {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
  requestList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  bankList: { label: string; value: string }[] = [];
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;

  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];
  ref: DynamicDialogRef | any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  emoneyStatus = EMONEY_STATUS;
  comments: any;
  currentRequestData: any;
  displayDialog: boolean = false;
  selectedRequest: any = null;
  remarks: string = '';
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  unsubscribe$ = new Subject<void>();

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private emoneyService: EmoneyService,
    private payoutService: PayoutService
  ) {}

  ngOnInit(): void {
    this.getBankList();
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  setMaxToDate(event?: any) {
    const value = this.queryModel.fromDate;
    if (event) {
      this.queryModel.toDate = null;
    }

    if (!value) {
      return;
    }

    this.maxToDate = new Date();
    this.minToDate = new Date(value);
  }

  setDays(days: number) {
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - days);
    this.queryModel.fromDate = from;
    this.queryModel.toDate = to;
    this.setMaxToDate();
  }

  resetCalenders() {
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.maxToDate = new Date();
    this.minToDate = new Date();
  }

  protected getList() {
    this.isLoading = true;
    this.queryModel.userType = UserType.Distributor;

    // Create a copy of queryModel for API call with formatted dates
    const apiQuery = { ...this.queryModel };

    // Format dates for API if they exist
    if (apiQuery.fromDate) {
      const fromDate = new Date(apiQuery.fromDate);
      apiQuery.fromDate = fromDate.toISOString().split('T')[0];
    }
    if (apiQuery.toDate) {
      const toDate = new Date(apiQuery.toDate);
      apiQuery.toDate = toDate.toISOString().split('T')[0];
    }

    this.emoneyService
      .queryCheckerPayout(apiQuery)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.body.data.currentPage;
          this.queryModel.pageSize = res.body.data.pageSize;
          this.totalSize = res.body.data.totalItems;
          this.requestList = [...res.body.data.data];
          this.isLoading = false;
        },
        error: (err: any) => {
          this.isLoading = false;
        },
      });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (!this.isFilterEmpty()) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    if (this.isFilterEmpty()) {
      return; // avoid unnecessary reset
    }
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  isFilterEmpty(): boolean {
    return !(
      this.queryModel.bankName ||
      this.queryModel.userIdentity ||
      this.queryModel.tnxRefNo ||
      this.queryModel.fromAccountNumber ||
      this.queryModel.routingNumber ||
      this.queryModel.amount ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    );
  }

  closeCommentForm(op: OverlayPanel, event: any) {
    event.preventDefault();
    op.hide();
    this.comments = '';
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return EMONEY_STATUS_STYLE[key] ?? 'bg-blue-100 text-blue-800';
  }

  updateRequestStatus(request: any) {
    this.selectedRequest = request;
    this.displayDialog = true;
  }

  onApprove() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.selectedRequest.id,
        status: 4,
        comments: this.remarks,
      };
      this.emoneyService
        .updatePayoutStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            if (res?.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
              this.queryModel.pageNumber = 0;
              this.queryModel.pageSize = ITEMS_PER_PAGE;
              this.getList();
            } else {
              this.alertService.showCommonAlertMessage(
                res?.body?.responseMessage || 'Failed to approve request',
                res?.body?.responseCode || 'ERROR'
              );
            }
          },
          error: (err) => {
            console.log(err);
          },
        });
      this.displayDialog = false;
      this.remarks = '';
    }
  }

  onReject() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.selectedRequest.id,
        status: 5,
        comments: this.remarks,
      };
      this.emoneyService
        .updatePayoutStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            if (res?.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
              this.queryModel.pageNumber = 0;
              this.queryModel.pageSize = ITEMS_PER_PAGE;
              this.getList();
            } else {
              this.alertService.showCommonAlertMessage(
                res?.body?.responseMessage || 'Failed to reject request',
                res?.body?.responseCode || 'ERROR'
              );
            }
          },
          error: (err) => {
            console.log(err);
          },
        });
      this.displayDialog = false;
      this.remarks = '';
    }
  }

  getBankList() {
    this.payoutService
      .getBankList()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.bankList = res.data.map((bank: any) => ({
              label: bank.bankName,
              value: bank.bankName,
            }));
          } else {
            this.alertService.showCommonAlertMessage('Failed to load banks', 'ERROR');
          }
        },
        error: (err) => {
          console.error('Error loading banks:', err);
        },
      });
  }
}
