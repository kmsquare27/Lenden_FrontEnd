import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { GroupPermissionService } from '../group-permission.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { ITransactionFeature, IGroupPermissionMatrix } from '../group-permission.model';
import { UserType, USER_TYPE_LIST } from 'src/app/shared/common/common.constant';

@Component({
  selector: 'app-group-permission-form',
  templateUrl: './group-permission-form.component.html',
  standalone: false,
})
export class GroupPermissionFormComponent implements OnInit, OnDestroy {
  permissionForm: FormGroup;
  isEditMode = false;
  isLoading = false;
  isSubmitting = false;
  searchTerm = '';

  groups: Array<{ label: string; value: string }> = [];
  userTypes: Array<{ label: string; value: number }> = [];
  features: ITransactionFeature[] = [];

  originalPermission: IGroupPermissionMatrix | null = null;
  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private groupPermissionService: GroupPermissionService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {
    this.permissionForm = this.createForm();
  }

  ngOnInit(): void {
    // Check if editing from route parameters
    this.route.params.pipe(takeUntil(this.unsubscribe$)).subscribe((params) => {
      if (params['group'] && params['userType']) {
        this.isEditMode = true;
        // Store group and userType for later use
        this.permissionForm.patchValue({
          group: params['group'],
          userType: Number(params['userType']),
        });
        // Disable fields in edit mode
        this.permissionForm.get('group')?.disable();
        this.permissionForm.get('userType')?.disable();
        // Load existing permission data
        this.loadExistingPermission(params['group'], params['userType']);
      }
    });

    // Load dropdown data
    this.loadGroups();
    this.loadUserTypes();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      group: [{ value: '', disabled: this.isEditMode }],
      userType: [{ value: '', disabled: this.isEditMode }],
      features: this.fb.array([]),
    });
  }

  private loadGroups(): void {
    this.groupPermissionService
      .getGroupList()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const list = res?.data ?? res ?? [];
          this.groups = (list || []).map((g: any) => ({
            label: g.groupName || g.name || g.groupCode,
            value: g.groupCode ?? g.code,
          }));
        },
        error: (err: any) => {
          this.alertService.showErrorMessage('Failed to load groups');
        },
      });
  }

  private loadUserTypes(): void {
    // Use USER_TYPE_LIST from common constants
    this.userTypes = USER_TYPE_LIST.map((u: any) => ({
      label: u.label,
      value: Number(u.value),
    }));
  }

  private loadExistingPermission(groupCode: string, userType: string): void {
    this.isLoading = true;
    this.groupPermissionService
      .getMatrixByGroupCode(groupCode)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          const matrix = res?.data ?? res;
          this.originalPermission = matrix;
          this.features = matrix?.features ?? [];
          this.populateFeaturesFormArray(this.features);
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load existing permission data');
        },
      });
  }

  onGroupChange(groupCode: string): void {
    if (!groupCode) {
      this.features = [];
      this.clearFeaturesFormArray();
      return;
    }

    // Load permission matrix for the selected group (with current user type if available)
    const userType = this.permissionForm.get('userType')?.value;
    if (userType) {
      this.loadPermissionMatrix(groupCode, userType);
    }
  }

  onUserTypeChange(userType: number): void {
    if (!userType) {
      this.features = [];
      this.clearFeaturesFormArray();
      return;
    }

    // Load permission matrix for the selected user type (with current group if available)
    const group = this.permissionForm.get('group')?.value;
    if (group) {
      this.loadPermissionMatrix(group, userType);
    }
  }

  private loadPermissionMatrix(groupCode: string, userType: number): void {
    this.isLoading = true;
    this.groupPermissionService
      .getMatrixByGroupCode(groupCode)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          const matrix = res?.data ?? res;

          // Filter features by user type if needed
          this.features = (matrix?.features ?? []).filter(
            (f: any) => !matrix?.userType || matrix.userType === userType
          );

          this.populateFeaturesFormArray(this.features);
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load permission matrix');
          this.features = [];
          this.clearFeaturesFormArray();
        },
      });
  }

  private populateFeaturesFormArray(features: ITransactionFeature[]): void {
    this.clearFeaturesFormArray();
    const featuresArray = this.permissionForm.get('features') as FormArray;

    features.forEach((feature: ITransactionFeature) => {
      featuresArray.push(
        this.fb.group({
          transactionFeatureName: [feature.transactionFeatureName],
          transactionFeatureCode: [feature.transactionFeatureCode],
          transactionFeatureDescription: [feature.transactionFeatureDescription],
          allowed: [feature.allowed ?? false],
        })
      );
    });
  }

  private clearFeaturesFormArray(): void {
    const featuresArray = this.permissionForm.get('features') as FormArray;
    while (featuresArray.length > 0) {
      featuresArray.removeAt(0);
    }
  }

  getFeatureFormGroup(index: number): FormGroup {
    return (this.permissionForm.get('features') as FormArray).at(index) as FormGroup;
  }

  getFeatureAllowedControl(index: number): FormControl {
    return (this.permissionForm.get('features') as FormArray).at(index).get('allowed') as FormControl;
  }

  onSubmit(): void {
    if (this.permissionForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;

      const formValue = this.permissionForm.getRawValue();
      const features = formValue.features.map((f: any) => ({
        transactionFeatureName: f.transactionFeatureName,
        transactionFeatureCode: f.transactionFeatureCode,
        transactionFeatureDescription: f.transactionFeatureDescription,
        allowed: f.allowed,
      }));

      const payload: IGroupPermissionMatrix = {
        group: formValue.group,
        userType: formValue.userType,
        features: features,
      };

      // Create display data with concatenated feature strings
      const featuresDisplayString = features
        .map(
          (f: any) =>
            `Name: ${f.transactionFeatureName}, Code: ${f.transactionFeatureCode}, Allowed: ${f.allowed ? 'Yes' : 'No'}`
        )
        .join(' | ');

      const payloadDisplayData = {
        group: formValue.group,
        userType: formValue.userType,
        features: featuresDisplayString,
      };

      const displayData = JSON.stringify(payloadDisplayData);
      const remarksDetails = JSON.stringify(featuresDisplayString);

      this.groupPermissionService
        .makeRequestSaveGroupPermission(payload, displayData, remarksDetails)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res: any) => {
            this.isSubmitting = false;
            if (res && res.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              const message = 'Group permissions updated successfully';
              this.alertService.showSuccessMessage(message);
              this.router.navigate(['/admin/config-setup/group-feature-permission']);
              return;
            }

            if (res && res.body && res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showErrorMessage(res.body.responseMessage || 'Operation failed');
            }
          },
          error: (err: any) => {
            this.isSubmitting = false;
            this.alertService.showErrorMessage('Failed to save group permissions');
          },
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin/config-setup/group-permission']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.permissionForm.controls).forEach((key) => {
      const control = this.permissionForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.permissionForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      group: 'Group Code',
      userType: 'User Type',
    };
    return labels[fieldName] || fieldName;
  }

  get filteredFeatures(): ITransactionFeature[] {
    return this.features.filter((f) => f.transactionFeatureName.toLowerCase().includes(this.searchTerm.toLowerCase()));
  }

  getActualFeatureIndex(feature: ITransactionFeature): number {
    return this.features.findIndex((f) => f.transactionFeatureCode === feature.transactionFeatureCode);
  }
}
