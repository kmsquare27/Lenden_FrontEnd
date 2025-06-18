import { Component, OnInit } from '@angular/core';
import { NotificationTemplateService } from '../notification-template.service';
import { SMSHistoryFilter, ISMSHistory } from './sms-history.model';
import { LazyLoadEvent } from 'primeng/api';
import * as saveAs from 'file-saver';
import { AlertService } from 'src/app/shared/services/alert.service';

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

  constructor(
    private notificationTemplateService: NotificationTemplateService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.loadSMSHistory();
  }

  loadSMSHistory(event?: LazyLoadEvent) {
    if (event) {
      this.queryModel.pageNumber = event.first! / event.rows! + 1;
      this.queryModel.pageSize = event.rows!;
      if (event.sortField) {
        this.queryModel.sortBy = event.sortField;
        this.queryModel.sortOrder = event.sortOrder === 1 ? 'asc' : 'desc';
      }
    }

    this.notificationTemplateService.getSMSHistory(this.queryModel).subscribe({
      next: (response: any) => {
        console.log('SMS History Response:', response);
        if (response && response.responseCode === 'S100000' && response.data) {
          this.smsHistoryList = response.data.data || [];
          this.totalSize = response.data.totalItems || 0;
          console.log('SMS History List:', this.smsHistoryList);
        } else {
          console.log('Invalid response format:', response);
          this.smsHistoryList = [];
          this.totalSize = 0;
        }
      },
      error: (error) => {
        console.error('Error loading SMS history:', error);
        this.smsHistoryList = [];
        this.totalSize = 0;
      },
    });
  }

  onFilter() {
    this.loadSMSHistory();
  }

  onReset() {
    this.queryModel = new SMSHistoryFilter();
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
