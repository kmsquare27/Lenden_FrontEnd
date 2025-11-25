import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { DefaultGroupRuleService } from '../default-group-rule.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { USER_TYPE_LIST, UserType } from 'src/app/shared/common/common.constant';
import { SubTypeService } from '../../subtype/subtype.service';

@Component({
  selector: 'app-default-group-rule-form',
  templateUrl: './default-group-rule-form.component.html',
  standalone: false,
})
export class DefaultGroupRuleFormComponent implements OnInit, OnDestroy {
  ruleForm: FormGroup;
  isEditMode = false;
  originalRule: any = null;
  isLoading = false;
  isSubmitting = false;
  isMerchant = false;

  // Dropdown options
  userTypeOptions: any[] = [];
  merchantCategories: any[] = [];
  merchantTypes: any[] = [];
  merchantSubtypes: any[] = [];
  groups: any[] = [];

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ref: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private ruleService: DefaultGroupRuleService,
    private subtypeService: SubTypeService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {
    this.ruleForm = this.createForm();
  }

  ngOnInit(): void {
    this.userTypeOptions = USER_TYPE_LIST.map((u: any) => ({
      label: u.label,
      value: Number(u.value),
    }));

    if (this.config.data?.rule) {
      this.isEditMode = true;
      this.originalRule = this.config.data.rule;
      this.ruleForm.patchValue(this.config.data.rule);

      if (this.config.data?.rule?.userType) {
        // Load groups for selected userType
        this.ruleService
          .getGroupsByUserType(this.config.data.rule.userType)
          .pipe(takeUntil(this.unsubscribe$))
          .subscribe({
            next: (res: any) => {
              this.groups = res.data || [];
              this.ruleForm.get('groupCode')?.patchValue(this.config.data.rule.groupCode);
            },
            error: () => {
              // this.alertService.showErrorMessage('Failed to load groups');
            },
          });
      }

      // If in edit mode and userType is merchant, load merchant-related dropdowns
      if (this.originalRule.userType === UserType.MERCHANT) {
        this.isMerchant = true;
        this.loadMerchantDropdowns();
      }
    }

    // Listen to userType changes
    this.ruleForm
      .get('userType')
      ?.valueChanges.pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => this.onUserTypeChange());

    // Listen to merchantType changes to load subtypes
    this.ruleForm
      .get('merchantTypeId')
      ?.valueChanges.pipe(takeUntil(this.unsubscribe$))
      .subscribe((typeId) => {
        if (typeId) {
          this.loadMerchantSubtypes(typeId);
        }
      });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      userType: ['', Validators.required],
      merchantCategory: [''],
      merchantTypeId: [''],
      merchantSubtypeId: [''],
      // specificity: [''],
      // priority: [''],
      groupCode: ['', Validators.required],
    });
  }

  private loadMerchantDropdowns(): void {
    this.isLoading = true;

    // Load merchant categories
    this.ruleService
      .getMerchantCategories()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.merchantCategories = res.data || [];
          if (this.isEditMode) {
            this.ruleForm.get('merchantCategory')?.setValue(this.originalRule.merchantCategory || '');
          }
        },
        error: () => {
          // this.alertService.showErrorMessage('Failed to load merchant categories');
        },
      });

    // Load merchant types
    this.ruleService
      .getMerchantTypes()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.merchantTypes = res.data || [];
          if (this.isEditMode) {
            this.ruleForm.get('merchantTypeId')?.setValue(this.originalRule.merchantTypeId || '');
          }
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          // this.alertService.showErrorMessage('Failed to load merchant types');
        },
      });
  }

  private loadMerchantSubtypes(typeId: number): void {
    this.subtypeService
      .listByTypeId(typeId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.merchantSubtypes = res.data || [];
          if (this.isEditMode) {
            this.ruleForm.get('merchantSubtypeId')?.setValue(this.originalRule.merchantSubtypeId || '');
          }
        },
        error: () => {
          // this.alertService.showErrorMessage('Failed to load merchant subtypes');
        },
      });
  }

  onUserTypeChange(): void {
    const userType = this.ruleForm.get('userType')?.value;
    const merchantCategoryControl = this.ruleForm.get('merchantCategory');
    const merchantTypeControl = this.ruleForm.get('merchantTypeId');
    const merchantSubtypeControl = this.ruleForm.get('merchantSubtypeId');

    // Reset merchant-related fields
    this.ruleForm.patchValue({
      merchantCategory: '',
      merchantTypeId: '',
      merchantSubtypeId: '',
    });

    if (+userType === UserType.MERCHANT) {
      // Merchant user type - make merchant fields required
      // merchantCategoryControl?.setValidators([Validators.required]);
      // merchantTypeControl?.setValidators([Validators.required]);
      // merchantSubtypeControl?.setValidators([Validators.required]);
      this.isMerchant = true;

      // Load merchant dropdowns only when merchant is selected
      this.loadMerchantDropdowns();
    } else {
      this.isMerchant = false;
      // Other user types - make merchant fields optional
      // merchantCategoryControl?.setValidators([]);
      // merchantTypeControl?.setValidators([]);
      // merchantSubtypeControl?.setValidators([]);
    }

    // Update validity of controls
    // merchantCategoryControl?.updateValueAndValidity();
    // merchantTypeControl?.updateValueAndValidity();
    // merchantSubtypeControl?.updateValueAndValidity();

    if (userType) {
      // Load groups for selected userType
      this.ruleService
        .getGroupsByUserType(userType)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res: any) => {
            this.groups = res.data || [];
          },
          error: () => {
            // this.alertService.showErrorMessage('Failed to load groups');
          },
        });
    }
  }

  onSubmit(): void {
    if (this.ruleForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.ruleForm.value;

      let operation;
      if (this.isEditMode) {
        const updatedRule = {
          id: this.originalRule.id,
          ...formData,
        };

        const remarksDetails = this.tempRequestService.compareChanges(this.originalRule, updatedRule);

        const displayData = JSON.stringify(updatedRule);
        operation = this.ruleService.makeRequestUpdateRule(updatedRule, displayData, remarksDetails);
      } else {
        const remarksDetails = 'New default group rule has been created';
        const displayData = JSON.stringify(formData);

        operation = this.ruleService.makeRequestCreateRule(formData, displayData, remarksDetails);
      }

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (res && res.data && res.data.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const message = this.isEditMode
              ? 'Default group rule updated successfully'
              : 'Default group rule created successfully';
            this.alertService.showSuccessMessage(message);
            this.ref.close(res);
            return;
          }

          if (res && res.data && res.data.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showErrorMessage(res.data.responseMessage || 'Operation failed');
          }
        },
        error: (err: any) => {
          this.isSubmitting = false;
          this.alertService.showErrorMessage('Failed to save default group rule');
        },
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.ref.close();
  }

  private markFormGroupTouched(): void {
    Object.keys(this.ruleForm.controls).forEach((key) => {
      const control = this.ruleForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.ruleForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      userType: 'User Type',
      merchantCategory: 'Merchant Category',
      merchantTypeId: 'Merchant Type ID',
      merchantSubtypeId: 'Merchant Subtype ID',
      // specificity: 'Specificity',
      // priority: 'Priority',
      groupCode: 'Group',
    };
    return labels[fieldName] || fieldName;
  }
}
