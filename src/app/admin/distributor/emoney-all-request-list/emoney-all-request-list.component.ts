import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
  UserType,
} from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IEmoneyRequestFilter } from '../../emoney/emoney.model';
import { EmoneyService } from '../../emoney/emoney.service';
import { DistributorEmoneyTableDetailsComponent } from '../distributor-emoney-table-details/distributor-emoney-table-details.component';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { DocumentDownloadService, DownloadRequest } from 'src/app/shared/services/document-download.service';
import { saveAs } from 'file-saver';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-emoney-all-request-list',
  templateUrl: './emoney-all-request-list.component.html',
  styleUrls: ['./emoney-all-request-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class EmoneyAllRequestListComponent implements OnInit {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, ITEMS_PER_PAGE);
  requestList: any[] = [];
  isLoading = false;
  predicate = 'id';
  ascending = true;
  bankList: { label: string; value: string }[] = [];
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
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private emoneyService: EmoneyService,
    private http: HttpClient,
    public documentDownloadService: DocumentDownloadService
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
    this.queryModel.userType = UserType.DISTRIBUTOR;
    this.emoneyService.queryAll(this.queryModel).subscribe({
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

  getEmoneyStatus(value: any) {
    return this.emoneyStatus.find((el) => el.value == value)?.label ?? '';
  }

  getEmoneyStatusClass(value: any): string {
    const key = String(value);
    return EMONEY_STATUS_STYLE[key] ?? 'bg-blue-100 text-blue-800';
  }

  /**
   * Download documents using the reusable service
   */
  protected downloadAllDocuments(request: any): void {
    if (!request?.uploadedDocumentList?.length || !request?.tnxRefNo) {
      this.alertService.showErrorMessage('No documents available for download');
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

  /**
   * Get download button text using the service
   */
  protected getDocumentCountText(request: any): string {
    const count = request?.uploadedDocumentList?.length || 0;
    const downloadId = request?.tnxRefNo || '';
    return this.documentDownloadService.getDownloadButtonText(count, downloadId);
  }

  /**
   * Get download tooltip using the service
   */
  protected getDownloadTooltip(request: any): string {
    const count = request?.uploadedDocumentList?.length || 0;
    const downloadId = request?.tnxRefNo || '';
    return this.documentDownloadService.getDownloadTooltip(count, downloadId);
  }

  /**
   * Check if documents are currently downloading
   */
  protected isDocumentsDownloading(request: any): boolean {
    const downloadId = request?.tnxRefNo || '';
    return this.documentDownloadService.isDownloadingSync(downloadId);
  }

  // Public method to refresh data (can be called from template)
  refreshData() {
    this.getList();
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

  getImageUrl(imageUrl: string) {
    return this.commonService.getImageUrl(imageUrl);
  }

  exportReport() {
    this.queryModel.pageSize = -1;
    this.emoneyService.exportRequestHistory(this.queryModel).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
        this.queryModel.pageSize = ITEMS_PER_PAGE;
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        // console.log(err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  downloadFile(res: any) {
    const fileName = 'e-money-request-history';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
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
