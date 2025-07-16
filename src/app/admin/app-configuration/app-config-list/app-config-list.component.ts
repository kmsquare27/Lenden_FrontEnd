import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { AppConfig } from '../app-configuration.model';
import { UserType } from 'src/app/shared/common/common.constant';
import { Router } from '@angular/router';
import { AppConfigurationService } from '../app-configuration.service';
import { DialogModule } from 'primeng/dialog';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { AppConfigDetailsComponent } from '../app-config-details/app-config-details.component';

@Component({
  selector: 'app-app-config-list',
  templateUrl: './app-config-list.component.html',
  styleUrls: ['./app-config-list.component.scss'],
  providers: [DialogService],
})
export class AppConfigListComponent implements OnInit {
  @ViewChild('dt') dt!: Table;
  appConfigs: AppConfig[] = [];
  platforms = ['IOS', 'ANDROID'];
  userTypes = [
    UserType.AGENT,
    UserType.CUSTOMER,
    UserType.MERCHANT,
    UserType.ADMIN,
    UserType.DISTRIBUTOR,
    UserType.DSR,
  ];
  ref: DynamicDialogRef | undefined;

  // For view dialog
  viewDialogVisible = false;
  viewDialogData: any = null;
  viewDialogDataKeys: string[] = [];

  userTypeLabels: { [key: number]: string } = {
    [UserType.AGENT]: 'Agent',
    [UserType.CUSTOMER]: 'Customer',
    [UserType.MERCHANT]: 'Merchant',
    [UserType.ADMIN]: 'Admin',
    [UserType.DISTRIBUTOR]: 'Distributor',
    [UserType.DSR]: 'DSR',
  };

  constructor(
    private router: Router,
    private appConfigService: AppConfigurationService,
    private alertService: AlertService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.appConfigService.getAppConfigs().subscribe({
      next: (response) => {
        if (response && response.data) {
          // Sort by createdDate descending (latest first)
          this.appConfigs = response.data.sort((a, b) => {
            const dateA = a.createdDate ? new Date(a.createdDate).getTime() : 0;
            const dateB = b.createdDate ? new Date(b.createdDate).getTime() : 0;
            return dateB - dateA;
          });
        } else {
          this.appConfigs = [];
          this.alertService.showCommonAlertMessage('No data available', 'info');
        }
      },
      error: (error) => {
        console.error('Error loading app configs:', error);
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Error loading app configurations',
          'error'
        );
        this.appConfigs = [];
      },
    });
  }

  clear(table: Table) {
    table.clear();
  }

  editAppConfig(appConfig: AppConfig): void {
    this.router.navigate(['/admin/app-configuration/edit', appConfig.id]);
  }

  filterGlobal(event: Event): void {
    this.dt.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  viewAppConfig(appConfig: AppConfig): void {
    this.appConfigService.getAppConfigById(appConfig.id!).subscribe({
      next: (response) => {
        if (response && response.data) {
          this.viewDialogData = response.data;
          this.viewDialogDataKeys = Object.keys(response.data);
          this.viewDialogVisible = true;
        } else {
          this.alertService.showCommonAlertMessage(
            'No details available',
            'info'
          );
        }
      },
      error: (error) => {
        console.error('Error loading app config:', error);
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage ||
            'Error loading app configuration details',
          'error'
        );
      },
    });
  }

  getUserTypeLabel(userType: number): string {
    return this.userTypeLabels[userType] || 'Unknown';
  }

  show(content: string) {
    if (!content) return;

    this.ref = this.dialogService.open(AppConfigDetailsComponent, {
      data: {
        content: content,
      },
      header: 'Message Details',
      width: '50%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }
}
