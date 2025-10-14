// notification-config.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationTemplateService } from '../notification-template.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { AlertService } from 'src/app/shared/services/alert.service';

enum UserType {
  USER = 1,
  GROUP = 2,
}

enum ConfigurationType {
  TRANSACTIONAL = 1,
  PROMOTIONAL = 2,
  SYSTEM = 3,
}

interface Feature {
  code: string;
  name: string;
}

interface NotificationType {
  id: number;
  code: number;
  name: string;
  description: string;
  isActive: boolean;
}
interface UserTypeOption {
  value: number;
  label: string;
  description: string;
}

@Component({
  selector: 'app-notification-config',
  templateUrl: './notification-config.component.html',
  styleUrls: ['./notification-config.component.scss'],
})
export class NotificationConfigComponent implements OnInit {
  notificationForm!: FormGroup;
  featuresDisabled: boolean = false;
  isEditMode: boolean = false;
  configId: number | null = null;

  // Enums
  UserType = UserType;
  ConfigurationType = ConfigurationType;

  // Dropdown options
  typeList = [
    { value: UserType.USER, label: 'User' },
    // { value: UserType.GROUP, label: 'Group' },
  ];

  configurationTypeList = [
    { value: ConfigurationType.TRANSACTIONAL, label: 'TRANSACTIONAL' },
    { value: ConfigurationType.PROMOTIONAL, label: 'PROMOTIONAL' },
    { value: ConfigurationType.SYSTEM, label: 'SYSTEM' },
  ];

  userType: any[] = [];
  userList: any[] = [];
  featuresList: Feature[] = [];
  notificationTypeList: NotificationType[] = [];

  // Selected features for display
  selectedFeatures: Feature[] = [];

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationTemplateService,
    private transactionFeature: TransactionFeatureService,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.initializeForm();
  }

  private loadConfigForEdit(id: number): void {
    this.notificationService.getNotificationConfigById(id).subscribe({
      next: (response) => {
        const ok =
          (response && response.responseCode === 'S100000' && response.data) ||
          (response && response.status === 'success' && response.data);
        const data = ok ? response.data : null;
        if (!data) {
          this.alertService.showErrorMessage(
            response?.responseMessage ||
              response?.message ||
              'Failed to load configuration'
          );
          return;
        }

        // Patch fields
        this.notificationForm.patchValue({
          type: data.type,
          selectUser: data.typeId,
          configurationType: data.configurationType,
          notificationType: Array.isArray(data.notificationType)
            ? data.notificationType
            : [],
          isActive: !!data.isActive,
        });

        // Map features codes to selectedFeatures (only if transactional)
        if (data.configurationType === ConfigurationType.TRANSACTIONAL) {
          const codes: string[] = Array.isArray(data.transactionFeature)
            ? data.transactionFeature.map((x: any) => String(x))
            : [];
          if (codes.includes('-1')) {
            this.featuresDisabled = true;
            this.selectedFeatures = [{ name: 'All', code: '-1' }];
          } else {
            this.selectedFeatures = this.featuresList.filter((f) =>
              codes.includes(f.code)
            );
          }
          this.notificationForm.patchValue({ features: this.selectedFeatures });

          // Disable features if notification type contains 100 (All)
          const nt: number[] =
            this.notificationForm.get('notificationType')?.value || [];
          const hasAllNotificationType =
            (nt || []).includes(100) || (nt || []).includes(-1);
          this.featuresDisabled = hasAllNotificationType;
        } else {
          // Not transactional - clear features
          this.selectedFeatures = [];
          this.featuresDisabled = true;
        }
      },
      error: (err) => {
        console.error('Load config failed', err);
        this.alertService.showErrorMessage('Failed to load configuration');
      },
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(async (params) => {
      this.isEditMode = !!params['id'];
      this.configId = params['id'] ? +params['id'] : null;
      await this.loadInitialData();
      if (this.isEditMode && this.configId) {
        this.loadConfigForEdit(this.configId);
      }
    });
  }

  initializeForm(): void {
    this.notificationForm = this.fb.group({
      type: [UserType.USER, Validators.required],
      selectUser: ['', Validators.required],
      configurationType: ['', Validators.required],
      features: [[], Validators.required],
      notificationType: [[], Validators.required],
      isActive: [false],
    });

    // Listen to configurationType changes
    this.notificationForm
      .get('configurationType')
      ?.valueChanges.subscribe((value) => {
        this.onConfigurationTypeChange(value);
      });
  }

  async loadInitialData(): Promise<void> {
    try {
      await Promise.all([
        this.loadFeatures(),
        this.loadNotificationTypes(),
        this.loadUserTypes(),
      ]);
    } catch (error: any) {
      this.alertService.showErrorMessage(error);
    }
  }

  async loadFeatures(): Promise<void> {
    try {
      const response = await this.transactionFeature.query().toPromise();
      const loaded = response.data.data.map((item: any) => ({
        name: item.transactionFeatureName,
        code: String(item.transactionFeatureCode),
      }));
      // Prepend "All" option (use string to match Feature.code type)
      this.featuresList = [{ name: 'All', code: '-1' }, ...loaded];
    } catch (error: any) {
      this.alertService.showErrorMessage(error);
    }
  }

  async loadNotificationTypes(): Promise<void> {
    try {
      const response = await this.notificationService
        .getActiveNotificationTypes()
        .toPromise();

      if (Array.isArray(response)) {
        this.notificationTypeList = response.map((nt: any) => ({
          id: nt.code,
          code: nt.code,
          name: nt.name,
          description: nt.description,
          isActive: nt.isActive,
        }));
      } else if (response && (response as any).data) {
        const wrapped = (response as any).data;
        this.notificationTypeList = (wrapped as any[]).map((nt: any) => ({
          id: nt.code,
          code: nt.code,
          name: nt.name,
          description: nt.description,
          isActive: nt.isActive,
        }));
      } else {
        this.notificationTypeList = [];
      }

      console.log('Loaded notification types:', this.notificationTypeList);
    } catch (error: any) {
      this.alertService.showErrorMessage(error);
    }
  }

  onTypeChange(): void {
    this.notificationForm.patchValue({
      selectUser: '',
    });
    const selectedType = this.notificationForm.get('type')?.value;
    if (selectedType === UserType.USER) {
      this.loadUserTypes();
    } else if (selectedType === UserType.GROUP) {
      this.loadGroups();
    }
  }

  async loadUserTypes(): Promise<void> {
    try {
      const response = await this.notificationService
        .getUserTypes()
        .toPromise();
      const isOk =
        (response && (response as any).status === 'success') ||
        (response && (response as any).responseCode === 'S100000');
      const data = (response as any)?.data;
      if (isOk && data) {
        const items = Object.values(data as any);
        this.userList = (items as any[]).map((userType: any) => ({
          value: userType.id,
          label: userType.text,
          description: userType.description,
        }));
      } else if (data) {
        const items = Object.values(data as any);
        this.userList = (items as any[]).map((userType: any) => ({
          value: userType.id,
          label: userType.text,
          description: userType.description,
        }));
      } else {
        this.userList = [];
      }
    } catch (error: any) {
      this.alertService.showErrorMessage(error);
    }
  }

  async loadGroups(): Promise<void> {
    try {
      // Placeholder for future implementation: fetch groups based on type
      // const response = await this.notificationService.getGroups().toPromise();
      // this.userList = response.data.map((g: any) => ({ value: g.id, label: g.name }));
      this.userList = [];
      this.alertService.showErrorMessage(
        'Group selected. Currently no group available. Please select User.'
      );
    } catch (error) {
      this.alertService.showErrorMessage(error as any);
    }
  }

  onFeaturesChange(selectedFeatures: Feature[]): void {
    // Enforce "All" exclusivity
    const hasAll = (selectedFeatures || []).some((f) => f.code === '-1');
    if (hasAll) {
      this.selectedFeatures = [{ name: 'All', code: '-1' }];
    } else {
      this.selectedFeatures = selectedFeatures || [];
    }
    this.notificationForm.patchValue({
      features: this.selectedFeatures,
    });
  }

  removeFeature(feature: Feature): void {
    this.selectedFeatures = this.selectedFeatures.filter(
      (f) => f.code !== feature.code
    );
    this.notificationForm.patchValue({
      features: this.selectedFeatures,
    });
  }

  onCancel(): void {
    this.notificationForm.reset();
    this.selectedFeatures = [];
    this.notificationForm.patchValue({
      type: UserType.USER,
    });
  }

  async onSave(): Promise<void> {
    if (this.notificationForm.valid) {
      try {
        const payload = this.preparePayload();
        let response: any;
        if (this.isEditMode && this.configId) {
          // Update path
          const dataWithId = { id: this.configId, ...payload.data };
          response = await this.notificationService
            .updateNotificationConfig(dataWithId, payload.displayData)
            .toPromise();
        } else {
          // Create path
          response = await this.notificationService
            .saveNotificationConfig(payload.data, payload.displayData)
            .toPromise();
        }

        // Check if response indicates success or error
        console.log('Save response:', response);
        
        // Extract body if it's an HttpResponse object
        const responseData = response?.body || response;
        const responseCode = responseData?.responseCode || responseData?.status;
        const isSuccess = responseCode === 'S100000' || responseCode === 'success';
        const message = responseData?.responseMessage || responseData?.message;

        console.log('Response details:', { responseData, responseCode, isSuccess, message });

        if (isSuccess) {
          // Show success message
          if (message) {
            this.alertService.showSuccessMessage(message);
            // Allow toast to render before navigation
            setTimeout(() => {
              this.onCancel();
              this.router.navigate([
                '/admin/notification-template/push-notification/config/list',
              ]);
            }, 100);
          } else {
            // No message, navigate immediately
            this.onCancel();
            this.router.navigate([
              '/admin/notification-template/push-notification/config/list',
            ]);
          }
        } else {
          // Show error message
          if (message) {
            this.alertService.showErrorMessage(message);
          }
        }
      } catch (error: any) {
        this.alertService.showErrorMessage(error);
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onNotificationTypeChange(values: number[]): void {
    const hasAll = (values || []).includes(100) || (values || []).includes(-1);
    if (hasAll) {
      // Keep only 100 (All) - normalize to 100
      this.notificationForm.patchValue({ notificationType: [100] });
      // Disable features and set to All
      this.featuresDisabled = true;
      this.onFeaturesChange([{ name: 'All', code: '-1' }]);
    } else {
      // Enable features only if configurationType is TRANSACTIONAL
      const configType = this.notificationForm.get('configurationType')?.value;
      this.featuresDisabled = configType !== ConfigurationType.TRANSACTIONAL;
    }
  }

  preparePayload(): any {
    const formValue = this.notificationForm.value;

    const data = {
      type: formValue.type,
      typeId: formValue.selectUser,
      notificationType: Array.isArray(formValue.notificationType)
        ? formValue.notificationType.includes(100)
          ? [100]
          : formValue.notificationType
        : [formValue.notificationType],
      configurationType: formValue.configurationType,
      transactionFeature: this.isTransactionalConfig()
        ? this.selectedFeatures.some((f) => f.code === '-1')
          ? ['-1']
          : this.selectedFeatures.map((f) => f.code)
        : [],
      isActive: !!formValue.isActive,
    };

    return {
      data,
      displayData: JSON.stringify({
        type: this.typeList.find((t) => t.value === formValue.type)?.label,
        user: this.userList.find((u: any) => u.value === formValue.selectUser)
          ?.label,
        configurationType: this.configurationTypeList.find(
          (ct) => ct.value === formValue.configurationType
        )?.label,
        features: this.selectedFeatures.map((f) => f.name).join(', '),
        notificationType: (Array.isArray(formValue.notificationType)
          ? formValue.notificationType
          : [formValue.notificationType]
        )
          .map(
            (code: number) =>
              this.notificationTypeList.find((nt) => nt.id === code)?.name ||
              code
          )
          .join(', '),
      }),
    };
  }

  private markFormGroupTouched(): void {
    Object.keys(this.notificationForm.controls).forEach((key) => {
      const control = this.notificationForm.get(key);
      control?.markAsTouched();
    });
  }

  // Helper method to check if field has error
  hasError(fieldName: string): boolean {
    const field = this.notificationForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  onConfigurationTypeChange(value: number): void {
    const isTransactional = value === ConfigurationType.TRANSACTIONAL;

    if (isTransactional) {
      // Enable features field
      this.featuresDisabled = false;
      this.notificationForm
        .get('features')
        ?.setValidators([Validators.required]);
    } else {
      // Hide and disable features field
      this.featuresDisabled = true;
      this.notificationForm.get('features')?.clearValidators();
      this.notificationForm.patchValue({ features: [] });
      this.selectedFeatures = [];
    }
    this.notificationForm.get('features')?.updateValueAndValidity();
  }

  isTransactionalConfig(): boolean {
    return (
      this.notificationForm.get('configurationType')?.value ===
      ConfigurationType.TRANSACTIONAL
    );
  }
}
