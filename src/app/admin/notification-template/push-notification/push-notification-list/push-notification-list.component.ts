import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import {
  IMAGE_BASE_URL,
  USER_TYPE_LIST,
} from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IPushNotificationFilter } from '../../notification-template.model';
import { NotificationTemplateService } from '../../notification-template.service';

@Component({
    selector: 'app-push-notification-list',
    templateUrl: './push-notification-list.component.html',
    styleUrls: ['./push-notification-list.component.scss'],
    standalone: false
})
export class PushNotificationListComponent {
  queryModel: IPushNotificationFilter = new IPushNotificationFilter(0, 10);
  totalSize: number = 0;
  pushNotificationList: any[] = [];
  isLoading: boolean = false;
  userTypeList = USER_TYPE_LIST;
  displayPreviewDialog: boolean = false;
  selectedNotification: any = null;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private notificationTemplateService: NotificationTemplateService
  ) {}

  ngOnInit() {
    this.getNotificationTemplateList();
  }

  getNotificationTemplateList() {
    this.notificationTemplateService
      .getNotificationTemplateList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.pushNotificationList = [...res.data.data];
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
    this.getNotificationTemplateList();
  }

  onFilter(op: OverlayPanel, event: any) {
    event.preventDefault();
    if (
      this.queryModel.fromDate ||
      this.queryModel.toDate ||
      this.queryModel.topicName ||
      this.queryModel.userType
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getNotificationTemplateList();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: any) {
    event.preventDefault();
    this.queryModel = new IPushNotificationFilter(0, 10);
    this.getNotificationTemplateList();
    op.hide();
  }
  getImageUrl(path: string): string {
    if (!path) return '';
    return IMAGE_BASE_URL + path;
  }
  matchUserType(userType: string): string {
    const foundType = USER_TYPE_LIST.find(
      (type: any) => Number(type.value) === Number(userType)
    );
    return foundType ? foundType.label : '';
  }

  showPreview(notification: any) {
    this.selectedNotification = notification;
    this.displayPreviewDialog = true;
  }
}
