import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppConfig } from '../app-configuration.model';
import { UserType } from 'src/app/shared/common/common.constant';
import { ActivatedRoute, Router } from '@angular/router';
import { AppConfigurationService } from '../app-configuration.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-app-config-form',
  templateUrl: './app-config-form.component.html',
  styleUrls: ['./app-config-form.component.scss'],
})
export class AppConfigFormComponent implements OnInit {
  appConfigForm!: FormGroup;
  isEditMode = false;
  platforms = ['IOS', 'ANDROID'];
  userTypes = [
    { label: 'All', value: UserType.All },
    { label: 'Agent', value: UserType.AGENT },
    { label: 'Customer', value: UserType.CUSTOMER },
    { label: 'Merchant', value: UserType.MERCHANT },
    { label: 'Distributor', value: UserType.DISTRIBUTOR },
    { label: 'DSR', value: UserType.DSR },
    { label: 'PRA', value: UserType.RETAIL_MERCHANT },
  ];

  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private appConfigService: AppConfigurationService,
    private tempRequestService: TempRequestService,
    private alertService: AlertService
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.loadAppConfig(Number(id));
      // Disable userType and platform fields in edit mode
      this.appConfigForm.get('userType')?.disable();
      this.appConfigForm.get('platform')?.disable();
    }
  }

  private initForm(): void {
    this.appConfigForm = this.fb.group({
      blacklistVersion: ['', Validators.required],
      forceUpdateVersion: ['', Validators.required],
      link: [''],
      message: [''],
      platform: ['', Validators.required],
      userType: ['', Validators.required],
      requestAuthKey: 'zSKAGWGTkQ',
      notificationMessageBn: [''],
      notificationMessageEn: [''],
      forceUpdateEnabled: [false],
      isServiceAvailable: [true],
      maintenance: [false],
      deviceBindingEnabled: [false],
      blackListed: [false],
      hiddenFeatureVersion: [''],
      hiddenFeatureStatus: [false],
      isActive: [true],
    });
  }

  private loadAppConfig(id: number): void {
    this.appConfigService.getAppConfigById(id).subscribe({
      next: (response) => {
        if (response && response.data) {
          this.appConfigForm.patchValue(response.data);
          this.previousData = { ...response.data };
        }
      },
      error: (error) => {
        console.error('Error loading app config:', error);
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Error loading app configuration',
          'error'
        );
      },
    });
  }

  onSubmit(): void {
    if (this.appConfigForm.valid) {
      this.appConfigForm.patchValue({ requestAuthKey: 'zSKAGWGTkQ' });
      // Set isServiceAvailable based on maintenance field
      const maintenance = this.appConfigForm.get('maintenance')?.value;
      this.appConfigForm.patchValue({ isServiceAvailable: !maintenance });
      const formData: AppConfig = this.appConfigForm.value;
      // Remove maintenance from payload
      delete (formData as any).maintenance;
      this.updatedData = { ...formData };
      this.displayData = JSON.stringify(this.updatedData);

      if (this.isEditMode) {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        if (!id) {
          this.alertService.showCommonAlertMessage('Invalid ID', 'error');
          return;
        }
        this.remarksDetails = this.tempRequestService.compareChanges(
          this.previousData,
          this.updatedData
        );
        this.appConfigService
          .updateAppConfig(id, formData, this.displayData, this.remarksDetails)
          .subscribe({
            next: (response) => {
              this.alertService.showCommonAlertMessage(
                response.body?.responseMessage,
                response.body?.responseCode
              );
              this.router.navigate(['/admin/app-configuration']);
            },
            error: (error) => {
              this.alertService.showCommonAlertMessage(
                error.error?.responseMessage || 'Error updating app config',
                error.error?.responseCode
              );
            },
          });
      } else {
        this.remarksDetails = 'New data has been created';
        this.appConfigService
          .createAppConfig(formData, this.displayData, this.remarksDetails)
          .subscribe({
            next: (response) => {
              this.alertService.showCommonAlertMessage(
                response.body?.responseMessage,
                response.body?.responseCode
              );
              this.router.navigate(['/admin/app-configuration']);
            },
            error: (error) => {
              this.alertService.showCommonAlertMessage(
                error.error?.responseMessage || 'Error creating app config',
                error.error?.responseCode
              );
            },
          });
      }
    }
  }

  resetForm(): void {
    this.appConfigForm.reset();
  }
}
