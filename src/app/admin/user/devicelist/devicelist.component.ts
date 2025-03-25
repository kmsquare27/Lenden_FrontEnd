import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { LazyLoadEvent } from 'primeng/api';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { UserManagementService } from '../user-management.service';
import { IDevice, IDeviceFilter } from './devicelist.model';

@Component({
  selector: 'app-devicelist',
  templateUrl: './devicelist.component.html',
  styleUrls: ['./devicelist.component.scss'],
})
export class DevicelistComponent implements OnInit {
  searchForm: FormGroup;
  devices: IDevice[] = [];
  totalSize: number = 0;
  queryModel: IDeviceFilter = new IDeviceFilter(0, 10);

  constructor(
    private fb: FormBuilder,
    private deviceService: UserManagementService,
    private alertService: AlertService
  ) {
    this.searchForm = this.fb.group({
      deviceUniqueId: [''],
    });
  }

  ngOnInit() {
    this.loadInitialDevices();
  }

  private loadInitialDevices() {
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

  search() {
    const formValues = this.searchForm.value;
    this.queryModel = { ...this.queryModel, ...formValues, pageNumber: 0 };
    this.loadInitialDevices();
  }

  toggleBlacklist(device: IDevice) {
    const payload = {
      deviceUniqueId: device.deviceUniqueId,
      isBlacklisted: !device.isDeviceBlacklist,
    };

    if (device.lastActiveUser !== null) {
      this.deviceService
        .toggleBlacklist({ identity: device.lastActiveUser, payload })
        .subscribe({
          next: (res: any) => {
            if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              device.isDeviceBlacklist = payload.isBlacklisted; // Update local state
              this.alertService.showSuccessMessage(res.responseMessage);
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
    } else {
      this.alertService.showErrorMessage(
        'No active user found for this device',
        ResponseCodeEnum.DB_OPERATION_FAILED
      );
    }
  }

  loadData(event: LazyLoadEvent) {
    const sortOrder = event.sortOrder === 1 ? 'asc' : 'desc';
    const pageNumber =
      event.rows && event.first !== undefined
        ? Math.floor(event.first / event.rows) + 1
        : this.queryModel.pageNumber;

    this.queryModel = {
      ...this.queryModel,
      pageNumber: pageNumber,
      pageSize: event.rows || this.queryModel.pageSize,
      sortBy: event.sortField || '',
      sortOrder: sortOrder,
    };
    this.loadInitialDevices();
  }
}
