import { Component, OnInit, ViewChild } from '@angular/core';
import { AdvancedFilterComponent } from 'src/app/shared/components/advanced-filter/advanced-filter.component';
import {
  AdvancedFilterField,
  AdvancedFilterApplyEvent,
} from 'src/app/shared/components/advanced-filter/advanced-filter.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig, DataTableEvent, DataTableLazyLoadEvent } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { UserManagementService } from '../user-management.service';
import { IDevice, IDeviceFilter } from './devicelist.model';

@Component({
  selector: 'app-devicelist',
  templateUrl: './devicelist.component.html',
  styleUrls: ['./devicelist.component.scss'],
  standalone: false,
})
export class DevicelistComponent implements OnInit {
  devices: IDevice[] = [];
  totalSize: number = 0;
  queryModel: IDeviceFilter = new IDeviceFilter(0, 10);

  tableConfig!: DataTableConfig;
  loading = false;
  appliedFilters: { key: string; label: string; value: any }[] = [];

  @ViewChild('advancedFilter') advancedFilter!: AdvancedFilterComponent;
  advancedFilterFields: AdvancedFilterField[] = [];
  initialFilterValues: Record<string, any> = {};

  blacklistOptions = [
    { label: 'Blacklisted', value: true },
    { label: 'Not Blacklisted', value: false },
  ];

  constructor(
    private deviceService: UserManagementService,
    private alertService: AlertService,
    private commonService: CommonService
  ) {}

  ngOnInit() {
    this.initializeTableConfig();
    this.getList();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'device-list-table',
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'deviceUniqueId',
          header: 'Device Unique ID',
          minWidth: '180px',
          filterable: false,
          truncate: true,
          truncateLength: 30,
          copyable: true,
          tooltipPosition: 'top',
        },
        {
          field: 'deviceName',
          header: 'Device Name',
          minWidth: '160px',
          filterable: false,
        },
        {
          field: 'lastActiveUser',
          header: 'Last Active User',
          minWidth: '160px',
          filterable: false,
        },
        {
          field: 'deviceType',
          header: 'Device Type',
          minWidth: '140px',
          filterable: false,
        },
        {
          field: 'deviceModel',
          header: 'Device Model',
          minWidth: '160px',
          filterable: false,
        },
        {
          field: 'deviceOS',
          header: 'Device OS',
          minWidth: '140px',
          filterable: false,
        },
        {
          field: 'deviceOsVersion',
          header: 'Device OS Version',
          minWidth: '160px',
          filterable: false,
        },
        {
          field: 'appVersion',
          header: 'App Version',
          minWidth: '140px',
          filterable: false,
        },
        {
          field: 'isDeviceBlacklist',
          header: 'Blacklist',
          minWidth: '150px',
          filterable: false,
          dataType: 'status',
          statusConfig: {
            map: {
              true: {
                label: 'Blacklisted',
                severity: 'danger',
              },
              false: {
                label: 'Not Blacklisted',
                severity: 'success',
              },
            },
          },
        },
      ],
      features: {
        export: false,
        filter: true,
        showFilterChips: true,
        create: false,
        rowHover: true,
      },
      actions: [
        {
          id: 'blacklist',
          label: 'Blacklist',
          icon: 'pi pi-ban',
          severity: 'warn',
          variant: 'text',
          showLabel: true,
          visible: (row: IDevice) => !row.isDeviceBlacklist,
        },
        {
          id: 'unblacklist',
          label: 'Unblacklist',
          icon: 'pi pi-times-circle',
          severity: 'warn',
          variant: 'text',
          showLabel: true,
          visible: (row: IDevice) => !!row.isDeviceBlacklist,
        },
      ],
      dataKey: 'deviceUniqueId',
      lazy: true,
      emptyMessage: 'No devices found.',
      card: {
        enabled: true,
        title: 'Device List',
      },
    };
  }

  protected getList() {
    this.loading = true;
    this.deviceService.getDevices(this.queryModel).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.devices = res.data.data.map((item: any, index: number) => ({
            ...item,
            rowIndex: this.queryModel.pageNumber * this.queryModel.pageSize + index + 1,
          }));
        } else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
        }
      },
      error: (err: any) => {
        this.loading = false;
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      },
    });
  }

  toggleBlacklist(device: IDevice) {
    const payload = {
      deviceUniqueId: device.deviceUniqueId,
      isBlacklisted: !device.isDeviceBlacklist,
    };

    if (device.lastActiveUser !== null) {
      this.deviceService
        .toggleBlacklist({
          identity: device.lastActiveUser,
          data: payload,
          displayData: JSON.stringify(payload),
          remarksDetails: 'Blacklist Device',
        })
        .subscribe({
          next: (res: any) => {
            if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showCommonAlertMessage(res.body?.responseMessage, res.body?.responseCode);
              this.getList();
            } else {
              this.alertService.showResponseAlert(res.body.responseCode, res.body.responseMessage);
            }
          },
          error: (err: any) => {
            this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
          },
        });
    } else {
      this.alertService.showErrorMessage('No active user found for this device', ResponseCodeEnum.DB_OPERATION_FAILED);
    }
  }

  handleTableEvent(event: DataTableEvent): void {
    switch (event.type) {
      case 'lazyLoad': {
        const lazyEvent = event.event as DataTableLazyLoadEvent;
        this.queryModel = {
          ...this.commonService.getPaginationQuery(lazyEvent as any, this.queryModel),
        };
        this.getList();
        break;
      }

      case 'filter':
        this.toggleAdvancedFilter(event.event);
        break;

      case 'filterRemove':
        if (event.filterKey) {
          if (event.filterKey === 'deviceUniqueId') this.queryModel.deviceUniqueId = undefined;
          if (event.filterKey === 'userIdentity') this.queryModel.userIdentity = undefined;
          if (event.filterKey === 'isBlacklisted') this.queryModel.isBlacklisted = undefined as any;
          this.advancedFilter.removeFilter(event.filterKey);
          this.queryModel.pageNumber = 0;
          this.getList();
        }
        break;

      case 'action':
        if ((event.action === 'blacklist' || event.action === 'unblacklist') && event.data) {
          this.toggleBlacklist(event.data as IDevice);
        }
        break;

      case 'clearFilters':
        this.queryModel = new IDeviceFilter(0, 10);
        this.appliedFilters = [];
        if (this.advancedFilter) {
          this.advancedFilter.resetFilters();
        }
        this.getList();
        break;
    }
  }

  private toggleAdvancedFilter(event: any) {
    if (this.advancedFilterFields.length === 0) {
      this.advancedFilterFields = [
        {
          key: 'deviceUniqueId',
          label: 'Device Unique ID',
          type: 'text',
          placeholder: 'Filter by Device Unique ID',
        },
        {
          key: 'userIdentity',
          label: 'User Identity',
          type: 'text',
          placeholder: 'Filter by User Identity',
        },
        {
          key: 'isBlacklisted',
          label: 'Blacklist Status',
          type: 'select',
          options: this.blacklistOptions,
        },
      ];
      this.initialFilterValues = {
        deviceUniqueId: this.queryModel.deviceUniqueId || null,
        userIdentity: this.queryModel.userIdentity || null,
        isBlacklisted: typeof this.queryModel.isBlacklisted === 'boolean' ? this.queryModel.isBlacklisted : null,
      };
    }
    this.advancedFilter?.toggle(event);
  }

  onAdvancedFilterApply(event: AdvancedFilterApplyEvent) {
    const f = event.filters;
    const current = this.queryModel;
    this.queryModel = new IDeviceFilter(current.pageNumber, current.pageSize);
    this.queryModel.deviceUniqueId = f['deviceUniqueId'] ?? undefined;
    this.queryModel.userIdentity = f['userIdentity'] ?? undefined;
    this.queryModel.isBlacklisted =
      typeof f['isBlacklisted'] === 'boolean' ? (f['isBlacklisted'] as boolean) : undefined;
    this.queryModel.pageNumber = 0;
    this.getList();
  }

  onAdvancedFilterReset() {
    this.queryModel = new IDeviceFilter(0, 10);
    this.appliedFilters = [];
    if (this.advancedFilter) {
      this.advancedFilter.resetFilters();
    }
    this.getList();
  }
}
