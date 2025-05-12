import { Component, OnInit, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { AppConfig } from '../app-configuration.model';
import { UserType } from 'src/app/shared/common/common.constant';
import { Router } from '@angular/router';
import { AppConfigurationService } from '../app-configuration.service';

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
      next: (data) => {
        this.appConfigs = data;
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
}
