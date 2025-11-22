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
  standalone: false,
})
export class NotificationConfigComponent implements OnInit {
  notificationForm!: FormGroup;
  featuresDisabled: boolean = false;
  isEditMode: boolean = false;
  configId: number | null = null;

  UserType = UserType;
  ConfigurationType = ConfigurationType;

  typeList = [
    { value: UserType.USER, label: 'User' },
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

  private async loadConfigForEdit(id: number): Promise<void> {
    this.notificationService.getNotificationConfigById(id).subscribe({
      next: async (response) => {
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

        this.notificationForm.patchValue({
          type: data.type,
          selectUser: data.typeId,
          configurationType: data.configurationType,
          isActive: !!data.isActive,
        }, { emitEvent: false });

        const notificationTypes = Array.isArray(data.notificationType)
          ? data.notificationType
          : [];
        
        setTimeout(() => {
          this.notificationForm.patchValue({
            notificationType: notificationTypes
          }, { emitEvent: false });
        }, 300);

        await this.loadFeatures(data.typeId);

        const featuresControl = this.notificationForm.get('features');
        if (data.configurationType === ConfigurationType.TRANSACTIONAL) {
          const codes: string[] = Array.isArray(data.transactionFeature)
            ? data.transactionFeature.map((x: any) => String(x))
            : [];
          if (codes.includes('-1') || codes.includes('All')) {
            this.featuresDisabled = true;
            this.selectedFeatures = [{ name: 'All', code: '-1' }];
          } else {
            this.selectedFeatures = this.featuresList.filter((f) =>
              codes.includes(f.code)
            );
          }
          this.notificationForm.patchValue({ features: this.selectedFeatures }, { emitEvent: false });

          const hasAllNotificationType = notificationTypes.includes(100) || notificationTypes.includes(-1);
          this.featuresDisabled = hasAllNotificationType;
          
          if (hasAllNotificationType) {
            featuresControl?.disable({ emitEvent: false });
          } else {
            featuresControl?.enable({ emitEvent: false });
          }
        } else {
          this.selectedFeatures = [];
          this.featuresDisabled = true;
          featuresControl?.disable({ emitEvent: false });
        }
      },
      error: (err) => {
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

    this.notificationForm
      .get('configurationType')
      ?.valueChanges.subscribe((value) => {
        this.onConfigurationTypeChange(value);
      });
  }

  async loadInitialData(): Promise<void> {
    try {
      await Promise.all([
        this.loadNotificationTypes(),
        this.loadUserTypes(),
      ]);
    } catch (error: any) {
      this.alertService.showErrorMessage(error);
    }
  }

  async loadFeatures(userTypeId?: number): Promise<void> {
    try {
      const typeId = userTypeId || this.notificationForm?.get('selectUser')?.value;
      const params = typeId ? { userType: typeId } : {};
      
      const response = await this.transactionFeature.query(params).toPromise();
      const loaded = response.data.data.map((item: any) => ({
        name: item.transactionFeatureName,
        code: String(item.transactionFeatureCode),
      }));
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

      let types: NotificationType[] = [];
      if (Array.isArray(response)) {
        types = response.map((nt: any) => ({
          id: Number(nt.id ?? nt.code),
          code: Number(nt.code),
          name: nt.name,
          description: nt.description,
          isActive: !!nt.isActive,
        }));
      } else if (response && (response as any).data) {
        const wrapped = (response as any).data;
        types = (wrapped as any[]).map((nt: any) => ({
          id: Number(nt.id ?? nt.code),
          code: Number(nt.code),
          name: nt.name,
          description: nt.description,
          isActive: !!nt.isActive,
        }));
      }

      const uniqueCodes = new Set();
      const uniqueTypes = types.filter(t => {
        if (uniqueCodes.has(t.code)) {
          return false;
        }
        uniqueCodes.add(t.code);
        return true;
      });

      const hasNone = uniqueTypes.some(t => t.code === 0);
      
      if (!hasNone) {
        const maxId = uniqueTypes.length > 0 ? Math.max(...uniqueTypes.map(t => Number(t.id) || 0)) : 0;
        this.notificationTypeList = [
          { id: maxId + 1, code: 0, name: 'None', description: 'No notification', isActive: true },
          ...uniqueTypes
        ];
      } else {
        this.notificationTypeList = uniqueTypes;
      }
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

  onUserSelectionChange(): void {
    const userTypeId = this.notificationForm.get('selectUser')?.value;
    if (userTypeId) {
      this.loadFeatures(userTypeId);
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
      this.userList = [];
      this.alertService.showErrorMessage(
        'Group selected. Currently no group available. Please select User.'
      );
    } catch (error) {
      this.alertService.showErrorMessage(error as any);
    }
  }

  onFeaturesChange(selectedFeatures: Feature[]): void {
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
          const dataWithId = { id: this.configId, ...payload.data };
          response = await this.notificationService
            .updateNotificationConfig(dataWithId, payload.displayData)
            .toPromise();
        } else {
          response = await this.notificationService
            .saveNotificationConfig(payload.data, payload.displayData)
            .toPromise();
        }

        const responseData = response?.body || response;
        const responseCode = responseData?.responseCode || responseData?.status;
        const isSuccess = responseCode === 'S100000' || responseCode === 'success';
        const message = responseData?.responseMessage || responseData?.message;

        if (isSuccess) {
          if (message) {
            this.alertService.showSuccessMessage(message);
            setTimeout(() => {
              this.onCancel();
              this.router.navigate([
                '/admin/notification-template/push-notification/config/list',
              ]);
            }, 100);
          } else {
            this.onCancel();
            this.router.navigate([
              '/admin/notification-template/push-notification/config/list',
            ]);
          }
        } else {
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

  onNotificationTypeChange(values: number[] | string[]): void {
    const selected = Array.isArray(values) ? values.map((v: any) => Number(v)) : [];
    if (selected.length === 0) {
      return;
    }

    const hasNone = selected.includes(0);
    const hasAll = selected.includes(100);

    // Enforce exclusivity for None and All
    if (hasNone) {
      this.notificationForm.patchValue({ notificationType: [0] });
      return;
    }

    if (hasAll) {
      this.notificationForm.patchValue({ notificationType: [100] });
      return;
    }

    // Remove any stray 0/100 if present alongside regular selections
    const cleaned = selected.filter((c) => c !== 0 && c !== 100);
    if (cleaned.length !== selected.length) {
      this.notificationForm.patchValue({ notificationType: cleaned });
    }
  }

  preparePayload(): any {
    const formValue = this.notificationForm.value;

    let notificationTypes = Array.isArray(formValue.notificationType)
      ? formValue.notificationType
      : [formValue.notificationType];
    
    if (notificationTypes.includes(100)) {
      notificationTypes = [100];
    } else if (notificationTypes.includes(0)) {
      notificationTypes = [0];
    }

    const data = {
      type: formValue.type,
      typeId: formValue.selectUser,
      notificationType: notificationTypes,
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
        notificationType: notificationTypes
          .map(
            (code: number) =>
              this.notificationTypeList.find((nt) => nt.code === code)?.name ||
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

  hasError(fieldName: string): boolean {
    const field = this.notificationForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  onConfigurationTypeChange(value: number): void {
    const isTransactional = value === ConfigurationType.TRANSACTIONAL;
    const featuresControl = this.notificationForm.get('features');

    if (isTransactional) {
      this.featuresDisabled = false;
      featuresControl?.enable({ emitEvent: false });
      featuresControl?.setValidators([Validators.required]);
    } else {
      this.featuresDisabled = true;
      featuresControl?.disable({ emitEvent: false });
      featuresControl?.clearValidators();
      this.notificationForm.patchValue({ features: [] }, { emitEvent: false });
      this.selectedFeatures = [];
    }
    featuresControl?.updateValueAndValidity({ emitEvent: false });
  }

  isTransactionalConfig(): boolean {
    return (
      this.notificationForm.get('configurationType')?.value ===
      ConfigurationType.TRANSACTIONAL
    );
  }
}
