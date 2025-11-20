import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
  getOnlyStatusList,
} from 'src/app/shared/common/common.constant';
import { UserType } from '../../transaction/settlement-configuration/settlement-configuration.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IEmoneyRequestFilter } from '../../emoney/emoney.model';
import { EmoneyService } from '../../emoney/emoney.service';
import { EmoneyUploadedDocumentDetailsComponent } from '../../emoney/emoney-uploaded-document-details/emoney-uploaded-document-details.component';
import { saveAs } from 'file-saver';
import { Subject, takeUntil } from 'rxjs';
import { PayoutService } from '../payout.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { format } from 'date-fns';

@Component({
  selector: 'app-payout-all-request-list',
  templateUrl: './payout-all-request-list.component.html',
  styleUrls: ['./payout-all-request-list.component.scss'],
  providers: [DialogService],
})
export class PayoutAllRequestListComponent implements OnInit, OnDestroy {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, 10);
  requestList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;
  bankList: { label: string; value: string }[] = [];

  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];
  ref: DynamicDialogRef | any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  emoneyStatus: any = [];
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
    this.emoneyStatus = getOnlyStatusList(true);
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
    this.queryModel.userType = UserType.Merchant;
    const payload = this.buildQueryPayload();
    this.emoneyService.queryPayoutAll(payload).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          return;
        }
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.requestList = [...res.body.data.data];
      },
      error: (err: any) => {
        this.isLoading = false;
      },
    });
  }

  protected loadData(event: LazyLoadEvent) {
    this.isLoading = true;
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected showDetails(data: any) {
    this.ref = this.dialogService.open(EmoneyUploadedDocumentDetailsComponent, {
      data,
      header: 'Uploaded Documents',
      width: '70%',
      maximizable: true,
    });
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    // Keep datepicker values as Date objects for UI display; do not convert to strings here
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate as any);
      this.queryModel.toDate = new Date(this.queryModel.toDate as any);
    }

    if (!this.isFilterEmpty()) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    if (this.isFilterEmpty()) {
      return; // prevent reset when all fields are empty
    }
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IEmoneyRequestFilter(0, 10);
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
      this.queryModel.status ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    );
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el: any) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return (EMONEY_STATUS_STYLE as any)[key] ?? 'bg-blue-100 text-blue-800';
  }

  exportReport() {
    const payload = this.buildQueryPayload();
    this.emoneyService.exportRequestHistory(payload).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
      },
      error: (err: any) => {},
    });
  }

  private buildQueryPayload(): any {
    const payload: any = { ...this.queryModel };
    if (payload.fromDate) {
      const d = new Date(payload.fromDate);
      payload.fromDate = format(d, 'yyyy-MM-dd');
    }
    if (payload.toDate) {
      const d = new Date(payload.toDate);
      payload.toDate = format(d, 'yyyy-MM-dd');
    }
    return payload;
  }

  downloadFile(res: any) {
    const fileName = 'merchant-refund-requests';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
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
}
