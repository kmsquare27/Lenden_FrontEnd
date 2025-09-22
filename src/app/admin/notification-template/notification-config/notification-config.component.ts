// notification-config.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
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
    private router: Router
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadInitialData();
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

        const response = await this.notificationService
          .saveNotificationConfig(payload.data, payload.displayData)
          .toPromise();

        // Show backend message
        if (response && (response as any).responseMessage) {
          this.alertService.showSuccessMessage(
            (response as any).responseMessage
          );
        } else {
          this.alertService.showSuccessMessage('Operation is successful');
        }

        // Reset form and navigate to list
        this.onCancel();
        this.router.navigate([
          '/admin/notification-template/push-notification/config/list',
        ]);
      } catch (error: any) {
        this.alertService.showErrorMessage(error);
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  onNotificationTypeChange(values: number[]): void {
    const hasAll = (values || []).includes(-1);
    if (hasAll) {
      // Keep only -1
      this.notificationForm.patchValue({ notificationType: [-1] });
      // Disable features and set to All
      this.featuresDisabled = true;
      this.onFeaturesChange([{ name: 'All', code: '-1' }]);
    } else {
      // Enable features
      this.featuresDisabled = false;
    }
  }

  preparePayload(): any {
    const formValue = this.notificationForm.value;

    const data = {
      type: formValue.type,
      typeId: formValue.selectUser,
      notificationType: Array.isArray(formValue.notificationType)
        ? formValue.notificationType.includes(-1)
          ? [-1]
          : formValue.notificationType
        : [formValue.notificationType],
      configurationType: formValue.configurationType,
      transactionFeature: this.selectedFeatures.some((f) => f.code === '-1')
        ? ['-1']
        : this.selectedFeatures.map((f) => f.code),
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
}
