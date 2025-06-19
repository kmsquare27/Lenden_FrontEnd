import { Component, OnInit } from '@angular/core';
import { NotificationTemplateService } from '../notification-template.service';
import {
  SMSHistoryFilter,
  ISMSHistory,
  ISMSHistoryResponse,
} from './sms-history.model';
import { LazyLoadEvent } from 'primeng/api';
import * as saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { TransactionFeatureService } from 'src/app/admin/transaction/transaction-feature/transaction-feature.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { forkJoin, catchError, of } from 'rxjs';

@Component({
  selector: 'app-sms-history',
  templateUrl: './sms-history.component.html',
  styleUrls: ['./sms-history.component.scss'],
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

  constructor(
    private notificationTemplateService: NotificationTemplateService,
    private alertService: AlertService,
    private chargeService: ChargeService,
    private transactionFeatureService: TransactionFeatureService
  ) {
    // Initialize with default values
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;
  }

  ngOnInit() {
    this.getDropDowns();
    this.loadSMSHistory();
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

  loadSMSHistory(event?: LazyLoadEvent) {
    // Create a new filter object for the API call
    const filterParams = new SMSHistoryFilter();

    // Handle pagination and sorting
    if (event) {
      filterParams.pageNumber = event.first! / event.rows!;
      filterParams.pageSize = event.rows!;
      if (event.sortField) {
        filterParams.sortBy = event.sortField;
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
      filterParams.fromDate = new Date(this.queryModel.fromDate)
        .toISOString()
        .split('T')[0];
    }
    if (this.queryModel.toDate) {
      filterParams.toDate = new Date(this.queryModel.toDate)
        .toISOString()
        .split('T')[0];
    }

    this.notificationTemplateService.getSMSHistory(filterParams).subscribe({
      next: (res: ISMSHistoryResponse) => {
        console.log('Complete response:', res);
        if (res && res.responseCode === 'S100000' && res.data) {
          this.smsHistoryList = res.data.data;
          this.totalSize = res.data.totalItems;
          console.log('SMS History List:', this.smsHistoryList);
        } else {
          console.warn('Invalid response format:', res);
          this.smsHistoryList = [];
          this.totalSize = 0;
          this.alertService.showErrorMessage('No data found');
        }
      },
      error: (err: any) => {
        console.error('Error loading SMS history:', err);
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

  onFilter() {
    // Reset to first page when applying filters
    this.queryModel.pageNumber = 0;
    this.loadSMSHistory();
  }

  resetFilter() {
    this.queryModel = new SMSHistoryFilter();
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;
    this.loadSMSHistory();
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

  exportSMSHistory() {
    this.notificationTemplateService
      .exportSMSHistory(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
        },
        error: (err: any) => {
          console.error('Error exporting SMS history:', err);
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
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
}
