import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { FraudService } from '../fraud.service';
import { IFraudRuleFilter } from '../fraud.model';

@Component({
  selector: 'app-fraud-rule-list',
  templateUrl: './fraud-rule-list.component.html',
  styleUrls: ['./fraud-rule-list.component.scss'],
})
export class FraudRuleListComponent implements OnInit {
  queryModel: IFraudRuleFilter = {
    pageNumber: 0,
    pageSize: 10,
  };

  fraudRules: any[] = [];
  isLoading = false;
  totalSize = 0;
  itemsPerPage = ITEMS_PER_PAGE;

  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];

  maxFromDate: Date = new Date();
  minFromDate: Date | undefined;
  maxToDate: Date = new Date();
  minToDate: Date | undefined;
  transactionFeatures: any[] = [];

  displayDialog = false;
  selectedFraudRule: any = null;

  // Add these enums from config component
  timeUnits = [
    { name: 'Second', value: 0 },
    { name: 'Minute', value: 1 },
    { name: 'Hour', value: 2 },
    { name: 'Day', value: 3 },
    { name: 'Week', value: 4 },
    { name: 'Month', value: 5 },
    { name: 'Year', value: 6 },
  ];

  userTypes = [
    { name: 'Customer', code: 1 },
    { name: 'Merchant', code: 2 },
    { name: 'Agent', code: 3 },
    { name: 'Distributor', code: 4 },
    { name: 'Dsr', code: 5 },
    { name: 'Self', code: 6 },
    { name: 'Admin', code: 7 },
    { name: 'Personal Retail A/C', code: 8 },
  ];

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected confirmationService: ConfirmationService,
    protected commonService: CommonService,
    protected fraudService: FraudService
  ) {}

  ngOnInit(): void {
    this.getList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate!);
    this.minToDate = new Date(this.queryModel.fromDate!);
    this.minFromDate = new Date(this.queryModel.fromDate!);
  }

  protected getList() {
    this.fraudService.query(this.queryModel).subscribe({
      next: (res: any) => {
        // Check if response has a nested data structure or is a direct array
        if (res.data && res.data.data) {
          // Handle paginated response with nested data
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.fraudRules = [...res.data.data];
        } else if (Array.isArray(res)) {
          // Handle direct array response
          this.fraudRules = [...res];
          this.totalSize = res.length;
        } else if (res.data && Array.isArray(res.data)) {
          // Handle response with data property containing array
          this.fraudRules = [...res.data];
          this.totalSize = res.data.length;
        }
        console.log('----------fraud list------------', this.fraudRules);
      },
      error: (err: any) => {
        console.error(err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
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
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate)
        .toISOString()
        .split('T')[0];
      this.queryModel.toDate = new Date(this.queryModel.toDate)
        .toISOString()
        .split('T')[0];
    }

    if (
      this.queryModel.ruleName ||
      this.queryModel.transactionFeatureCode ||
      this.queryModel.isActive ||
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
    this.queryModel = {
      pageNumber: 0,
      pageSize: 10,
    };
    this.getList();
    op.hide();
  }

  protected delete(id: string) {
    this.confirmationService.confirm({
      message: 'Are you sure that you want to delete this fraud rule?',
      header: 'Delete Fraud Rule',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: 'confirm-dialog__reject',
      acceptButtonStyleClass: 'confirm-dialog__accept',
      accept: () => {
        // Implement delete functionality
        this.alertService.showSuccessMessage();
      },
      reject: () => {
        this.alertService.showWarningMessage();
      },
    });
  }

  showDetails(fraudRule: any): void {
    this.selectedFraudRule = fraudRule;
    this.displayDialog = true;
  }

  getDetailsArray(): Array<{ label: string; value: any }> {
    if (!this.selectedFraudRule) return [];

    return [
      { label: 'Rule Name', value: this.selectedFraudRule.ruleName },
      { label: 'Description', value: this.selectedFraudRule.description },
      {
        label: 'User Type',
        value: this.getUserTypeName(this.selectedFraudRule.userType),
      },
      {
        label: 'Service Name',
        value: this.selectedFraudRule.transactionFeatureName,
      },
      {
        label: 'Transaction Count',
        value: this.selectedFraudRule.transactionCount || 'N/A',
      },
      {
        label: 'Transaction Volume',
        value: this.selectedFraudRule.transactionVolume || 'N/A',
      },
      {
        label: 'Time Interval',
        value: this.selectedFraudRule.timeInterval
          ? `${this.selectedFraudRule.timeInterval} ${this.getTimeUnitName(
              this.selectedFraudRule.unitOfTime
            )}`
          : 'N/A',
      },
      {
        label: 'Start Date',
        value: this.formatDate(this.selectedFraudRule.startDate),
      },
      {
        label: 'End Date',
        value: this.formatDate(this.selectedFraudRule.endDate),
      },
      {
        label: 'Status',
        value: this.selectedFraudRule.isActive ? 'Active' : 'Inactive',
      },
      {
        label: 'Same Sender',
        value: this.selectedFraudRule.isSameSender ? 'Yes' : 'No',
      },
      {
        label: 'Same Receiver',
        value: this.selectedFraudRule.isSameReceiver ? 'Yes' : 'No',
      },
      {
        label: 'Same Amount',
        value: this.selectedFraudRule.isSameAmount ? 'Yes' : 'No',
      },
      {
        label: 'Is Ratio',
        value: this.selectedFraudRule.isRatio ? 'Yes' : 'No',
      },
    ];
  }

  private getUserTypeName(code: number): string {
    const userType = this.userTypes.find((type) => type.code === code);
    return userType ? userType.name : 'N/A';
  }

  private getTimeUnitName(value: number): string {
    const unit = this.timeUnits.find((unit) => unit.value === value);
    return unit ? unit.name : 'N/A';
  }

  private formatDate(date: string): string {
    return date ? new Date(date).toLocaleDateString() : 'N/A';
  }
}
