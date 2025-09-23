import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';

@Component({
  selector: 'app-device-info-tab',
  templateUrl: './device-info-tab.component.html',
  styleUrls: ['./device-info-tab.component.scss']
})
export class DeviceInfoTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;

  deviceList: any[] = [];
  totalRecords: number = 0;
  pageSize: number = 10;
  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Modal properties
  isModalVisible: boolean = false;
  selectedDevice: any = null;

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService
  ) { }

  ngOnInit(): void {
      this.loadDeviceInfo();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadDeviceInfo(event?: LazyLoadEvent): void {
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
          console.log(response);

          if (response && response.responseCode === 'S100000') {
            this.deviceList = response.data?.data || [];
            this.totalRecords = response.data?.totalItems || 0;
          } else {
            this.hasError = true;
            this.errorMessage = response.responseMessage || 'Failed to load device information';
            this.deviceList = [];
            this.totalRecords = 0;
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading device information';
          this.deviceList = [];
          this.totalRecords = 0;
          console.error('Device info error:', error);
          // this.alertService.showErrorMessage(this.errorMessage);
        }
      });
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

  hasDeviceData(): boolean {
    return this.deviceList && this.deviceList.length > 0;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'Asia/Dhaka'
    });
  }

  formatTime(dateString: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Dhaka'
    });
  }

  // Modal methods
  viewDeviceDetails(device: any): void {
    this.selectedDevice = device;
    this.isModalVisible = true;
  }

  closeModal(): void {
    this.isModalVisible = false;
    this.selectedDevice = null;
  }

  getOsVersion(deviceOS: string, deviceOsVersion: string){
    if (!deviceOS || !deviceOsVersion) {
      return '-';
    }
    return `${deviceOS} ${deviceOsVersion}`;
  }

  formatDateTime(dateString: string): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Dhaka'
    });
  }
}
