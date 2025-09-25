import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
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
import { IEmoneyRequestFilter } from '../../emoney/emoney.model';
import { EmoneyService } from '../../emoney/emoney.service';
import { DistributorEmoneyTableDetailsComponent } from '../distributor-emoney-table-details/distributor-emoney-table-details.component';
import * as JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { HttpClient } from '@angular/common/http';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-emoney-request-pending-list',
  templateUrl: './emoney-pending-request-list.component.html',
  styleUrls: ['./emoney-pending-request-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class DistributorEmoneyRequestPendingListComponent implements OnInit {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(
    0,
    ITEMS_PER_PAGE
  );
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
  isDownloadingDocs = new Set<string>();

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private emoneyService: EmoneyService,
    private http: HttpClient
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
    this.queryModel.userType = 4;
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

  protected downloadDocument(doc: any, req?: any): void {
    if (!doc?.path) return;
    const filename = this.getSimpleFileName(doc, req);
    this.http.get(doc.path, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => {
        const link = document.createElement('a');
        link.href = doc.path;
        link.download = filename;
        link.target = '_blank';
        link.click();
      },
    });
  }

  private getSimpleFileName(doc: any, req?: any): string {
    let name = doc?.type || doc?.fileName || 'document';
    if (req?.tnxRefNo) {
      name = `${req.tnxRefNo}_${name}`;
    }
    if (!name.includes('.')) {
      const ext = this.getFileExtension(doc?.path) || 'jpg';
      name = `${name}.${ext}`;
    }
    return name.replace(/[<>:"/\\|?*]/g, '_');
  }

  private getFileExtension(path?: string): string | null {
    if (!path) return null;
    const match = path.match(/\.([a-zA-Z0-9]+)(\?|$)/);
    return match ? match[1].toLowerCase() : null;
  }

  protected async downloadAllDocuments(request: any): Promise<void> {
    if (!request?.uploadedDocumentList?.length || !request?.tnxRefNo) {
      this.alertService.showErrorMessage('No documents available for download');
      return;
    }

    const requestId = request.tnxRefNo;
    this.isDownloadingDocs.add(requestId);

    try {
      const zip = new JSZip();
      const downloadPromises: Promise<void>[] = [];

      for (let i = 0; i < request.uploadedDocumentList.length; i++) {
        const doc = request.uploadedDocumentList[i];
        if (!doc?.path) continue;

        const promise = this.addDocumentToZip(zip, doc, request, i);
        downloadPromises.push(promise);
      }

      // Wait for all documents to be added to zip
      await Promise.all(downloadPromises);

      if (downloadPromises.length === 0) {
        throw new Error('No valid documents found');
      }

      // Generate and download the zip file
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipFileName = `${request.tnxRefNo}_documents.zip`;
      saveAs(zipBlob, zipFileName);

      this.alertService.showSuccessMessage(
        `Successfully downloaded ${downloadPromises.length} documents as ZIP`,
        'Download Complete'
      );
    } catch (error) {
      console.error('Error creating ZIP file:', error);
      this.alertService.showErrorMessage(
        'Failed to create ZIP file. Some documents may not be accessible.',
        'Download Error'
      );
    } finally {
      this.isDownloadingDocs.delete(requestId);
    }
  }

  private async addDocumentToZip(
    zip: JSZip,
    doc: any,
    request: any,
    index: number
  ): Promise<void> {
    try {
      // Add timeout for large files (30 seconds)
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Download timeout')), 30000);
      });

      const downloadPromise = this.http
        .get(doc.path, { responseType: 'blob' })
        .toPromise();
      const response = await Promise.race([downloadPromise, timeoutPromise]);

      if (response) {
        const filename = this.getZipFileName(doc, request, index);
        zip.file(filename, response);
      }
    } catch (error) {
      console.warn(`Failed to download document: ${doc.path}`, error);
      // Add a text file indicating the failed download
      const filename = this.getZipFileName(doc, request, index).replace(
        /\.[^/.]+$/,
        '.txt'
      );
      const errorMessage = `Failed to download: ${doc.path}\nError: ${
        error instanceof Error ? error.message : 'Unknown error'
      }`;
      zip.file(filename, errorMessage);
    }
  }

  private getZipFileName(doc: any, request: any, index: number): string {
    let name = doc?.type || doc?.fileName || `document_${index + 1}`;

    // Add file extension if not present
    if (!name.includes('.')) {
      const ext = this.getFileExtension(doc?.path) || 'jpg';
      name = `${name}.${ext}`;
    }

    // Clean filename for ZIP compatibility and ensure uniqueness
    name = name.replace(/[<>:"/\\|?*]/g, '_');

    // Add index prefix to ensure uniqueness in ZIP
    return `${String(index + 1).padStart(2, '0')}_${name}`;
  }

  protected getDownloadTooltip(request: any): string {
    const count = request?.uploadedDocumentList?.length || 0;
    if (this.isDownloadingDocs.has(request?.tnxRefNo)) {
      return 'Downloading documents...';
    }
    return count === 1
      ? 'Download 1 document as ZIP'
      : `Download all ${count} documents as ZIP`;
  }

  protected getDocumentCountText(request: any): string {
    const count = request?.uploadedDocumentList?.length || 0;
    if (this.isDownloadingDocs.has(request?.tnxRefNo)) {
      return 'Downloading...';
    }
    return count === 1 ? '1 Document' : `${count} Documents`;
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
      error: (err) => {
        console.error('Error loading banks:', err);
      },
    });
  }
}
