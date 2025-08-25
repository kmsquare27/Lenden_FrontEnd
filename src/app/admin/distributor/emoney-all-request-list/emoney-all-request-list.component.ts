import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import * as saveAs from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import {
  EMONEY_STATUS,
  EMONEY_STATUS_STYLE,
  formatFieldToTwoLines,
  formatNumberWithFourDecimals,
} from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IEmoneyRequestFilter } from '../../emoney/emoney.model';
import { EmoneyService } from '../../emoney/emoney.service';
import { DistributorEmoneyTableDetailsComponent } from '../distributor-emoney-table-details/distributor-emoney-table-details.component';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';

@Component({
  selector: 'app-emoney-all-request-list',
  templateUrl: './emoney-all-request-list.component.html',
  styleUrls: ['./emoney-all-request-list.component.scss'],
  providers: [DialogService],
})
export class EmoneyAllRequestListComponent {
  queryModel: IEmoneyRequestFilter = new IEmoneyRequestFilter(0, 10);
  requestList: any[] = [];
  isLoading = false;
  formatFieldToTwoLines = formatFieldToTwoLines;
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
  private copyingFields = new Set<string>();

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
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.queryModel.userType = 4;
    console.log('Fetching data with queryModel:', this.queryModel);
    this.emoneyService.queryAll(this.queryModel).subscribe({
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
      this.queryModel.tnxRefNo ||
      this.queryModel.toAccountNumber ||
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

  protected copyToClipboard(text: string, event: Event): void {
    event.stopPropagation();

    this.copyingFields.add(text);

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          this.showCopySuccess();
          this.resetCopyState(text);
        })
        .catch(() => {
          this.showCopyError();
          this.copyingFields.delete(text);
        });
    } else {
      this.alertService.showAlertMessage(
        'INFO',
        'Copy not supported in this context. Please copy manually.'
      );
      this.copyingFields.delete(text);
    }
  }

  private showCopySuccess(): void {
    this.alertService.showSuccessMessage(
      'Text copied to clipboard!',
      'Copied!'
    );
  }

  private showCopyError(): void {
    this.alertService.showErrorMessage('Failed to copy to clipboard');
  }

  protected getCopyButtonIcon(fieldValue: string): string {
    if (this.copyingFields.has(fieldValue)) {
      return 'pi pi-check';
    }
    return 'pi pi-copy';
  }

  protected getCopyButtonTooltip(fieldValue: string): string {
    if (this.copyingFields.has(fieldValue)) {
      return 'Copied!';
    }
    return 'Copy to clipboard';
  }

  protected isCopying(fieldValue: string): boolean {
    return this.copyingFields.has(fieldValue);
  }

  private resetCopyState(text: string): void {
    setTimeout(() => {
      this.copyingFields.delete(text);
    }, 2000);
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
        this.queryModel.pageSize = 10;
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        console.log(err);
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
