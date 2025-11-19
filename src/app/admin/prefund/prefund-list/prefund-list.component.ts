import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { PrefundRequestFilter } from '../prefund.model';
import { PrefundService } from '../prefund.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { Subject, takeUntil } from 'rxjs';
import { SettlementConfigurationService } from 'src/app/admin/transaction/settlement-configuration/settlement-configuration.service';
import { ReconciliationService } from '../../reconciliation/reconciliation.service';
import { SettlementConfigRateCardDetailsComponent } from '../../transaction/settlement-configuration/settlement-config-rate-card-details/settlement-config-rate-card-details.component';
import { format } from 'date-fns';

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
  glConfigOptions: { label: string; value: number }[] = [];
  glAccounts: any[] = [];
  totalSize = 0;
  pageTitle: string = 'Prefund Requests';
  routeType: RouteType = 'all';
  showApprovalActions = false;

  ref: DynamicDialogRef | any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  readonly statusOption = [
    { name: 'Pending', value: 'PENDING' },
    { name: 'Approved', value: 'APPROVED' },
    { name: 'Rejected', value: 'REJECTED' },
    { name: 'Executed', value: 'EXECUTED' },
  ];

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
    private settlementService: SettlementConfigurationService,
    private reconciliationService: ReconciliationService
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

    // Load GL accounts (for rate card and name mapping)
    this.loadGlAccounts();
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
      apiQuery.fromDate = format(fromDate, 'yyyy-MM-dd');
    }
    if (apiQuery.toDate) {
      const toDate = new Date(apiQuery.toDate);
      apiQuery.toDate = format(toDate, 'yyyy-MM-dd');
    }

    // Call appropriate service method based on route type (same response shape)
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
        this.isLoading = false;

        if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            'ERROR'
          );
          this.requestList = [];
          this.totalSize = 0;
          return;
        }

        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.requestList = [...res.data.data];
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
      // For 'all' route: fromDate, toDate, transactionRefNo, glToGlTransferId, status
      return !(
        this.queryModel.transactionRefNo ||
        this.queryModel.glToGlTransferId ||
        this.queryModel.status ||
        (this.queryModel.fromDate && this.queryModel.toDate)
      );
    } else {
      // For 'first-level' and 'second-level': fromDate, toDate, transactionRefNo, glToGlTransferId
      return !(
        this.queryModel.transactionRefNo ||
        this.queryModel.glToGlTransferId ||
        (this.queryModel.fromDate && this.queryModel.toDate)
      );
    }
  }

  refreshData() {
    this.getList();
  }

  getStatusSeverity(value: any): string {
    const key = String(value);
    switch (key) {
      case 'PENDING':
        return 'warning';
      case 'APPROVED':
        return 'success';
      case 'REJECTED':
        return 'danger';
      case 'EXECUTED':
        return 'info';
      default:
        return 'secondary';
    }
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
        status: 4, // 'APPROVED'
        comments: this.remarks,
      };

      let serviceCall;
      if (this.routeType === 'first-level') {
        serviceCall =
          this.prefundService.updatePrefundFirstLevelStatus(payload);
      } else if (this.routeType === 'second-level') {
        serviceCall =
          this.prefundService.updatePrefundSecondLevelStatus(payload);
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
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
            );
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = ITEMS_PER_PAGE;
            this.getList();
          } else {
            this.alertService.showErrorMessage(res.responseMessage);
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
        status: 5, // 'REJECTED'
        comments: this.remarks,
      };

      let serviceCall;
      if (this.routeType === 'first-level') {
        serviceCall =
          this.prefundService.updatePrefundFirstLevelStatus(payload);
      } else if (this.routeType === 'second-level') {
        serviceCall =
          this.prefundService.updatePrefundSecondLevelStatus(payload);
      } else {
        // For 'all' route type, no rejection action should be available
        this.alertService.showErrorMessage(
          'Rejection action not available for this view'
        );
        return;
      }

      serviceCall.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
            );
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = ITEMS_PER_PAGE;
            this.getList();
          } else {
            this.alertService.showErrorMessage(
              res.responseMessage || 'Failed to reject request'
            );
          }
        },
        error: (err) => {},
      });
      this.displayDialog = false;
      this.remarks = '';
    }
  }

  loadGlAccounts() {
    this.reconciliationService
      .getAllGlAccounts()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.glAccounts = res?.data || [];
        },
        error: () => {
          this.glAccounts = [];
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

  getGlAccountName(id: number | string | null | undefined): string {
    if (!id) return '-';
    const acc = this.glAccounts.find((a: any) => a.id === +id);
    return acc?.name || String(id);
  }

  showRateCard(event: Event, rateCard: string) {
    event.stopPropagation();
    try {
      if (rateCard && rateCard.trim() !== '' && rateCard !== '{}') {
        const parsed = JSON.parse(rateCard);
        this.mapRateCardAccountNames(parsed);
        this.dialogService.open(SettlementConfigRateCardDetailsComponent, {
          header: 'Rate Card Details',
          width: '50%',
          data: { rateCard: parsed },
          baseZIndex: 10000,
          contentStyle: { 'max-height': '500px', overflow: 'auto' },
        });
      }
    } catch (e) {
      this.alertService.showCommonAlertMessage(
        'Invalid rate card format',
        'ERROR'
      );
    }
  }

  private mapRateCardAccountNames(rateCard: any): void {
    const mapAccountName = (obj: any) => {
      if (obj && obj.account) {
        const account = this.glAccounts.find(
          (acc: any) => acc.id === +obj.account
        );
        obj.accountName = account?.name || '-';
      }
    };
    if (rateCard.preSettlement) {
      Object.keys(rateCard.preSettlement).forEach((k) =>
        mapAccountName(rateCard.preSettlement[k])
      );
    }
    if (rateCard.postSettlement) {
      Object.keys(rateCard.postSettlement).forEach((k) =>
        mapAccountName(rateCard.postSettlement[k])
      );
    }
    if (rateCard.debitFromLiabilityAccount)
      mapAccountName(rateCard.debitFromLiabilityAccount);
    if (rateCard.creditToTCSAccount)
      mapAccountName(rateCard.creditToTCSAccount);
  }
}
