import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-device-info-tab',
  templateUrl: './device-info-tab.component.html',
  styleUrls: ['./device-info-tab.component.scss']
})
export class DeviceInfoTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;

  deviceInfo: any = {};
  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadDeviceInfo();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadDeviceInfo(): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    this.customerCareService
      .getDeviceDetails(this.userIdentity)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;

          if (response.body && response.body.responseCode === 'S100000') {
            this.deviceInfo = response.body.data || {};
          } else {
            this.hasError = true;
            this.errorMessage = response.body?.responseMessage || 'Failed to load device information';
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading device information';
          this.deviceInfo = {};
          console.error('Device info error:', error);
          this.alertService.showErrorMessage(this.errorMessage);
        }
      });
  }

  retryLoad(): void {
    this.loadDeviceInfo();
  }

  getStatusClasses(status: string): string {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      case 'blocked':
        return 'bg-red-100 text-red-800';
      case 'suspended':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  hasDeviceInfo(): boolean {
    return this.deviceInfo && Object.keys(this.deviceInfo).length > 0;
  }
}
