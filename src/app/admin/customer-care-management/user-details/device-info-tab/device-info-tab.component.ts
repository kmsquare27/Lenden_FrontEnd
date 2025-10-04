import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { CommonService } from 'src/app/shared/services/common.service';

const ITEMS_PER_PAGE = 10;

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
  pageSize: number = ITEMS_PER_PAGE;
  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Filter options
  filterOptions = {
    deviceType: '',
    deviceStatus: '',
    deviceUniqueId: ''
  };

  deviceTypeOptions = [
    { label: 'All Types', value: '' },
    { label: 'Android', value: 'Android' },
    { label: 'iOS', value: 'iOS' }
  ];

  deviceStatusOptions = [
    { label: 'All Status', value: '' },
    { label: 'Active', value: 'false' },
    { label: 'Blacklisted', value: 'true' }
  ];

  // Modal properties
  isModalVisible: boolean = false;
  selectedDevice: any = null;
  isConfirmationVisible: boolean = false;
  deviceToToggle: any = null;
  isProcessing: boolean = false;

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService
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

  // Block/Unblock device methods
  openBlockUnblockConfirmation(device: any): void {
    this.deviceToToggle = device;
    // Close the details modal if it's open
    if (this.isModalVisible) {
      this.isModalVisible = false;
    }
    this.isConfirmationVisible = true;
  }

  closeConfirmation(): void {
    this.isConfirmationVisible = false;
    this.deviceToToggle = null;
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    this.loadDeviceInfo();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    this.filterOptions = {
      deviceType: '',
      deviceStatus: '',
      deviceUniqueId: ''
    };
    this.loadDeviceInfo();
    op.hide();
  }

  protected loadData(event: LazyLoadEvent): void {
    this.loadDeviceInfo(event);
  }

  confirmBlockUnblock(): void {
    this.confirmToggleDeviceStatus();
  }

  confirmToggleDeviceStatus(): void {
    if (!this.deviceToToggle || !this.userIdentity) {
      return;
    }

    this.isProcessing = true;
    const payload = {
      deviceUniqueId: this.deviceToToggle.deviceUniqueId,
      isBlacklisted: !this.deviceToToggle.isDeviceBlacklist
    };

    this.customerCareService
      .blacklistDevice(this.userIdentity, payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isProcessing = false;
          if (response && response.responseCode === 'S100000') {
            const action = payload.isBlacklisted ? 'blocked' : 'unblocked';
            this.alertService.showSuccessMessage(
              `Device ${action} successfully`
            );
            this.closeConfirmation();
            this.loadDeviceInfo(); // Reload the device list
          } else {
            this.alertService.showErrorMessage(
              response.responseMessage || 'Failed to update device status'
            );
          }
        },
        error: (error) => {
          this.isProcessing = false;
          console.error('Device blacklist error:', error);
          this.alertService.showErrorMessage(
            'An error occurred while updating device status'
          );
        }
      });
  }

  getConfirmationMessage(): string {
    if (!this.deviceToToggle) return '';
    return this.deviceToToggle.isDeviceBlacklist
      ? 'Are you sure you want to unblock this device?'
      : 'Are you sure you want to block this device?';
  }

  getConfirmationTitle(): string {
    if (!this.deviceToToggle) return '';
    return this.deviceToToggle.isDeviceBlacklist
      ? 'Unblock Device'
      : 'Block Device';
  }
}
