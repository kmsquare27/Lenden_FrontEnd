import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPushNotificationConfigFilter } from '../../notification-template.model';
import { NotificationTemplateService } from '../../notification-template.service';

@Component({
    selector: 'app-push-notification-config-list',
    templateUrl: './push-notification-config-list.component.html',
    styleUrls: ['./push-notification-config-list.component.scss'],
    standalone: false
})
export class PushNotificationConfigListComponent {
  queryModel: IPushNotificationConfigFilter = new IPushNotificationConfigFilter(
    0,
    10
  );
  totalSize: number = 0;
  pushNotificationConfigList: any[] = [];
  isLoading: boolean = false;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private notificationTemplateService: NotificationTemplateService
  ) {}

  ngOnInit() {
    this.getPushNotificationConfigList();
  }

  getPushNotificationConfigList() {
    this.notificationTemplateService
      .getPushNotificationConfigList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.pushNotificationConfigList = [...res.data.data];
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
    this.getPushNotificationConfigList();
  }

  onFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    if (
      this.queryModel.fromDate ||
      this.queryModel.toDate ||
      this.queryModel.topicName ||
      this.queryModel.isActive !== null
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getPushNotificationConfigList();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.queryModel = new IPushNotificationConfigFilter(0, 10);
    this.getPushNotificationConfigList();
    op.hide();
  }
}
