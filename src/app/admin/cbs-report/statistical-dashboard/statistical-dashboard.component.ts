import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import moment from 'moment';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IStatisticalDashboard } from '../cbs-report-response.model';
import { CbsReportService } from '../cbs-report.service';

@Component({
  selector: 'app-statistical-dashboard',
  templateUrl: './statistical-dashboard.component.html',
  styleUrls: ['./statistical-dashboard.component.scss'],
})
export class StatisticalDashboardComponent {
  queryModel: IStatisticalDashboard = new IStatisticalDashboard();
  statisticalDashboardData: any[] = [];
  isResponse = false;

  // Date constraints
  maxFromDate = new Date();
  maxToDate = new Date();
  minToDate = new Date();

  statisticalFrom: FormGroup;

  // Flags to track user changes
  private userChangedFromDate = false;
  private userChangedToDate = false;
  private initialLoad = true;

  constructor(
    private formBuilder: FormBuilder,
    private cbsReportService: CbsReportService,
    private alertService: AlertService
  ) {
    this.statisticalFrom = this.formBuilder.group(
      {
        fromDate: [this.queryModel.fromDate, [Validators.required]],
        toDate: [this.queryModel.toDate, [Validators.required]],
      },
      { validators: this.dateRangeValidator }
    );
    this.setupDateConstraints();
  }

  ngOnInit(): void {
    this.callStatisticalDashboardAPI();
    this.initialLoad = false;
  }

  // Called when user selects a date
  onDateSelect(event: any, type: 'from' | 'to'): void {
    if (type === 'from') {
      this.userChangedFromDate = true;
      this.updateMinToDate();
      const toDate = this.statisticalFrom.get('toDate')?.value;
      if (toDate && moment(event).isSameOrAfter(moment(toDate))) {
        this.statisticalFrom.patchValue({ toDate: event });
      }
    }
    if (type === 'to') {
      this.userChangedToDate = true;
    }

    // Call API only if both dates have been changed by the user (not on initial load)
    if (
      !this.initialLoad &&
      this.userChangedFromDate &&
      this.userChangedToDate &&
      this.statisticalFrom.valid
    ) {
      this.callStatisticalDashboardAPI();
      this.userChangedFromDate = false;
      this.userChangedToDate = false;
    }
  }

  // Form-level validator for date range
  dateRangeValidator(control: AbstractControl): ValidationErrors | null {
    const fromDate = control.get('fromDate')?.value;
    const toDate = control.get('toDate')?.value;
    if (fromDate && toDate) {
      const from = moment(fromDate);
      const to = moment(toDate);
      if (from.isSameOrAfter(to)) {
        return { invalidDateRange: true };
      }
    }
    return null;
  }

  setupDateConstraints(): void {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.updateMinToDate();
  }

  updateMinToDate(): void {
    const fromDate = this.statisticalFrom.get('fromDate')?.value;
    if (fromDate) {
      this.minToDate = moment(fromDate).toDate();
    }
  }

  callStatisticalDashboardAPI(): void {
    if (
      this.statisticalFrom.valid &&
      this.statisticalFrom.get('fromDate')?.value &&
      this.statisticalFrom.get('toDate')?.value
    ) {
      const { fromDate, toDate } = this.statisticalFrom.value;

      // Format dates using moment.js to ensure proper YYYY-MM-DD format
      this.queryModel.fromDate = moment(fromDate).format('YYYY-MM-DD');
      this.queryModel.toDate = moment(toDate).format('YYYY-MM-DD');

      this.cbsReportService
        .getStatisticalDashboard(this.queryModel)
        .subscribe((res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.statisticalDashboardData = res.data;
            this.isResponse = true;
          } else {
            this.alertService.showAlertMessage(
              res.responseCode,
              res.responseMessage
            );
          }
        });
    }
  }

  // Example static data (can be removed if not needed)
  // data = [
  //   {
  //     name: 'Basic Info',
  //     segments: [
  //       {
  //         name: 'No of Customer',
  //         startValue: '43434',
  //         endValue: '998',
  //         changed: '3.3%',
  //         segments: [
  //           {
  //             name: 'No of Customer',
  //             startValue: '43434',
  //             endValue: '998',
  //             changed: '3.3%',
  //             segments: [
  //               {
  //                 name: 'urban',
  //                 startValue: '43434',
  //                 endValue: '998',
  //                 changed: '3.3%',
  //                 segments: [],
  //               },
  //               {
  //                 name: 'Rural',
  //                 startValue: '43434',
  //                 endValue: '998',
  //                 changed: '3.3%',
  //                 segments: [],
  //               },
  //             ],
  //           },
  //         ],
  //       },
  //     ],
  //   },
  //   {
  //     name: 'Product Wise Info',
  //     segments: [
  //       {
  //         name: 'Utility Bill',
  //         startValue: '43434',
  //         endValue: '998',
  //         changed: '3.3%',
  //         segments: [
  //           {
  //             name: 'No of Customer',
  //             startValue: '43434',
  //             endValue: '998',
  //             changed: '3.3%',
  //             segments: [
  //               {
  //                 name: 'urban',
  //                 startValue: '43434',
  //                 endValue: '998',
  //                 changed: '3.3%',
  //                 segments: [],
  //               },
  //               {
  //                 name: 'Rural',
  //                 startValue: '43434',
  //                 endValue: '998',
  //                 changed: '3.3%',
  //                 segments: [],
  //               },
  //             ],
  //           },
  //         ],
  //       },
  //     ],
  //   },
  // ];
}
