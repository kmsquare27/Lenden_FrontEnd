import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IEmoneyRequestFilter } from '../emoney.model';
import { EmoneyService } from '../emoney.service';
import {
  EMONEY_STATUS,
  formatFieldToTwoLines,
  EMONEY_STATUS_STYLE,
  formatNumberWithFourDecimals,
} from 'src/app/shared/common/common.constant';
import { EmoneyUploadedDocumentDetailsComponent } from '../emoney-uploaded-document-details/emoney-uploaded-document-details.component';
import { DistributorEmoneyTableDetailsComponent } from '../../distributor/distributor-emoney-table-details/distributor-emoney-table-details.component';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';

@Component({
  selector: 'app-emoney-request-pending-list',
  templateUrl: './emoney-request-pending-list.component.html',
  styleUrls: ['./emoney-request-pending-list.component.scss'],
  providers: [DialogService, DynamicDialogRef],
})
export class EmoneyRequestPendingListComponent {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, 10);
  requestList: any[] = [];
  isLoading = false;
  bankList: { label: string; value: string }[] = [];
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
  formatFieldToTwoLines = formatFieldToTwoLines;
  displayDialog: boolean = false;
  selectedRequest: any = null;
  remarks: string = '';
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private emoneyService: EmoneyService
  ) {}

  ngOnInit(): void {
    this.getBankList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.queryModel.userType = 2;
    this.emoneyService.queryChecker(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;
        this.requestList = [...res.body.data.data];
      },
      error: (err: any) => {},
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
    this.queryModel = new IEmoneyRequestFilter(0, 10);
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

  protected async downloadDocument(doc: any, req?: any): Promise<void> {
    if (!doc?.path) return;

    try {
      const res = await fetch(doc.path, { mode: 'cors' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const blob = await res.blob();

      const cd = res.headers.get('content-disposition');
      const headerName = this.parseContentDispositionFilename(cd);
      const filename = this.buildFileName(doc, req, headerName, blob.type);
      const safeName = this.cleanDisplayName(filename);

      const blobUrl = window.URL.createObjectURL(blob);
      const a = window.document.createElement('a');
      a.href = blobUrl;
      a.download = safeName;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      const a = window.document.createElement('a');
      a.href = doc.path;
      a.download = this.cleanDisplayName(this.buildFileName(doc, req));
      a.target = '_blank';
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
    }
  }

  private parseContentDispositionFilename(
    cd: string | null
  ): string | undefined {
    if (!cd) return undefined;
    const utf8 = cd.match(/filename\*=UTF-8''([^;]+)/i);
    if (utf8?.[1]) return decodeURIComponent(utf8[1]);
    const quoted = cd.match(/filename="([^"]+)"/i);
    if (quoted?.[1]) return quoted[1];
    const plain = cd.match(/filename=([^;]+)/i);
    if (plain?.[1]) return plain[1];
    return undefined;
  }

  private buildFileName(
    doc: any,
    req?: any,
    headerName?: string,
    mime?: string
  ): string {
    const urlBase = this.urlBaseName(doc?.path);
    let base =
      headerName ||
      doc?.fileName ||
      doc?.type ||
      urlBase ||
      (req?.tnxRefNo || req?.userIdentity || 'document').toString();

    base = this.sanitizeFileName(base);

    const hasExt = /\.[a-z0-9]{2,6}$/i.test(base);
    if (!hasExt) {
      const ext =
        this.extFrom(doc?.type) ||
        this.extFrom(urlBase) ||
        this.extFromMime(mime) ||
        'jpg';
      base = `${base}.${ext}`;
    }
    return base;
  }

  private urlBaseName(url?: string): string | undefined {
    if (!url) return undefined;
    try {
      const u = new URL(url);
      const last = u.pathname.split('/').pop() || '';
      return last || undefined;
    } catch {
      const last = url.split('?')[0].split('#')[0].split('/').pop() || '';
      return last || undefined;
    }
  }

  private extFrom(name?: string): string | undefined {
    if (!name) return undefined;
    const clean = name.split('?')[0].split('#')[0];
    const last = clean.split('/').pop() || clean;
    const dot = last.lastIndexOf('.');
    return dot > -1 ? last.substring(dot + 1).toLowerCase() : undefined;
  }

  private extFromMime(mime?: string): string | undefined {
    switch ((mime || '').toLowerCase()) {
      case 'image/jpeg':
        return 'jpg';
      case 'image/png':
        return 'png';
      case 'image/svg+xml':
        return 'svg';
      case 'image/webp':
        return 'webp';
      default:
        return undefined;
    }
  }

  private sanitizeFileName(name: string): string {
    return name
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private cleanDisplayName(name: string): string {
    if (!name) return 'document';
    const m = name.match(/\.([a-z0-9]{2,6})$/i);
    const ext = m ? m[0] : '';
    let stem = ext ? name.slice(0, -ext.length) : name;
    stem = stem.replace(/\s*\(\d+\)\s*$/, '');
    stem = stem.replace(/(^|[_\-\s])REC(?=($|[_\-\s]))/gi, '$1');
    stem = stem
      .replace(/^[_\-\s]+|[_\-\s]+$/g, '')
      .replace(/[_\-\s]{2,}/g, ' ');

    const cleaned = (stem || 'document') + (ext || '');
    return this.sanitizeFileName(cleaned);
  }

  protected showDetails(data: any) {
    this.ref = this.dialogService.open(EmoneyUploadedDocumentDetailsComponent, {
      data,
      header: 'Uploaded Documents',
      width: '70%',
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
          this.queryModel.pageSize = 10;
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
          this.queryModel.pageSize = 10;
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
