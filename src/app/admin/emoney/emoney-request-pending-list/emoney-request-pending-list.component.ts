import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IEmoneyRequestFilter } from '../emoney.model';
import { EmoneyService } from '../emoney.service';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
  UserType,
} from 'src/app/shared/common/common.constant';
import { DistributorEmoneyTableDetailsComponent } from '../../distributor/distributor-emoney-table-details/distributor-emoney-table-details.component';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { HttpClient } from '@angular/common/http';
import { DocumentDownloadService, DownloadRequest } from 'src/app/shared/services/document-download.service';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-emoney-request-pending-list',
  templateUrl: './emoney-request-pending-list.component.html',
  styleUrls: ['./emoney-request-pending-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class EmoneyRequestPendingListComponent {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, 100);
  requestList: any[] = [];
  isLoading = false;
  bankList: { label: string; value: string }[] = [];
  predicate = 'id';
  ascending = true;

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

  constructor(
    protected router: Router,
    protected dialogService: DialogService,
    protected alertService: AlertService,
    protected commonService: CommonService,
    protected emoneyService: EmoneyService,
    protected http: HttpClient,
    protected documentDownloadService: DocumentDownloadService
  ) {}

  ngOnInit(): void {
    this.getBankList();
    this.getList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.isLoading = true;
    this.queryModel.userType = UserType.MERCHANT;
    this.emoneyService.queryChecker(this.queryModel).subscribe({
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
      this.queryModel.bankName ||
      this.queryModel.userIdentity ||
      this.queryModel.tnxRefNo ||
      this.queryModel.toAccountNumber ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = ITEMS_PER_PAGE;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
    this.getList();
    op.hide();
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

  protected downloadAllDocuments(request: any): void {
    if (!request?.uploadedDocumentList?.length) {
      this.alertService.showAlertMessage('INFO', 'No documents to download');
      return;
    }

    const downloadRequest: DownloadRequest = {
      documents: request.uploadedDocumentList.map((doc: any) => ({
        path: doc.path,
        type: doc.type,
        fileName: doc.fileName
      })),
      referenceId: request.tnxRefNo,
      entityName: 'documents'
    };

    this.documentDownloadService.downloadDocuments(downloadRequest).subscribe({
      next: () => {
        // Download completed successfully - service handles success messages
      },
      error: (error) => {
        // Download failed - service handles error messages, but we can add additional logging
        console.error('Document download failed:', error);
      }
    });
  }





  protected isDocumentsDownloading(request: any): boolean {
    return this.documentDownloadService.isDownloadingSync(request?.tnxRefNo || request?.id);
  }

  protected getDocumentCountText(request: any): string {
    const count = request?.uploadedDocumentList?.length || 0;
    return count === 1 ? '1 Doc' : `${count} Docs`;
  }

  protected getDownloadTooltip(request: any): string {
    const count = request?.uploadedDocumentList?.length || 0;
    if (this.isDocumentsDownloading(request)) {
      return 'Downloading documents...';
    }
    return count === 1 ? 'Download document' : `Download ${count} documents as ZIP`;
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
      this.emoneyService.updateStatus(payload).subscribe({
        next: (res) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.queryModel.pageNumber = 0;
          this.queryModel.pageSize = ITEMS_PER_PAGE;
          this.getList();
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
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
      this.emoneyService.updateStatus(payload).subscribe({
        next: (res) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.queryModel.pageNumber = 0;
          this.queryModel.pageSize = ITEMS_PER_PAGE;
          this.getList();
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
      this.displayDialog = false;
      this.remarks = '';
    }
  }
  show(content: string, header: string) {
    this.ref = this.dialogService.open(DistributorEmoneyTableDetailsComponent, {
      data: {
        content: content,
      },
      header: header,
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }
  getBankList() {
    this.emoneyService.bankList().subscribe({
      next: (res) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.bankList = res.body.data.map((bank: any) => ({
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
    });
  }
}
