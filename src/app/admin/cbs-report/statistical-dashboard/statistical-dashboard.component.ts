import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import * as _ from 'lodash';
import moment from 'moment';
import { TreeNode } from 'primeng/api';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IStatisticalDashboard } from '../cbs-report-response.model';
import { CbsReportService } from '../cbs-report.service';

@Component({
  selector: 'app-statistical-dashboard',
  templateUrl: './statistical-dashboard.component.html',
  styleUrls: ['./statistical-dashboard.component.scss'],
})
export class StatisticalDashboardComponent implements OnInit {
  queryModel: IStatisticalDashboard = new IStatisticalDashboard();
  statisticalDashboardData: any[] = [];
  treeData: TreeNode[] = [];
  isResponse = false;
  isLoading = false;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  // Format selection
  selectedFormat: 'original' | 'thousand' | 'lakh' | 'million' = 'original';

  // Date constraints
  maxFromDate = new Date();
  maxToDate = new Date();
  minToDate = new Date();

  statisticalFrom!: FormGroup;

  cols = [
    { field: 'name', header: 'Description', width: '40%' },
    { field: 'startValue', header: 'Start Value', width: '20%' },
    { field: 'endValue', header: 'End Value', width: '20%' },
    { field: 'changed', header: '% Changed', width: '20%' },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private cbsReportService: CbsReportService,
    private alertService: AlertService
  ) {
    this.initializeForm();
    this.setupDateConstraints();
  }

  ngOnInit(): void {
    this.initializeDefaultDates();
    this.callStatisticalDashboardAPI();
  }

  private initializeForm(): void {
    this.statisticalFrom = this.formBuilder.group(
      {
        fromDate: [null, [Validators.required]],
        toDate: [null, [Validators.required]],
      },
      { validators: this.dateRangeValidator }
    );

    // Listen to form changes
    this.statisticalFrom.valueChanges.subscribe(() => {
      if (this.statisticalFrom.valid && this.statisticalFrom.dirty) {
        this.callStatisticalDashboardAPI();
      }
    });
  }

  private initializeDefaultDates(): void {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    this.statisticalFrom.patchValue(
      {
        fromDate: yesterday,
        toDate: today,
      },
      { emitEvent: false }
    );
  }

  private setupDateConstraints(): void {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
  }

  onDateSelect(event: any, type: 'from' | 'to'): void {
    if (type === 'from') {
      this.updateMinToDate();
      const fromDate = this.statisticalFrom.get('fromDate')?.value;
      const toDate = this.statisticalFrom.get('toDate')?.value;
      if (fromDate && toDate && moment(fromDate).isSame(toDate)) {
        this.statisticalFrom.patchValue({ toDate: null }, { emitEvent: false });
      }
    }
  }

  private updateMinToDate(): void {
    const fromDate = this.statisticalFrom.get('fromDate')?.value;
    if (fromDate) {
      this.minToDate = moment(fromDate).toDate();
    }
  }

  formatZero(value: string | number): string | number {
    if (value === '0.00' || value === 0 || value === '0') {
      return '0';
    }
    return value;
  }

  // Format selection method
  selectFormat(format: 'original' | 'thousand' | 'lakh' | 'million'): void {
    this.selectedFormat = format;
    // Reconvert tree data with new format
    if (this.statisticalDashboardData.length > 0) {
      this.convertToTreeData();
    }
  }

  // Format value based on selected format
  formatValue(value: string | number): string {
    if (
      _.isNil(value) ||
      _.isNaN(Number(value)) ||
      _.isEmpty(value.toString().trim())
    ) {
      return '';
    }

    // First, apply formatNumberWithFourDecimals to get proper decimal formatting
    const formattedValue = this.formatNumberWithFourDecimals(value);

    // If the formatted value is empty, return empty string
    if (formattedValue === '') {
      return '';
    }

    // Convert to number for calculations
    const num = Number(formattedValue);

    switch (this.selectedFormat) {
      case 'original':
        return formattedValue; // Return the original formatted value
      case 'thousand':
        return this.formatToThousand(num);
      case 'lakh':
        return this.formatToLakh(num);
      case 'million':
        return this.formatToMillion(num);
      default:
        return formattedValue;
    }
  }

  private formatToThousand(value: number): string {
    if (value === 0) return '0';
    const inThousand = value / 1000;
    return (
      inThousand.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + ' K'
    );
  }

  private formatToLakh(value: number): string {
    if (value === 0) return '0';
    const inLakh = value / 100000;
    return (
      inLakh.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + ' L'
    );
  }

  private formatToMillion(value: number): string {
    if (value === 0) return '0';
    const inMillion = value / 1000000;
    return (
      inMillion.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + ' M'
    );
  }

  dateRangeValidator(control: AbstractControl): ValidationErrors | null {
    const fromDate = control.get('fromDate')?.value;
    const toDate = control.get('toDate')?.value;
    if (fromDate && toDate) {
      const from = moment(fromDate);
      const to = moment(toDate);
      if (from.isSame(to, 'day')) {
        return { sameDate: true };
      }
      if (from.isAfter(to)) {
        return { invalidDateRange: true };
      }
    }
    return null;
  }

  private callStatisticalDashboardAPI(): void {
    if (
      !this.statisticalFrom.valid ||
      this.statisticalFrom.hasError('sameDate')
    ) {
      return;
    }

    const { fromDate, toDate } = this.statisticalFrom.value;
    if (!fromDate || !toDate) {
      return;
    }

    this.isLoading = true;
    this.isResponse = false;

    this.queryModel.fromDate = moment(fromDate).format('YYYY-MM-DD');
    this.queryModel.toDate = moment(toDate).format('YYYY-MM-DD');

    this.cbsReportService.getStatisticalDashboard(this.queryModel).subscribe({
      next: (res: any) => {
        this.isLoading = false;
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.statisticalDashboardData = res.data || [];
          this.isResponse = true;
          this.convertToTreeData();
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (error) => {
        this.isLoading = false;
      },
    });
  }

  private convertToTreeData(): void {
    this.treeData = this.statisticalDashboardData.map((section) => ({
      data: {
        name: section.name,
        startValue: '',
        endValue: '',
        changed: '',
        incrementStatus: null,
        isSection: true,
      },
      children: this.convertSegmentsToTreeNodes(section.segments || []),
    }));
  }

  private convertSegmentsToTreeNodes(segments: any[]): TreeNode[] {
    return segments.map((segment) => ({
      data: {
        name: segment.name,
        startValue: this.formatValue(segment.startValue),
        endValue: this.formatValue(segment.endValue),
        changed: segment.changed,
        incrementStatus: segment.incrementStatus,
        isSection: false,
      },
      children:
        segment.segments && segment.segments.length > 0
          ? this.convertSegmentsToTreeNodes(segment.segments)
          : undefined,
    }));
  }

  get hasData(): boolean {
    return this.isResponse && this.statisticalDashboardData.length > 0;
  }

  get hasNoData(): boolean {
    return this.isResponse && this.statisticalDashboardData.length === 0;
  }

  get isFormValid(): boolean {
    return (
      this.statisticalFrom.valid && !this.statisticalFrom.hasError('sameDate')
    );
  }
}
