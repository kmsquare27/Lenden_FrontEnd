import { Component } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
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
  queryModel: IStatisticalDashboard = new IStatisticalDashboard(0, 10);
  statisticalDashboardData: any[] = [];
  isResponse = false;

  // Date constraints
  maxFromDate = new Date();
  maxToDate = new Date();
  minToDate = new Date();

  statisticalFrom: FormGroup;

  // Flags to track user changes
  private userChangedStartDate = false;
  private userChangedEndDate = false;
  private initialLoad = true;

  constructor(
    private formBuilder: FormBuilder,
    private cbsReportService: CbsReportService,
    private alertService: AlertService
  ) {
    this.statisticalFrom = this.formBuilder.group(
      {
        startDate: [this.queryModel.startDate, [Validators.required]],
        endDate: [this.queryModel.endDate, [Validators.required]],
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
  onDateSelect(event: any, type: 'start' | 'end'): void {
    if (type === 'start') {
      this.userChangedStartDate = true;
      this.updateMinToDate();
      const endDate = this.statisticalFrom.get('endDate')?.value;
      if (endDate && new Date(endDate) <= new Date(event)) {
        this.statisticalFrom.patchValue({ endDate: event });
      }
    }
    if (type === 'end') {
      this.userChangedEndDate = true;
    }

    // Call API only if both dates have been changed by the user (not on initial load)
    if (
      !this.initialLoad &&
      this.userChangedStartDate &&
      this.userChangedEndDate &&
      this.statisticalFrom.valid
    ) {
      this.callStatisticalDashboardAPI();
      this.userChangedStartDate = false;
      this.userChangedEndDate = false;
    }
  }

  // Form-level validator for date range
  dateRangeValidator(control: AbstractControl): ValidationErrors | null {
    const startDate = control.get('startDate')?.value;
    const endDate = control.get('endDate')?.value;
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);
      if (start >= end) {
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
    const startDate = this.statisticalFrom.get('startDate')?.value;
    if (startDate) {
      this.minToDate = new Date(startDate);
    }
  }

  callStatisticalDashboardAPI(): void {
    if (
      this.statisticalFrom.valid &&
      this.statisticalFrom.get('startDate')?.value &&
      this.statisticalFrom.get('endDate')?.value
    ) {
      const { startDate, endDate } = this.statisticalFrom.value;
      this.queryModel.startDate = startDate;
      this.queryModel.endDate = endDate;
      this.cbsReportService
        .getStatisticalDashboard(this.queryModel)
        .subscribe((res) => {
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
  data = [
    {
      name: 'Basic Info',
      segments: [
        {
          name: 'No of Customer',
          startValue: '43434',
          endValue: '998',
          changed: '3.3%',
          segments: [
            {
              name: 'No of Customer',
              startValue: '43434',
              endValue: '998',
              changed: '3.3%',
              segments: [
                {
                  name: 'urban',
                  startValue: '43434',
                  endValue: '998',
                  changed: '3.3%',
                  segments: [],
                },
                {
                  name: 'Rural',
                  startValue: '43434',
                  endValue: '998',
                  changed: '3.3%',
                  segments: [],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Product Wise Info',
      segments: [
        {
          name: 'Utility Bill',
          startValue: '43434',
          endValue: '998',
          changed: '3.3%',
          segments: [
            {
              name: 'No of Customer',
              startValue: '43434',
              endValue: '998',
              changed: '3.3%',
              segments: [
                {
                  name: 'urban',
                  startValue: '43434',
                  endValue: '998',
                  changed: '3.3%',
                  segments: [],
                },
                {
                  name: 'Rural',
                  startValue: '43434',
                  endValue: '998',
                  changed: '3.3%',
                  segments: [],
                },
              ],
            },
          ],
        },
      ],
    },
  ];
}
