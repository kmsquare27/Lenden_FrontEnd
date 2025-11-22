import { Component, OnInit } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AppSettingsFilter } from '../app-settings.models';
import { AppsettingsService } from '../appsettings.service';
import { ActivatedRoute } from '@angular/router';
import {
  DialogService,
  DynamicDialogRef,
} from 'primeng/dynamicdialog';
import { AppSettingsValuePopupComponent } from '../app-settings-value-popup/app-settings-value-popup.component';

@Component({
    selector: 'app-appsettings-list',
    templateUrl: './appsettings-list.component.html',
    styleUrls: ['./appsettings-list.component.scss'],
    providers: [DialogService, DynamicDialogRef],
    standalone: false
})
export class AppsettingsListComponent implements OnInit {
  ref: DynamicDialogRef | undefined;
  queryModel: AppSettingsFilter = new AppSettingsFilter(0, 10);
  totalSize: number = 0;
  settingsList: any[] = [];
  isLoading: boolean = false;
  serviceType: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private appsettingService: AppsettingsService,
    private commonService: CommonService,
    private alertService: AlertService,
    public dialogService: DialogService,
    public ref2: DynamicDialogRef
  ) {}

  ngOnInit(): void {
    this.serviceType = this.activatedRoute?.snapshot?.queryParams['service'];
    this.getAppSettingsList();
  }

  getAppSettingsList() {
    this.queryModel.isActive = true;
    this.appsettingService
      .getList(this.queryModel, this.serviceType)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.settingsList = [...res.data.data];
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getAppSettingsList();
  }

  show(content: string) {
    this.ref = this.dialogService.open(AppSettingsValuePopupComponent, {
      data: {
        content: content,
      },
      header: 'Value',
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }

  onFilter(op: OverlayPanel, event: any) {
    if (
      this.queryModel.isActive ||
      this.queryModel.settingCode ||
      this.queryModel.settingName
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getAppSettingsList();
    }
    op.toggle(event);
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.queryModel = new AppSettingsFilter(0, 10);
    this.getAppSettingsList();
  }
}
