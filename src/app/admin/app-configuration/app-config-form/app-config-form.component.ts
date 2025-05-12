import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppConfig } from '../app-configuration.model';
import { UserType } from 'src/app/shared/common/common.constant';
import { ActivatedRoute, Router } from '@angular/router';
import { AppConfigurationService } from '../app-configuration.service';

@Component({
  selector: 'app-app-config-form',
  templateUrl: './app-config-form.component.html',
  styleUrls: ['./app-config-form.component.scss']
})
export class AppConfigFormComponent implements OnInit {
  appConfigForm!: FormGroup;
  isEditMode = false;
  platforms = ['IOS', 'ANDROID'];
  userTypes = [
    { label: 'Agent', value: UserType.AGENT },
    { label: 'Customer', value: UserType.CUSTOMER },
    { label: 'Merchant', value: UserType.MERCHANT },
    { label: 'Admin', value: UserType.ADMIN },
    { label: 'Distributor', value: UserType.DISTRIBUTOR },
    { label: 'DSR', value: UserType.DSR }
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private appConfigService: AppConfigurationService
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode = true;
      this.loadAppConfig(id);
    }
  }

  private initForm(): void {
    this.appConfigForm = this.fb.group({
      blacklistVersion: ['', Validators.required],
      forceUpdateEnabled: [false],
      forceUpdateVersion: ['', Validators.required],
      link: ['', [Validators.required, Validators.pattern('https?://.+')]],
      message: ['', Validators.required],
      platform: ['', Validators.required],
      userType: [0, Validators.required],
      requestAuthKey: ['', Validators.required],
      isServiceAvailable: [false],
      deviceBindingEnabled: [false],
      notificationMessageBn: ['', Validators.required],
      notificationMessageEn: ['', Validators.required]
    });
  }

  private loadAppConfig(id: number): void {
    this.appConfigService.getAppConfigById(id).subscribe({
      next: (config) => {
        this.appConfigForm.patchValue({
          blacklistVersion: config.blacklistVersion,
          forceUpdateEnabled: config.forceUpdateEnabled,
          forceUpdateVersion: config.forceUpdateVersion,
          link: config.link,
          message: config.message,
          platform: config.platform,
          userType: config.userType,
          requestAuthKey: config.requestAuthKey,
          isServiceAvailable: config.isServiceAvailable,
          deviceBindingEnabled: config.deviceBindingEnabled,
          notificationMessageBn: config.notificationMessageBn,
          notificationMessageEn: config.notificationMessageEn
        });
      },
      error: (error) => {
        console.error('Error loading app config:', error);
      }
    });
  }

  onSubmit(): void {
    if (this.appConfigForm.valid) {
      const formData: AppConfig = this.appConfigForm.value;
      
      if (this.isEditMode) {
        const id = this.route.snapshot.params['id'];
        this.appConfigService.updateAppConfig(id, formData).subscribe({
          next: () => {
            this.router.navigate(['/admin/app-configuration']);
          },
          error: (error) => {
            console.error('Error updating app config:', error);
          }
        });
      } else {
        this.appConfigService.createAppConfig(formData).subscribe({
          next: () => {
            this.router.navigate(['/admin/app-configuration']);
          },
          error: (error) => {
            console.error('Error creating app config:', error);
          }
        });
      }
    }
  }

  resetForm(): void {
    this.appConfigForm.reset();
  }
}
