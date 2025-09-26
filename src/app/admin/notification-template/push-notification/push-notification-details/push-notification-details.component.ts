import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NotificationTemplateService } from '../../notification-template.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Location } from '@angular/common';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { IMAGE_BASE_URL, USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
@Component({
    selector: 'app-push-notification-details',
    templateUrl: './push-notification-details.component.html',
    styleUrls: ['./push-notification-details.component.scss'],
    standalone: false
})
export class PushNotificationDetailsComponent {
  pushNotification: any;
  constructor(
    private activatedRoute: ActivatedRoute,
    private pushNotificationService: NotificationTemplateService,
    private route: Router,
    private alertService: AlertService,
    private location: Location
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getPushNotification(id);
    }
  }

  getPushNotification(id: any) {
    this.pushNotificationService.getDetailsPushNotification(id).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.pushNotification = res.data;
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
        this.route.navigate([
          '/admin',
          'notification-template/push-notification',
        ]);
      },
    });
  }
  goBack(): void {
    this.location.back();
  }
  matchUserType(userType: string): string {
    const foundType = USER_TYPE_LIST.find(
      (type: any) => Number(type.value) === Number(userType)
    );
    return foundType ? foundType.label : '';
  }
  getImageUrl(path: string): string {
    if (!path) return '';
    return IMAGE_BASE_URL + path;
  }
}
