import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { FileService } from 'src/app/core/services/file.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { NotificationTemplateService } from '../../notification-template.service';

@Component({
    selector: 'app-push-notification-form',
    templateUrl: './push-notification-form.component.html',
    styleUrls: ['./push-notification-form.component.scss'],
    standalone: false
})
export class PushNotificationFormComponent implements OnInit {
  topicDropdown: any[] = [];
  pushNotificationForm: FormGroup | null = null;
  userTypeList: any[] = USER_TYPE_LIST;

  // Character count configuration
  maxLength: number = 250;
  remainingChars: number = this.maxLength;
  remainingCharsBanner: number = this.maxLength;
  isLimitExceeded: boolean = false;
  isLimitExceededBanner: boolean = false;
  showRemainingChars: boolean = false;
  showRemainingCharsBanner: boolean = false;
  displayData: any;
  remarksDetails: any;
  // Image handling
  image: any;

  constructor(
    private notificationTemplateService: NotificationTemplateService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private alertService: AlertService,
    private tempRequestService: TempRequestService,
    private fileService: FileService,
    private commonService: CommonService
  ) {}

  ngOnInit() {
    this.initiateForm();
    this.listenForUserTypeChanges();
  }
  initiateForm() {
    this.pushNotificationForm = new FormGroup({
      userType: new FormControl(null, Validators.required),
      topicName: new FormControl(null, Validators.required),
      bannerTitle: new FormControl(null),
      imageUrl: new FormControl(null, Validators.required),
      bannerContent: new FormControl(null),
      title: new FormControl(null, Validators.required),
      content: new FormControl(null, Validators.required),
      linkedFeatureCode: new FormControl(null),
      linkedUrl: new FormControl(null),
      type: new FormControl(null),
    });
  }

  private getTopicDropdown(userType: string) {
    this.notificationTemplateService
      .getTopicDropdown({ userType })
      .subscribe((res) => {
        this.topicDropdown = res.data;
      });
  }

  private listenForUserTypeChanges() {
    if (this.pushNotificationForm) {
      this.pushNotificationForm
        .get('userType')
        ?.valueChanges.subscribe((userType) => {
          if (userType) {
            this.getTopicDropdown(userType);
          } else {
            this.topicDropdown = [];
          }
        });
    }
  }

  updateCountdown(value: string) {
    const content = value || '';
    let currentLength = content.length;
    this.remainingChars = this.maxLength - currentLength;
    if (currentLength > this.maxLength) {
      this.isLimitExceeded = true;
    } else {
      this.isLimitExceeded = false;
    }
  }

  updateCountdownBanner(value: string) {
    const content = value || '';
    let currentLength = content.length;
    this.remainingCharsBanner = this.maxLength - currentLength;
    if (currentLength > this.maxLength) {
      this.isLimitExceededBanner = true;
    } else {
      this.isLimitExceededBanner = false;
    }
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];

      // Check file size - max 2MB
      const maxSize = 2 * 1024 * 1024; // 2MB in bytes
      if (file.size >= maxSize) {
        this.alertService.showCommonAlertMessage(
          'Image size exceeds maximum limit of 2MB. Please upload a smaller image.',
          'error'
        );

        const inputElement = document.getElementById(
          'imageUrl'
        ) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = '';
        }
        return;
      }

      this.image = file;
      const formData = new FormData();
      formData.append('file', this.image);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          if (this.pushNotificationForm) {
            this.pushNotificationForm.patchValue({
              imageUrl: res.body.data,
            });
          }
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    }
  }

  setRequiredValidator(controlName: string, isRequired: boolean): void {
    if (!this.pushNotificationForm) return;

    const control = this.pushNotificationForm.get(controlName);
    if (control) {
      isRequired
        ? control.setValidators([Validators.required])
        : control.clearValidators();
      control.updateValueAndValidity();
    }
  }

  onSubmit() {
    if (this.pushNotificationForm?.valid) {
      this.displayData = JSON.stringify(this.pushNotificationForm?.value);
      this.remarksDetails = 'New data has been created';
      const payload = {
        ...this.pushNotificationForm?.value,
        userType: Number(this.pushNotificationForm?.value.userType),
      };
      this.notificationTemplateService
        .createPushNotification(payload, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin/notification-template/push-notification']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    }
  }
  getImageUrl(imageData: string): string {
    return this.commonService.getImageUrl(imageData);
  }
}
