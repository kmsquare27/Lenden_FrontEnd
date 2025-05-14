import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { AppConfig } from '../app-configuration.model';
import { UserType } from 'src/app/shared/common/common.constant';
import { Router } from '@angular/router';
import { AppConfigurationService } from '../app-configuration.service';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'app-app-config-list',
  templateUrl: './app-config-list.component.html',
  styleUrls: ['./app-config-list.component.scss']
})
export class AppConfigListComponent implements OnInit {
  @ViewChild('dt') dt!: Table;
  appConfigs: AppConfig[] = [];
  loading: boolean = true;
  platforms = ['IOS', 'ANDROID'];
  userTypes = [UserType.AGENT, UserType.CUSTOMER, UserType.MERCHANT, UserType.ADMIN, UserType.DISTRIBUTOR, UserType.DSR];

  // For view dialog
  viewDialogVisible = false;
  viewDialogData: any = null;
  viewDialogDataKeys: string[] = [];

  constructor(
    private router: Router,
    private appConfigService: AppConfigurationService
  ) {}

  ngOnInit(): void {
    // Load data here
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.appConfigService.getAppConfigs().subscribe({
      next: (response) => {
        this.appConfigs = response.data || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading app configs:', error);
        this.loading = false;
      }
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
        this.viewDialogData = response.data;
        this.viewDialogDataKeys = Object.keys(response.data || {});
        this.viewDialogVisible = true;
      },
      error: (error) => {
        console.error('Error loading app config:', error);
      }
    });
  }
}
