import { Component, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Table } from 'primeng/table';
import { CommonService } from 'src/app/shared/services/common.service';
import { QueryModel } from 'src/app/shared/common/query.model';

const ITEMS_PER_PAGE = 10;

class DeviceFilter extends QueryModel {
  deviceType?: string | null = null;
  deviceStatus?: string | null = null;
  deviceUniqueId?: string | null = null;

  constructor(pageNo: number = 0, size: number = ITEMS_PER_PAGE) {
    super(pageNo, size);
  }
}

@Component({
  selector: 'app-device-info-tab',
  templateUrl: './device-info-tab.component.html',
  styleUrls: ['./device-info-tab.component.scss']
})
export class DeviceInfoTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;
  @ViewChild('dataTable') dataTable!: Table;

  deviceList: any[] = [];
  totalRecords: number = 0;
  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';
  private isResetting = false;

  // Query model for filtering and pagination
  queryModel: DeviceFilter = new DeviceFilter();

  deviceTypeOptions = [
    { label: 'All Types', value: null },
    { label: 'Android', value: 'Android' },
    { label: 'iOS', value: 'iOS' }
  ];

  deviceStatusOptions = [
    { label: 'All Status', value: null },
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

    // Clean query model by removing null/empty values
    const queryParams = this.cleanQueryModel();

    this.customerCareService
      .getDeviceDetails(this.userIdentity, queryParams)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;
          if (response && response.responseCode === 'S100000') {
            this.deviceList = response.data?.data || [];
            this.totalRecords = response.data?.totalItems || 0;

            // Update page number from response
            if (response.data?.currentPage !== undefined) {
              this.queryModel.pageNumber = response.data.currentPage;
            }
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

  private hasFilterValues(): boolean {
    return !!(this.queryModel.deviceType ||
              this.queryModel.deviceStatus ||
              this.queryModel.deviceUniqueId?.trim());
  }

  private cleanQueryModel(): any {
    const cleaned: any = {
      pageNumber: this.queryModel.pageNumber,
      pageSize: this.queryModel.pageSize,
      sortBy: this.queryModel.sortBy,
      sortOrder: this.queryModel.sortOrder
    };

    // Only include filter properties if they have values
    if (this.queryModel.deviceType) {
      cleaned.deviceType = this.queryModel.deviceType;
    }
    if (this.queryModel.deviceStatus) {
      cleaned.deviceStatus = this.queryModel.deviceStatus;
    }
    if (this.queryModel.deviceUniqueId?.trim()) {
      cleaned.deviceUniqueId = this.queryModel.deviceUniqueId.trim();
    }

    return cleaned;
  }

  protected onFilter(op: OverlayPanel, event: Event): void {
    if (!this.hasFilterValues()) {
      this.alertService.showWarningMessage('Please select or enter at least one filter criteria to search.');
      return;
    }

    // Reset pagination when filtering
    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = ITEMS_PER_PAGE;

    // Reset the table pagination to page 1
    if (this.dataTable) {
      this.dataTable.first = 0;
    }

    this.loadDeviceInfo();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event): void {
    if (!this.hasFilterValues()) {
      this.alertService.showWarningMessage('No filters are applied to reset.');
      return;
    }

    // Follow transaction history component pattern
    this.isResetting = true;
    this.queryModel = new DeviceFilter();
    this.loadDeviceInfo();

    if (this.dataTable) {
      this.dataTable.reset();
    }

    this.isResetting = false;
    op.hide();
  }

  protected loadData(event: LazyLoadEvent): void {
    // Skip if we're in the middle of a reset operation
    if (this.isResetting) {
      return;
    }

    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };

    this.loadDeviceInfo();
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
