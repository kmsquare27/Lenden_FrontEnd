import { Component, NgZone, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ErrorMessage } from '../../../shared/Entity/error-message.enum';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { ReportService } from '../report.service';
import {
  GlAccountStatementResponse,
  GlAccountStatementData,
} from '../gl-account-statement.model';
import { JournalService } from '../../journal/journal.service';

@Component({
    selector: 'app-biller-account-statement',
    templateUrl: './biller-account-statement.component.html',
    styleUrls: ['./biller-account-statement.component.scss'],
    standalone: false
})
export class BillerAccountStatementComponent implements OnInit {
  maxFromDate: Date = new Date();
  minFromDate: Date = new Date(1900, 0, 1);
  maxToDate: Date = new Date();
  minToDate: Date = new Date(1900, 0, 1);

  billerStatementForm!: FormGroup;
  today: Date = new Date();
  statementData: GlAccountStatementData | null = null;
  isExporting = false;
  glAccounts: { id: number; name: string }[] = [];

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private reportService: ReportService,
    private alertService: AlertService,
    private formBuilder: FormBuilder,
    private ngZone: NgZone,
    private journalService: JournalService
  ) {}

  ngOnInit(): void {
    this.initiateForm();
    this.loadGlAccounts();
  }

  loadGlAccounts(): void {
    this.journalService.getJournalEntries().subscribe({
      next: (res: any) => {
        console.log('Full API Response:', res); // Debug log

        // Check if response has the expected nested data structure
        if (res.data?.data && Array.isArray(res.data.data)) {
          this.glAccounts = res.data.data.map((account: any) => ({
            id: account.glAccountId, // Using glAccountId from the response
            name: account.glAccountName, // Using glAccountName from the response
          }));
          console.log('GL Accounts loaded:', this.glAccounts);
        } else {
          console.warn('Unexpected response format:', res);
          this.alertService.showCommonAlertMessage(
            'Unexpected data format received from server',
            'ERROR'
          );
        }
      },
      error: (err) => {
        console.error('Error loading GL accounts:', err);
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Error loading GL accounts',
          err.error?.responseCode || 'ERROR'
        );
      },
    });
  }

  initiateForm(): void {
    this.billerStatementForm = this.formBuilder.group({
      glAccountId: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      endDate: ['', Validators.required],
      startDate: ['', Validators.required],
    });
  }

  onDateSelect(event: any, type: string): void {
    const selectedDate = new Date(event);

    if (!isNaN(selectedDate.getTime())) {
      if (type.toLowerCase() === 'start') {
        this.minToDate = new Date(selectedDate);
      }
    }
  }

  private formatDate(date: Date): string {
    if (!date) return '';

    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
  getSelectedAccountName(): string {
    const selectedId = this.billerStatementForm.get('glAccountId')?.value;
    const selectedAccount = this.glAccounts.find(
      (account) => account.id === selectedId
    );
    return selectedAccount ? selectedAccount.name : '';
  }

  checkDateValidity(): void {
    // Add null check for the form
    if (!this.billerStatementForm) {
      console.error('Form is not initialized');
      return;
    }

    const startDateControl = this.billerStatementForm.get('startDate');
    const endDateControl = this.billerStatementForm.get('endDate');

    // Add null checks for form controls
    if (!startDateControl || !endDateControl) {
      console.error('Form controls not found');
      return;
    }

    const startDate = startDateControl.value;
    const endDate = endDateControl.value;

    if (startDate && endDate && startDate > endDate) {
      startDateControl.setErrors({ greaterThanEndDate: true });
      endDateControl.setErrors({ lessThanStartDate: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.GREATER_THAN_END_DATE,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      startDateControl.setErrors(null);
      endDateControl.setErrors(null);
    }

    if (startDate && startDate > this.today) {
      startDateControl.setErrors({ greaterThanToday: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.START_DATE_GREATER_THAN_TODAY,
        ResponseCodeEnum.DATE_ERROR
      );
    } else if (startDateControl.hasError('greaterThanToday')) {
      startDateControl.setErrors(null);
    }

    if (endDate && endDate > this.today) {
      endDateControl.setErrors({ greaterThanToday: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.END_DATE_GREATER_THAN_TODAY,
        ResponseCodeEnum.DATE_ERROR
      );
    } else if (endDateControl.hasError('greaterThanToday')) {
      endDateControl.setErrors(null);
    }
  }
  export(): void {
    this.checkDateValidity();

    if (this.billerStatementForm?.invalid) {
      return;
    }
    this.isExporting = true;

    const startDate = this.formatDate(
      new Date(this.billerStatementForm.value.startDate)
    );
    const endDate = this.formatDate(
      new Date(this.billerStatementForm.value.endDate)
    );
    const glAccountId = this.billerStatementForm.value.glAccountId;

    this.reportService
      .exportGLAccountStatement(startDate, endDate, glAccountId) // Updated service method name
      .subscribe({
        next: (res: any) => {
          this.isExporting = false;
          if (res.byteLength < 100) {
            // Generic check for small files (likely errors)
            this.handleExportErrorResponse(res);
          } else {
            this.downloadExcelFile(res); // Updated download method
          }
        },
        error: (err: any) => {
          this.isExporting = false;
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Export failed',
            err.error?.responseCode || 'ERROR'
          );
        },
      });
  }
  private handleExportErrorResponse(res: ArrayBuffer): void {
    try {
      const decoder = new TextDecoder('utf-8');
      const decoded = decoder.decode(res);
      const parsed = JSON.parse(decoded);
      this.alertService.showCommonAlertMessage(
        parsed.responseMessage || 'Export failed',
        parsed.responseCode || 'ERROR'
      );
    } catch (e) {
      this.alertService.showCommonAlertMessage(
        'Received invalid file data',
        'ERROR'
      );
    }
  }

  downloadExcelFile(res: any): void {
    try {
      const data =
        res instanceof ArrayBuffer ? res : new Uint8Array(res).buffer;
      const blob = new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const url = window.URL.createObjectURL(blob);
      const fileName = `GL-Account-${this.billerStatementForm?.value.glAccountId}-Statement-Report.xlsx`;
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.style.display = 'none';

      document.body.appendChild(link);
      link.click();

      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
    } catch (error) {
      console.error('Error downloading file:', error);
      this.alertService.showCommonAlertMessage(
        'Failed to download Excel file',
        'ERROR'
      );
    }
  }

  searchStatement(): void {
    this.checkDateValidity();

    if (this.billerStatementForm?.invalid) {
      return;
    }

    const startDate = this.formatDate(
      new Date(this.billerStatementForm.value.startDate)
    );
    const endDate = this.formatDate(
      new Date(this.billerStatementForm.value.endDate)
    );
    const glAccountId = this.billerStatementForm.value.glAccountId;

    this.reportService
      .getGlAccountStatement(startDate, endDate, glAccountId)
      .subscribe({
        next: (res) => {
          this.statementData = res?.data || null;
          this.alertService.showSuccessMessage(
            'GL Account statement data loaded',
            'Success'
          );
        },
        error: (err) => {
          this.statementData = null;
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Error loading GL account statement',
            err.error?.responseCode || 'ERROR'
          );
        },
      });
  }
  // Add these functions to your BillerAccountStatementComponent class

  formatTransactionDate(dateString: string): string {
    if (!dateString) return '';

    // Parse the date from "dd-MM-yyyy" format
    const [day, month, year] = dateString.split('-');
    const date = new Date(`${year}-${month}-${day}`);

    if (isNaN(date.getTime())) {
      return dateString; // Return original if parsing fails
    }

    // Format as "MMM d, y" (e.g., "Jul 20, 2025")
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatTransactionTime(timeString: string): string {
    if (!timeString) return '';

    // Parse the time from "HH:mm:ss" format
    const [hours, minutes, seconds] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours, 10));
    date.setMinutes(parseInt(minutes, 10));
    date.setSeconds(parseInt(seconds, 10));

    if (isNaN(date.getTime())) {
      return timeString; // Return original if parsing fails
    }

    // Format as "h:mm a" (e.g., "5:51 PM")
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  }
}
