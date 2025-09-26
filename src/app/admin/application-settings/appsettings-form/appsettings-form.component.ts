import { TempRequestService } from './../../../core/services/temp-request.service';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IAppSetting } from '../app-settings.models';
import { AppsettingsService } from '../appsettings.service';

@Component({
    selector: 'app-appsettings-form',
    templateUrl: './appsettings-form.component.html',
    styleUrls: ['./appsettings-form.component.scss'],
    standalone: false
})
export class AppsettingsFormComponent implements OnInit {
  settingsForm: FormGroup | null = null;
  settingsDetails: IAppSetting | null = null;
  serviceType: any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private appSettingService: AppsettingsService,
    private route: Router,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.serviceType = this.activatedRoute?.snapshot?.queryParams['service'];
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getSettingsDetails(id);
    } else {
      this.initiateForm();
    }
  }

  getSettingsDetails(code: any) {
    this.appSettingService
      .getSettingsDetails(code, this.serviceType)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.settingsDetails = res.data;
            this.initiateForm();
          } else {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
            );
            this.route.navigate(['/admin', 'app-settings']);
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
          this.route.navigate(['/admin', 'app-settings']);
        },
      });
  }

  initiateForm() {
    this.settingsForm = new FormGroup({
      id: new FormControl(this.settingsDetails?.id),
      settingName: new FormControl(this.settingsDetails?.settingName, [
        Validators.required,
        WhiteSpaceValidator.cannotContainOnlySpace,
      ]),
      settingCode: new FormControl(this.settingsDetails?.settingCode, [
        Validators.required,
      ]),
      settingValue: new FormControl(this.settingsDetails?.settingValue, [
        Validators.required,
      ]),
      description: new FormControl(this.settingsDetails?.description, [
        Validators.required,
        WhiteSpaceValidator.cannotContainOnlySpace,
      ]),
      dataType: new FormControl(this.settingsDetails?.dataType, [
        Validators.required,
      ]),
      isActive: new FormControl(this.settingsDetails?.isActive),
    });
  }

  loadData() {
    this.previousData = {
      serviceType: this.serviceType,
      settingName: this.settingsDetails?.settingName,
      settingValue: this.settingsDetails?.settingValue,
      description: this.settingsDetails?.description,
      isActive: this.settingsDetails?.isActive,
    };

    this.updatedData = {
      serviceType: this.serviceType,
      settingName: this.settingsForm?.value.settingName,
      settingValue: this.settingsForm?.value.settingValue,
      description: this.settingsForm?.value.description,
      isActive: this.settingsForm?.value.isActive,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  create() {
    this.loadData();
    this.remarksDetails = 'New data has been created';
    this.appSettingService
      .createSettings(
        this.settingsForm?.value,
        this.serviceType,
        this.displayData,
        this.remarksDetails
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          // this.route.navigate(['/admin', 'app-settings'])
          window.history.back();
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  edit() {
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    if (this.remarksDetails.startsWith('F')) {
      this.appSettingService
        .editSettings(
          this.settingsForm?.value,
          this.serviceType,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.route.navigate(['/admin', 'app-settings']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }

  goBack() {
    window.history.back();
  }
}
