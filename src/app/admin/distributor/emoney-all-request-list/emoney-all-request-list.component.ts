import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import * as saveAs from 'file-saver';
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
import { GenerateReportService } from 'src/app/shared/services/generate-report.service';

const ITEMS_PER_PAGE = 100;

@Component({
  selector: 'app-emoney-all-request-list',
  templateUrl: './emoney-all-request-list.component.html',
  styleUrls: ['./emoney-all-request-list.component.scss'],
  providers: [DialogService],
})
export class EmoneyAllRequestListComponent implements OnInit {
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
  reportDefinition: any = null;
  filterRangeInDays: number = 31;
  showDownloadConfirmModal: boolean = false;
  downloadDateRangeText: string = '';

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private emoneyService: EmoneyService,
    private http: HttpClient,
    private generateReportService: GenerateReportService
  ) {}

  ngOnInit(): void {
    this.getBankList();
    this.getList();
    this.loadDynamicReportDefinition();
  }

  loadDynamicReportDefinition() {
    this.generateReportService
      .getDynamicReportDefinition('R-DISTRIBUTOR-ALL-E-MONEY')
      .subscribe({
        next: (res: any) => {
          console.log(
            'Dynamic Report Response for R-DISTRIBUTOR-ALL-E-MONEY:',
            res
          );
          if (res?.responseCode === 'S100000') {
            const defs = Array.isArray(res?.data) ? res.data : [];
            const def = defs.find(
              (d: any) => d.reportCode === 'R-DISTRIBUTOR-ALL-E-MONEY'
            );
            if (def) {
              this.reportDefinition = def;
              if (def.filterRangeInDays) {
                this.filterRangeInDays = def.filterRangeInDays;
              }
            }
          }
        },
        error: (err: any) => {},
      });
  }

  validateAndRequestDownload() {
    // Validate date range for download only
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      const from = new Date(this.queryModel.fromDate);
      const to = new Date(this.queryModel.toDate);
      const diffTime = Math.abs(to.getTime() - from.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > this.filterRangeInDays) {
        this.alertService.showErrorMessage(
          `Download request date range cannot exceed ${this.filterRangeInDays} days. Please adjust the date range for download.`
        );
        return;
      }

      this.downloadDateRangeText = `${from.toLocaleDateString()} to ${to.toLocaleDateString()}`;
    } else if (this.queryModel.fromDate || this.queryModel.toDate) {
      // If only one date is selected, show error
      this.alertService.showErrorMessage(
        'Please select both From Date and To Date for download request.'
      );
      return;
    } else {
      // Default to today if no date is selected
      const today = new Date();
      this.downloadDateRangeText = today.toLocaleDateString();
    }

    this.showDownloadConfirmModal = true;
  }

  confirmDownload() {
    const payload: any = {
      reportCode: 'R-DISTRIBUTOR-ALL-E-MONEY',
    };

    // Map filter values to dynamic report parameters
    payload.userType = UserType.DISTRIBUTOR; // Always set for distributor

    if (this.queryModel.userIdentity) {
      payload.userIdentity = this.queryModel.userIdentity;
    }
    if (this.queryModel.bankName) {
      payload.bankName = this.queryModel.bankName;
    }
    if (this.queryModel.tnxRefNo) {
      payload.tnxRefNo = this.queryModel.tnxRefNo;
    }
    if (this.queryModel.toAccountNumber) {
      payload.toAccountNumber = this.queryModel.toAccountNumber;
    }
    
    // Handle date range - if no dates selected, default to today
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      const from = new Date(this.queryModel.fromDate);
      const to = new Date(this.queryModel.toDate);
      payload.fromDate = from.toISOString().split('T')[0];
      payload.toDate = to.toISOString().split('T')[0];
    } else {
      // Default to today if no date is selected
      const today = new Date();
      payload.fromDate = today.toISOString().split('T')[0];
      payload.toDate = today.toISOString().split('T')[0];
    }

    console.log('Download Request Payload:', payload);

    this.generateReportService.generateDynamicReport(payload).subscribe({
      next: (res) => {
        this.showDownloadConfirmModal = false;
        console.log('Generate Report Response:', res);
        if (res?.responseCode === 'S100000') {
          this.alertService.showSuccessMessage(
            res.responseMessage || 'Report generation requested successfully'
          );
        } else {
          this.alertService.showErrorMessage(
            res?.responseMessage || 'Failed to request report generation'
          );
        }
      },
      error: (err) => {
        this.showDownloadConfirmModal = false;
        console.error('Generate Report Error:', err);
        this.alertService.showErrorMessage(
          'Error requesting report generation'
        );
      },
    });
  }

  cancelDownload() {
    this.showDownloadConfirmModal = false;
  }

  onDownloadRequest() {
    this.validateAndRequestDownload();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.queryModel.userType = UserType.DISTRIBUTOR;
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
