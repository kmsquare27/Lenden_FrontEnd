import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { EMONEY_STATUS, formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { EmoneyUploadedDocumentDetailsComponent } from '../../emoney/emoney-uploaded-document-details/emoney-uploaded-document-details.component';
import { IEmoneyRequestFilter } from '../../emoney/emoney.model';
import { EmoneyService } from '../../emoney/emoney.service';

@Component({
  selector: 'app-emoney-request-pending-list',
  templateUrl: './payout-pending-request-list.component.html',
  styleUrls: ['./payout-pending-request-list.component.scss'],
  providers: [DialogService],
  standalone: false,
})
export class DistributorPayoutRequestPendingListComponent implements OnInit {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, 10);
  requestList: any[] = [];
  isLoading = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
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

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private emoneyService: EmoneyService
  ) {}

  ngOnInit(): void {
    this.getList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.queryModel.userType = 4;
    this.emoneyService.queryCheckerPayout(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.requestList = [...res.body.data.data];
      },
      error: () => {
        // Handle error silently or log if needed
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) };
    this.getList();
  }

  protected onFilter(op: OverlayPanel) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    if (
      this.queryModel.bankName ||
      this.queryModel.userIdentity ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IEmoneyRequestFilter(0, 10);
    this.getList();
    op.hide();
  }

  closeCommentForm(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.comments = '';
  }

  updateStatus(id: any, status: any) {
    const payload = {
      id,
      status,
      comments: this.comments,
    };
    const type = status === 4 ? 'Approve' : 'Reject';
    this.confirmationService.confirm({
      message: `Are you sure that you want to ${type}?`,
      header: 'Update Status',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: status === 4 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass: status !== 4 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.emoneyService.updatePayoutStatus(payload).subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.queryModel.pageNumber = 0;
            this.queryModel.pageSize = 10;
            this.getList();
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          },
        });
      },
      reject: () => {
        this.alertService.showWarningMessage();
      },
    });

    this.comments = '';
  }

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  protected showDetails(data: any) {
    this.ref = this.dialogService.open(EmoneyUploadedDocumentDetailsComponent, {
      data,
      header: 'Uploaded Documents',
      width: '70%',
      maximizable: true,
    });
  }
}
