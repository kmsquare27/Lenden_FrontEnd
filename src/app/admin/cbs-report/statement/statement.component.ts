import { DatePipe } from '@angular/common';
import { Component, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ErrorMessage } from '../../../shared/Entity/error-message.enum';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { CbsReportService } from '../cbs-report.service';
import { formatNumberWithFourDecimals } from '../../../shared/common/common.constant';
import { DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-statement',
    templateUrl: './statement.component.html',
    styleUrls: ['./statement.component.scss'],
    standalone: false
})
export class StatementComponent {
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  maxDate: any;
  minDate: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  ref: DynamicDialogRef | undefined;
  fromDate: any = new Date();
  toDate: any = new Date();

  statementForm: FormGroup | any;

  formattedStartDate: string = '';

  formattedEndDate: string = '';

  userTypeList = [
    { id: 'customer', name: 'Customer' },
    { id: 'merchant', name: 'Merchant' },
  ];

  today: Date = new Date();

  statementData: any = null;

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private cbsReportService: CbsReportService,
    private alertService: AlertService,
    private formBuilder: FormBuilder,
    private datePipe: DatePipe,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.initiateForm();
  }

  initiateForm() {
    this.statementForm = this.formBuilder.group({
      userType: [''],
      userIdentity: ['', Validators.required],
      // endDate: ['', Validators.required],
      startDate: ['', Validators.required],
    });
  }

  onDateSelect($event: any, type: string) {
    const selectedDateTime = new Date($event);

    if (!isNaN(selectedDateTime.getTime())) {
      if (type.toLowerCase() == 'start') {
        this.formattedStartDate = this.formatDate(selectedDateTime);
        this.minToDate = new Date(this.formattedStartDate);
      } else if (type.toLowerCase() == 'end') {
        this.formattedEndDate = this.formatDate(selectedDateTime);
      }
    }
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd') || '';
  }

  checkDateValidity() {
    const startDate = this.statementForm.get('startDate').value;
    // TODO: When end date when enabled, uncomment below line
    // const endDate = this.statementForm.get('endDate').value;

    // TODO: When end date when enabled, uncomment below lines
    // if (startDate && endDate && startDate > endDate) {
    //   this.statementForm
    //     .get('startDate')
    //     .setErrors({ greaterThanEndDate: true });
    //   this.statementForm.get('endDate').setErrors({ lessThanStartDate: true });

    //   this.alertService.showCommonAlertMessage(
    //     ErrorMessage.GREATER_THAN_END_DATE,
    //     ResponseCodeEnum.DATE_ERROR
    //   );
    // } else {
    //   this.statementForm.get('startDate').setErrors(null);
    //   this.statementForm.get('endDate').setErrors(null);
    // }

    if (startDate && startDate > this.today) {
      this.statementForm.get('startDate').setErrors({ greaterThanToday: true });
      this.alertService.showCommonAlertMessage(
        ErrorMessage.START_DATE_GREATER_THAN_TODAY,
        ResponseCodeEnum.DATE_ERROR
      );
    } else {
      this.statementForm.get('startDate').setErrors(null);
    }

    // TODO: When end date when enabled, uncomment below lines
    // if (endDate && endDate > this.today) {
    //   this.statementForm.get('endDate').setErrors({ greaterThanToday: true });
    //   this.alertService.showCommonAlertMessage(
    //     ErrorMessage.END_DATE_GREATER_THAN_TODAY,
    //     ResponseCodeEnum.DATE_ERROR
    //   );
    // } else {
    //   this.statementForm.get('endDate').setErrors(null);
    // }
  }

  export() {
    this.checkDateValidity();

    if (this.statementForm?.invalid) {
      return;
    }

    this.cbsReportService
      .getSatementReport(
        this.statementForm?.value,
        this.formattedStartDate,
        this.formattedStartDate // TODO: this will end date when enabled
      )
      .subscribe({
        next: (res: any) => {
          if (res.byteLength == 79) {
            this.alertService.showCommonAlertMessage('User not found', '404');
          } else if (res.byteLength == 80) {
            const parsedJson = JSON.parse(
              new TextDecoder().decode(res as ArrayBuffer)
            );
            this.alertService.showCommonAlertMessage(
              parsedJson.responseMessage,
              parsedJson.responseCode
            );
          } else if (res.byteLength == 87) {
            this.alertService.showCommonAlertMessage(
              'No Transaction History Found',
              '404'
            );
          } else {
            this.downloadFile(res);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  downloadFile(res: any) {
    const userType =
      this.statementForm?.value.userType === 'merchant'
        ? 'Merchant'
        : 'Customer';
    const fileName =
      userType + `-${this.statementForm?.value.userIdentity}-Statement Report`;
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], fileName + '.pdf', {
      type: 'application/pdf',
    });
    this.ngZone.run(() => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 70000);
    });
  }

  searchStatement() {
    if (this.statementForm?.invalid) {
      return;
    }
    const userIdentity = this.statementForm.value.userIdentity;
    const fromDate = this.formatDate(this.statementForm.value.startDate);
    // TODO when end time enabled uncomment below lines
    // const toDate = this.formatDate(this.statementForm.value.endDate);
    this.cbsReportService
      .getUserStatement(userIdentity, fromDate, fromDate)
      .subscribe({
        next: (res) => {
          this.statementData = res?.data || null;
          this.alertService.showSuccessMessage(
            'Statement data loaded',
            'Success'
          );
        },
        error: (err) => {
          this.statementData = null;
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || 'Error loading statement',
            err.error?.responseCode || 'ERROR'
          );
        },
      });
  }

  combineDateTime(date: string, time: string): Date | null {
    if (!date || !time) return null;
    // Convert '22-06-2025' to '2025-06-22'
    const [day, month, year] = date.split('-');
    const isoString = `${year}-${month}-${day}T${time}`;
    return new Date(isoString);
  }
}
