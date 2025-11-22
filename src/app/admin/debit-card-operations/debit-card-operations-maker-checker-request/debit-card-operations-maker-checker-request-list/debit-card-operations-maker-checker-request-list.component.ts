import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IMakerCheckerRequest,
  IMakerCheckerRequestFilter,
} from '../debit-card-operations-maker-checker-request';
import { DebitCardOperationsMakerCheckerRequestDetailsComponent } from '../debit-card-operations-maker-checker-request-details/debit-card-operations-maker-checker-request-details.component';

@Component({
    selector: 'app-maker-checker-request-list',
    templateUrl: './debit-card-operations-maker-checker-request-list.component.html',
    styleUrls: [
        './debit-card-operations-maker-checker-request-list.component.scss',
    ],
    providers: [DialogService],
    standalone: false
})
export class DebitCardOperationsMakerCheckerRequestListComponent {
  queryModel: IMakerCheckerRequestFilter = new IMakerCheckerRequestFilter(
    0,
    10
  );
  requestList: IMakerCheckerRequest[] | any[] = [];
  isLoading = false;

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

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {}

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.tempRequestService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.requestList = [...res.data.data].filter(
          (elem) =>
            elem.featureCode === 'BANK ACTIVATION' ||
            elem.featureCode === 'ADD_BANK_CONFIGURATION' ||
            elem.featureCode === 'REQUISITION_RECTIFICATION' || 
            elem.featureCode === 'UPDATE_BANK_CONFIGURATION' 
        );
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = this.requestList.length;
        this.totalSize = this.requestList.length;
      },
      error: (err: any) => {
        console.log(err);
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
    if (this.queryModel.fromDate && this.queryModel.toDate) {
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
      this.queryModel.featureCode ||
      this.queryModel.createdBy ||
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
    this.queryModel = new IMakerCheckerRequestFilter(0, 10);
    this.getList();
    op.hide();
  }

  showDetails(data: any) {
    this.ref = this.dialogService.open(
      DebitCardOperationsMakerCheckerRequestDetailsComponent,
      {
        data,
        header: data.featureCode,
        width: '70%',
        maximizable: true,
      }
    );

    this.ref.onClose.subscribe((data: any) => {
      this.getList();
    });
  }

  updateStatus(id: any, status: any) {
    const type = status === 1 ? 'Approve' : 'Reject';
    this.confirmationService.confirm({
      message: `Are you sure that you want to ${type}?`,
      header: 'Update Status',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass:
        status === 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass:
        status !== 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.tempRequestService.checkRequest(id, status).subscribe({
          next: (res) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.getList();
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
      },
      reject: () => {
        this.alertService.showWarningMessage();
      },
    });
  }

  ngOnDestroy() {
    if (this.ref) {
      this.ref.close();
    }
  }
}
