import { Component, OnInit } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { UserManagementService } from '../user-management.service';
import { IDevice, IDeviceFilter } from './devicelist.model';

@Component({
    selector: 'app-devicelist',
    templateUrl: './devicelist.component.html',
    styleUrls: ['./devicelist.component.scss'],
    standalone: false
})
export class DevicelistComponent implements OnInit {
  devices: IDevice[] = [];
  totalSize: number = 0;
  queryModel: IDeviceFilter = new IDeviceFilter(0, 10);

  constructor(
    private deviceService: UserManagementService,
    private alertService: AlertService,
    private commonService: CommonService
  ) {}

  ngOnInit() {
    this.getList();
  }

  blacklistOptions = [
    { label: 'Blacklisted', value: true },
    { label: 'Not Blacklisted', value: false },
  ];

  protected getList() {
    this.deviceService.getDevices(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.devices = [...res.data.data];
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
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
              this.alertService.showCommonAlertMessage(
                res.body?.responseMessage,
                res.body?.responseCode
              );
              this.getList();
            } else {
              this.alertService.showResponseAlert(
                res.body.responseCode,
                res.body.responseMessage,
              );
            }
          },
          error: (err: any) => {
            this.alertService.showErrorMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    } else {
      this.alertService.showErrorMessage(
        'No active user found for this device',
        ResponseCodeEnum.DB_OPERATION_FAILED
      );
    }
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (
      this.queryModel.deviceUniqueId ||
      this.queryModel.userIdentity ||
      typeof this.queryModel.isBlacklisted === 'boolean'
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IDeviceFilter(0, 10);
    this.getList();
    op.hide();
  }
}
