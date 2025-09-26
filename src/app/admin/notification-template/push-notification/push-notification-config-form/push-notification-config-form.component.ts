import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { NotificationTemplateService } from '../../notification-template.service';
import { Location } from '@angular/common';

@Component({
    selector: 'app-push-notification-config-form',
    templateUrl: './push-notification-config-form.component.html',
    styleUrls: ['./push-notification-config-form.component.scss'],
    standalone: false
})
export class PushNotificationConfigFormComponent implements OnInit {
  configForm: FormGroup | any;
  configDetails: any;
  isSaving = false;
  isEditMode = false;
  configId: any;
  topicKeys: any[] = USER_TYPE_LIST;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private location: Location,
    private notificationService: NotificationTemplateService
  ) {}

  ngOnInit(): void {
    this.configId = this.activatedRoute.snapshot.params['id'] || null;
    if (this.configId !== null) {
      this.isEditMode = true;
      this.getDetails(this.configId);
    }
    this.initForm();
  }

  initForm() {
    this.configForm = this.fb.group({
      id: [''],
      topicKey: ['', Validators.required],
      topicName: [
        '',
        [Validators.required, Validators.pattern('^[a-zA-Z0-9-_.~%]{1,900}$')],
      ],
      description: ['', Validators.required],
      isActive: [false],
    });
  }

  getDetails(id: any): void {
    this.notificationService.getPushNotificationConfigDetails(id).subscribe({
      next: (res: any) => {
        this.configDetails = res.body?.data || res.data;
        this.updateForm(this.configDetails);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  updateForm(details: any) {
    this.configForm.patchValue({
      id: details.id,
      topicKey: this.topicKeys.find(
        (item) => item.label.toUpperCase() === details.userType.toUpperCase()
      )?.value,
      topicName: details.topicName,
      description: details.description,
      isActive: details.isActive,
    });
  }

  submit() {
    if (this.configForm.invalid) {
      return;
    }
    this.isSaving = true;
    const formData = this.configForm.value;
    const topicLabel = this.topicKeys
      .find((item) => item.value === formData.topicKey)
      ?.label.toUpperCase();

    const remarksDetails = `${
      this.isEditMode ? 'Updated' : 'Created'
    } push notification config for ${formData.topicName} | (${topicLabel})`;

    if (this.isEditMode) {
      delete formData.topicKey;
      const payload = {
        ...formData,
        userType: topicLabel,
      };
      const displayData = JSON.stringify(payload);
      this.notificationService
        .updatePushNotificationConfig(payload, displayData, remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body?.responseMessage || res.responseMessage,
              res.body?.responseCode || res.responseCode
            );
            this.router.navigate([
              '/admin',
              'notification-template',
              'push-configure',
            ]);
            this.isSaving = false;
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error?.responseMessage,
              err.error?.responseCode
            );
            this.isSaving = false;
          },
        });
    } else {
      delete formData.id;
      delete formData.topicKey;
      const payload = {
        userType: topicLabel,
        ...formData,
      };
      const displayData = JSON.stringify(payload);

      this.notificationService
        .createPushNotificationConfig(payload, displayData, remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body?.responseMessage || res.responseMessage,
              res.body?.responseCode || res.responseCode
            );
            this.router.navigate([
              '/admin',
              'notification-template',
              'push-configure',
            ]);
            this.isSaving = false;
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error?.responseMessage,
              err.error?.responseCode
            );
            this.isSaving = false;
          },
        });
    }
  }

  previousState(): void {
    this.location.back();
  }
}
