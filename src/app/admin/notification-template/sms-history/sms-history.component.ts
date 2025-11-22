import { Component, OnInit } from '@angular/core';
import { NotificationTemplateService } from '../notification-template.service';
import {
  SMSHistoryFilter,
  ISMSHistory,
  ISMSHistoryResponse,
} from './sms-history.model';
import saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { TransactionFeatureService } from 'src/app/admin/transaction/transaction-feature/transaction-feature.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { forkJoin, catchError, of } from 'rxjs';
import { TableLazyLoadEvent } from 'primeng/table';
import { GenerateReportService } from 'src/app/shared/services/generate-report.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { format, differenceInDays } from 'date-fns';

@Component({
    selector: 'app-sms-history',
    templateUrl: './sms-history.component.html',
    styleUrls: ['./sms-history.component.scss'],
    standalone: false
})
export class SMSHistoryComponent implements OnInit {
  smsHistoryList: ISMSHistory[] = [];
  totalSize: number = 0;
  queryModel: SMSHistoryFilter = new SMSHistoryFilter();
  statusOptions = [
    { label: 'Success', value: 'SUCCESS' },
    { label: 'Failed', value: 'FAILED' },
    { label: 'Pending', value: 'PENDING' },
  ];

  transactionCategories: any[] = [
    { transactionCategoryName: 'All', transactionCategoryCode: null },
  ];
  transactionFeatures: any[] = [];

  // Download request
  filterRangeInDays: number = 7;
  showDownloadConfirmModal: boolean = false;
  downloadDateRangeText: string = '';
  reportDefinition: any = null;

  // Resend SMS
  showResendConfirmModal: boolean = false;
  selectedSmsForResend: ISMSHistory | null = null;
  resendLoading: boolean = false;

  constructor(
    private notificationTemplateService: NotificationTemplateService,
    private alertService: AlertService,
    private chargeService: ChargeService,
    private transactionFeatureService: TransactionFeatureService,
    private generateReportService: GenerateReportService
  ) {
    // Initialize with default values
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;
  }

  ngOnInit() {
    this.getDropDowns();
    this.loadSMSHistory();
    this.loadDynamicReportDefinition();
  }

  loadDynamicReportDefinition() {
    this.generateReportService
      .getDynamicReportDefinition('R-SMS-HISTORY')
      .subscribe({
        next: (res: any) => {
          const defs = Array.isArray(res?.data) ? res.data : [];
          const def = defs.find((d: any) => d.reportCode === 'R-SMS-HISTORY');
          if (def) {
            this.reportDefinition = def;
            if (def.filterRangeInDays) {
              this.filterRangeInDays = def.filterRangeInDays;
            }
            // Update status options from dynamic parameters if available
            const statusParam = def.dynamicParameterDtoList?.find(
              (p: any) => p.parameterKey === 'status'
            );
            if (
              statusParam?.hasDropdown &&
              Array.isArray(statusParam.dropdownOptionDtoList)
            ) {
              this.statusOptions = statusParam.dropdownOptionDtoList.map(
                (opt: any) => ({
                  label: opt.displayText,
                  value: opt.value,
                })
              );
            }
          }
        },
        error: (err: any) => {
          console.error('Dynamic Report Error:', err);
        },
      });
  }

  private getDropDowns() {
    forkJoin({
      categories: this.chargeService
        .getCategoryCodeDropDown()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      if (res.categories?.data) {
        this.transactionCategories = [
          { transactionCategoryName: 'All', transactionCategoryCode: null },
          ...res.categories.data,
        ];
      }
    });
  }

  getTransactionFeaturesByCategory(categoryCode: any) {
    if (categoryCode != null) {
      this.transactionFeatureService.queryByCategory(categoryCode).subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.transactionFeatures = [...res?.body?.data];
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    } else {
      this.transactionFeatures = [];
    }
  }

  loadSMSHistory(event?: TableLazyLoadEvent) {
    // Create a new filter object for the API call
    const filterParams = new SMSHistoryFilter();

    // Handle pagination and sorting
    if (event) {
      filterParams.pageNumber = event.first! / event.rows!;
      filterParams.pageSize = event.rows!;
      if (event.sortField) {
        filterParams.sortBy = Array.isArray(event.sortField) ? event.sortField[0] : event.sortField;
        filterParams.sortOrder = event.sortOrder === 1 ? 'asc' : 'desc';
      }
    } else {
      filterParams.pageNumber = this.queryModel.pageNumber;
      filterParams.pageSize = this.queryModel.pageSize;
    }

    // Only include filter parameters if they are set
    if (this.queryModel.recipientPhoneNumber) {
      filterParams.recipientPhoneNumber = this.queryModel.recipientPhoneNumber;
    }
    if (this.queryModel.smsStatus) {
      filterParams.smsStatus = this.queryModel.smsStatus;
    }
    if (this.queryModel.transactionCategoryCode) {
      filterParams.transactionCategoryCode =
        this.queryModel.transactionCategoryCode;
    }
    if (this.queryModel.transactionFeatureCode) {
      filterParams.transactionFeatureCode =
        this.queryModel.transactionFeatureCode;
    }
    if (this.queryModel.fromDate) {
      // Format date without timezone conversion
      const date = new Date(this.queryModel.fromDate);
      filterParams.fromDate = format(date, 'yyyy-MM-dd');
    }
    if (this.queryModel.toDate) {
      // Format date without timezone conversion
      const date = new Date(this.queryModel.toDate);
      filterParams.toDate = format(date, 'yyyy-MM-dd');
    }
    if (this.queryModel.transactionRefNo) {
      filterParams.transactionRefNo = this.queryModel.transactionRefNo;
    }

    this.notificationTemplateService.getSMSHistory(filterParams).subscribe({
      next: (res: ISMSHistoryResponse) => {
        if (res && res.responseCode === 'S100000' && res.data) {
          this.smsHistoryList = res.data.data;
          this.totalSize = res.data.totalItems;
        } else {
          this.smsHistoryList = [];
          this.totalSize = 0;
          this.alertService.showErrorMessage('No data found');
        }
      },
      error: (err: any) => {
        this.smsHistoryList = [];
        this.totalSize = 0;
        if (err.error) {
          this.alertService.showResponseAlert(
            err.error.responseCode,
            err.error.responseMessage
          );
        } else {
          this.alertService.showErrorMessage('Failed to load SMS history');
        }
      },
    });
  }

  onFilter(op: OverlayPanel) {
    // Reset to first page when applying filters
    this.queryModel.pageNumber = 0;
    this.loadSMSHistory();
    op.hide();
  }

  resetFilter(op: OverlayPanel) {
    this.queryModel = new SMSHistoryFilter();
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;
    this.loadSMSHistory();
    op.hide();
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'SUCCESS':
        return 'bg-green-100 text-green-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return '';
    }
  }

  validateAndRequestDownload() {
    // Validate date range for download only
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      const from = new Date(this.queryModel.fromDate);
      const to = new Date(this.queryModel.toDate);
      const diffDays = differenceInDays(to, from) + 1; // +1 for inclusive date range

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
      // Default to today
      const today = new Date();
      this.downloadDateRangeText = today.toLocaleDateString();
    }

    this.showDownloadConfirmModal = true;
  }

  confirmDownload() {
    const payload: any = {
      reportCode: 'R-SMS-HISTORY',
    };

    // Map filter values to dynamic report parameters
    if (this.queryModel.recipientPhoneNumber) {
      payload.userIdentity = this.queryModel.recipientPhoneNumber;
    }
    if (this.queryModel.smsStatus) {
      payload.status = this.queryModel.smsStatus;
    }

    // Handle date range - if no dates selected, default to today
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      const from = new Date(this.queryModel.fromDate);
      const to = new Date(this.queryModel.toDate);
      payload.fromDate = format(from, 'yyyy-MM-dd');
      payload.toDate = format(to, 'yyyy-MM-dd');
    } else {
      // Default to today if no date is selected
      const today = new Date();
      payload.fromDate = format(today, 'yyyy-MM-dd');
      payload.toDate = format(today, 'yyyy-MM-dd');
    }

    this.generateReportService.generateDynamicReport(payload).subscribe({
      next: (res) => {
        this.showDownloadConfirmModal = false;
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
        this.alertService.showErrorMessage('Error requesting report generation');
      },
    });
  }

  cancelDownload() {
    this.showDownloadConfirmModal = false;
  }

  onDownloadRequest() {
    this.validateAndRequestDownload();
  }

  downloadFile(res: any) {
    const fileName = `SMS History Report ${
      new Date().toISOString().split('T')[0]
    }`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', {
      type: 'application/xlsx',
    });
    saveAs(file);
  }

  onResendClick(sms: ISMSHistory) {
    this.selectedSmsForResend = sms;
    // Only show confirmation if status is not FAILED
    if (sms.status !== 'FAILED') {
      this.showResendConfirmModal = true;
    } else {
      // Directly resend if status is FAILED
      this.confirmResend();
    }
  }

  confirmResend() {
    if (!this.selectedSmsForResend) return;

    this.resendLoading = true;
    const requestId = this.selectedSmsForResend.requestId;

    this.notificationTemplateService.resendSMS(requestId).subscribe({
      next: (res: any) => {
        this.resendLoading = false;
        this.showResendConfirmModal = false;
        if (res?.responseCode === 'S100000') {
          this.alertService.showSuccessMessage(
            res.responseMessage || 'SMS resent successfully'
          );
          // Reload the table to reflect any changes
          this.loadSMSHistory();
        } else {
          this.alertService.showErrorMessage(
            res?.responseMessage || 'Failed to resend SMS'
          );
        }
        this.selectedSmsForResend = null;
      },
      error: (err: any) => {
        this.resendLoading = false;
        this.showResendConfirmModal = false;
        this.selectedSmsForResend = null;
        if (err.error) {
          this.alertService.showResponseAlert(
            err.error.responseCode,
            err.error.responseMessage
          );
        } else {
          this.alertService.showErrorMessage('Failed to resend SMS');
        }
      },
    });
  }

  cancelResend() {
    this.showResendConfirmModal = false;
    this.selectedSmsForResend = null;
  }
}
