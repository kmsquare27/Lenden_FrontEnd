import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { Subject, takeUntil } from 'rxjs';
import { IEmoneyRequestFilter } from 'src/app/admin/emoney/emoney.model';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
} from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { UserType } from '../../transaction/settlement-configuration/settlement-configuration.model';
import { PayoutService } from '../payout.service';

const ITEMS_PER_PAGE = 10;

@Component({
  selector: 'app-payout-first-level-list',
  templateUrl: './payout-first-level-list.component.html',
  styleUrls: ['./payout-first-level-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
  standalone: false,
})
export class PayoutFirstLevelListComponent implements OnInit, OnDestroy {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
  requestList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  bankList: { label: string; value: string }[] = [];
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  totalSize = 0;
  userType: number | null = null;
  pageTitle: string = 'Refund Requests First Level';
  userTypeLabel: string = '';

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
    private activatedRoute: ActivatedRoute,
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private payoutService: PayoutService
  ) {}

  ngOnInit(): void {
    // Get userType from route data
    this.activatedRoute.data.subscribe((data) => {
      this.userType = data['userType'] || null;

      // Set page title and label based on user type
      if (this.userType === UserType.Merchant) {
        this.userTypeLabel = 'Merchant';
        this.pageTitle = 'Merchant Payout Requests First Level';
      } else if (this.userType === UserType.Distributor) {
        this.userTypeLabel = 'Distributor';
        this.pageTitle = 'Distributor Payout Requests First Level';
      } else {
        this.userTypeLabel = '';
        this.pageTitle = 'Payout Requests First Level';
      }
    });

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

    // Set userType from route data if available
    if (this.userType !== null) {
      this.queryModel.userType = this.userType;
    }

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

    this.payoutService.queryFirstLevelPayout(apiQuery).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.requestList = [...res.data.data];
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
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
    if (!this.isFilterEmpty()) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    if (this.isFilterEmpty()) {
      return;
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

  // Public method to refresh data (can be called from template)
  refreshData() {
    this.getList();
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
      this.payoutService
        .updatePayoutFirstLevelStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = ITEMS_PER_PAGE;
            this.getList();
          },
          error: (err) => {
            console.error('Error loading banks:', err);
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
      this.payoutService
        .updatePayoutFirstLevelStatus(payload)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = ITEMS_PER_PAGE;
            this.getList();
          },
          error: (err) => {
            console.error('Error loading banks:', err);
            // this.alertService.showCommonAlertMessage(
            //   err.error.responseMessage,
            //   err.error.responseCode
            // );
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
