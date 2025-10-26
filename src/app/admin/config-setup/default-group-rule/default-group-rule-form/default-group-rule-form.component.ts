import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { DefaultGroupRuleService } from '../default-group-rule.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-default-group-rule-form',
  templateUrl: './default-group-rule-form.component.html',
})
export class DefaultGroupRuleFormComponent implements OnInit, OnDestroy {
  ruleForm: FormGroup;
  isEditMode = false;
  originalRule: any = null;
  isLoading = false;
  isSubmitting = false;

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ref: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private ruleService: DefaultGroupRuleService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {
    this.ruleForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.config.data?.rule) {
      this.isEditMode = true;
      this.originalRule = this.config.data.rule;
      this.ruleForm.patchValue(this.config.data.rule);
    }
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
      specificity: ['', Validators.required],
      priority: [''],
      groupCode: ['', Validators.required],
    });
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

        const remarksDetails = this.tempRequestService.compareChanges(
          this.originalRule,
          updatedRule
        );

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
          if (res && res.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const message = this.isEditMode
              ? 'Default group rule updated successfully'
              : 'Default group rule created successfully';
            this.alertService.showSuccessMessage(message);
            this.ref.close(res);
            return;
          }

          if (res && res.body && res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showErrorMessage(res.body.responseMessage || 'Operation failed');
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
      specificity: 'Specificity',
      priority: 'Priority',
      groupCode: 'Group Code',
    };
    return labels[fieldName] || fieldName;
  }
}
