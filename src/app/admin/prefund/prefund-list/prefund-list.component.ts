import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
} from 'src/app/shared/common/common.constant';
import { PrefundRequestFilter } from '../prefund.model';
import { PrefundService } from '../prefund.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { Subject, takeUntil } from 'rxjs';
import { SettlementConfigurationService } from 'src/app/admin/transaction/settlement-configuration/settlement-configuration.service';

const ITEMS_PER_PAGE = 10;

type RouteType = 'all' | 'first-level' | 'second-level';

@Component({
  selector: 'app-prefund-list',
  templateUrl: './prefund-list.component.html',
  styleUrls: ['./prefund-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class PrefundListComponent implements OnInit, OnDestroy {
  queryModel: PrefundRequestFilter = new PrefundRequestFilter(
    0,
    ITEMS_PER_PAGE
  );
  requestList: any[] = [];
  isLoading = false;
  bankList: { label: string; value: string }[] = [];
  glConfigOptions: { label: string; value: number }[] = [];
  totalSize = 0;
  pageTitle: string = 'Prefund Requests';
  routeType: RouteType = 'all';
  showApprovalActions = false;

  ref: DynamicDialogRef | any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  emoneyStatus = EMONEY_STATUS;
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
    private prefundService: PrefundService,
    private settlementService: SettlementConfigurationService
  ) {}

  ngOnInit(): void {
    // Get route type from route data
    this.activatedRoute.data.subscribe((data) => {
      this.routeType = data['routeType'] || 'all';

      // Set page title based on route type
      switch (this.routeType) {
        case 'first-level':
          this.pageTitle = 'Prefund Requests - First Level Approvals';
          this.showApprovalActions = true;
          break;
        case 'second-level':
          this.pageTitle = 'Prefund Requests - Second Level Approvals';
          this.showApprovalActions = true;
          break;
        case 'all':
        default:
          this.pageTitle = 'All Prefund Requests';
          this.showApprovalActions = false;
          break;
      }
    });

    this.getBankList();
    this.fetchGlToGlConfigs();
    this.getList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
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

    // Call appropriate service method based on route type
    let serviceCall;
    switch (this.routeType) {
      case 'first-level':
        serviceCall = this.prefundService.queryFirstLevelPrefund(apiQuery);
        break;
      case 'second-level':
        serviceCall = this.prefundService.querySecondLevelPrefund(apiQuery);
        break;
      case 'all':
      default:
        serviceCall = this.prefundService.queryAllPrefund(apiQuery);
        break;
    }

    serviceCall.subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.requestList = [...res.data.data];
        this.isLoading = false;
      },
      error: (err: any) => {
        this.isLoading = false;
        this.alertService.showCommonAlertMessage(
          err?.error?.responseMessage || 'Failed to load prefund requests',
          'ERROR'
        );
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
      return;
    }
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new PrefundRequestFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
  }

  isFilterEmpty(): boolean {
    if (this.routeType === 'all') {
      // For 'all' route: fromDate, toDate, tnxRefNo, glToGlTransferConfigurationId, status
      return !(
        this.queryModel.tnxRefNo ||
        this.queryModel.glToGlTransferConfigurationId ||
        this.queryModel.status ||
        (this.queryModel.fromDate && this.queryModel.toDate)
      );
    } else {
      // For 'first-level' and 'second-level': fromDate, toDate, tnxRefNo, glToGlTransferConfigurationId
      return !(
        this.queryModel.tnxRefNo ||
        this.queryModel.glToGlTransferConfigurationId ||
        (this.queryModel.fromDate && this.queryModel.toDate)
      );
    }
  }

  refreshData() {
    this.getList();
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
    this.remarks = '';
    this.displayDialog = true;
  }

  onApprove() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.selectedRequest.id,
        status: 4, // Approved status
        comments: this.remarks,
      };

      const displayData = {
        'Transaction Reference': this.selectedRequest.tnxRefNo,
        Amount: this.formatNumberWithFourDecimals(this.selectedRequest.amount),
        'From Account': this.selectedRequest.fromAccountNumber,
        'To Account': this.selectedRequest.toAccountNumber,
        'Bank Name': this.selectedRequest.bankName,
        'Branch Name': this.selectedRequest.branchName,
        'Account Name': this.selectedRequest.accountName,
        'Routing Number': this.selectedRequest.routingNumber,
        'User Identity': this.selectedRequest.userIdentity,
        Status: 'Approved',
        Comments: this.remarks,
      };

      let serviceCall;
      if (this.routeType === 'first-level') {
        serviceCall = this.prefundService.updatePrefundFirstLevelStatus(
          payload,
          displayData
        );
      } else if (this.routeType === 'second-level') {
        serviceCall = this.prefundService.updatePrefundSecondLevelStatus(
          payload,
          displayData
        );
      } else {
        // For 'all' route type, no approval action should be available
        this.alertService.showCommonAlertMessage(
          'Approval action not available for this view',
          'ERROR'
        );
        return;
      }

      serviceCall.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res) => {
          if (
            res?.body?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = ITEMS_PER_PAGE;
            this.getList();
          } else {
            this.alertService.showCommonAlertMessage(
              res?.body?.responseMessage || 'Failed to approve request',
              'ERROR'
            );
          }
        },
        error: (err) => {},
      });
      this.displayDialog = false;
      this.remarks = '';
    }
  }

  onReject() {
    if (this.remarks?.trim()) {
      const payload = {
        id: this.selectedRequest.id,
        status: 5, // Rejected status
        comments: this.remarks,
      };

      const displayData = {
        'Transaction Reference': this.selectedRequest.tnxRefNo,
        Amount: this.formatNumberWithFourDecimals(this.selectedRequest.amount),
        'From Account': this.selectedRequest.fromAccountNumber,
        'To Account': this.selectedRequest.toAccountNumber,
        'Bank Name': this.selectedRequest.bankName,
        'Branch Name': this.selectedRequest.branchName,
        'Account Name': this.selectedRequest.accountName,
        'Routing Number': this.selectedRequest.routingNumber,
        'User Identity': this.selectedRequest.userIdentity,
        Status: 'Rejected',
        Comments: this.remarks,
      };

      let serviceCall;
      if (this.routeType === 'first-level') {
        serviceCall = this.prefundService.updatePrefundFirstLevelStatus(
          payload,
          displayData
        );
      } else if (this.routeType === 'second-level') {
        serviceCall = this.prefundService.updatePrefundSecondLevelStatus(
          payload,
          displayData
        );
      } else {
        // For 'all' route type, no rejection action should be available
        this.alertService.showCommonAlertMessage(
          'Rejection action not available for this view',
          'ERROR'
        );
        return;
      }

      serviceCall.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res) => {
          if (
            res?.body?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = ITEMS_PER_PAGE;
            this.getList();
          } else {
            this.alertService.showCommonAlertMessage(
              res?.body?.responseMessage || 'Failed to reject request',
              'ERROR'
            );
          }
        },
        error: (err) => {},
      });
      this.displayDialog = false;
      this.remarks = '';
    }
  }

  getBankList() {
    this.prefundService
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
            this.alertService.showCommonAlertMessage(
              'Failed to load banks',
              'ERROR'
            );
          }
        },
        error: (err) => {
          console.error('Error loading banks:', err);
        },
      });
  }

  fetchGlToGlConfigs() {
    const query = { pageNumber: 0, pageSize: -1 };
    this.settlementService
      .getSettlementConfigurationList(query)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const list = res?.data?.data || res?.data || res || [];
          this.glConfigOptions = (list || []).map((item: any) => ({
            label: item.configurationName || `Configuration #${item.id}`,
            value: item.id,
          }));
        },
        error: () => {
          this.glConfigOptions = [];
        },
      });
  }
}
