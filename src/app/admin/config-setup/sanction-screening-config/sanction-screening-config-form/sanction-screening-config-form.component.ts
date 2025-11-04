import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { SanctionScreeningConfigService } from '../sanction-screening-config.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-sanction-screening-config-form',
  templateUrl: './sanction-screening-config-form.component.html',
  styleUrls: ['./sanction-screening-config-form.component.scss'],
})
export class SanctionScreeningConfigFormComponent implements OnInit, OnDestroy {
  configForm: FormGroup;
  isEditMode = false;
  originalConfig: any = null;
  isSubmitting = false;

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ref: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private configService: SanctionScreeningConfigService,
    private alertService: AlertService
  ) {
    this.configForm = this.createForm();
  }

  ngOnInit(): void {
    if (this.config.data?.config) {
      this.isEditMode = true;
      this.originalConfig = this.config.data.config;
      this.configForm.patchValue(this.config.data.config);
      // Disable version field in edit mode
      this.configForm.get('version')?.disable();
      this.configForm.get('version')?.updateValueAndValidity();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      version: ['', [Validators.maxLength(50)]],
      apiKey: ['', [Validators.required, Validators.maxLength(255)]],
      sourceApplication: ['', [Validators.maxLength(100)]],
      defaultNationality: ['', [Validators.maxLength(100)]],
      defaultMatchingPct: [85, [Validators.min(0), Validators.max(100)]],
      description: ['', [Validators.maxLength(500)]],
    });
  }

  onSubmit(): void {
    // Only check if apiKey is valid
    const apiKeyControl = this.configForm.get('apiKey');
    if (apiKeyControl?.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.configForm.getRawValue();

      let operation;
      if (this.isEditMode) {
        // For update, only send fields that can be updated
        const updateData: any = {
          apiKey: formData.apiKey,
        };
        // Only include optional fields if they have values
        if (
          formData.defaultMatchingPct !== null &&
          formData.defaultMatchingPct !== undefined
        ) {
          updateData.defaultMatchingPct = formData.defaultMatchingPct;
        }
        operation = this.configService.updateVersion(updateData);
      } else {
        // For create, send all fields except id and isActive
        const createData: any = {
          apiKey: formData.apiKey,
        };
        // Only include optional fields if they have values
        if (formData.version) {
          createData.version = formData.version;
        }
        if (formData.sourceApplication) {
          createData.sourceApplication = formData.sourceApplication;
        }
        if (formData.defaultNationality) {
          createData.defaultNationality = formData.defaultNationality;
        }
        if (
          formData.defaultMatchingPct !== null &&
          formData.defaultMatchingPct !== undefined
        ) {
          createData.defaultMatchingPct = formData.defaultMatchingPct;
        }
        if (formData.description) {
          createData.description = formData.description;
        }
        operation = this.configService.create(createData);
      }

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (
            res &&
            res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            const message = this.isEditMode
              ? 'Config updated successfully'
              : 'Config created successfully';
            this.alertService.showSuccessMessage(message);
            this.ref.close(res);
            return;
          }

          if (
            res &&
            res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            this.alertService.showErrorMessage(
              res.responseMessage || 'Operation failed'
            );
          }
        },
        error: (err: any) => {
          this.isSubmitting = false;
          const errorMessage =
            err?.error?.responseMessage || err?.message || 'Operation failed';
          this.alertService.showErrorMessage(errorMessage);
        },
      });
    } else {
      // Mark only apiKey as touched to show validation error
      const apiKeyControl = this.configForm.get('apiKey');
      if (apiKeyControl) {
        apiKeyControl.markAsTouched();
      }
    }
  }

  onCancel(): void {
    this.ref.close();
  }

  getFieldError(fieldName: string): string {
    const control = this.configForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
      if (control.errors['maxlength']) {
        return `${this.getFieldLabel(fieldName)} exceeds maximum length`;
      }
      if (control.errors['min']) {
        return `${this.getFieldLabel(fieldName)} must be at least ${
          control.errors['min'].min
        }`;
      }
      if (control.errors['max']) {
        return `${this.getFieldLabel(fieldName)} must be at most ${
          control.errors['max'].max
        }`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      version: 'Version',
      apiKey: 'API Key',
      sourceApplication: 'Source Application',
      defaultNationality: 'Default Nationality',
      defaultMatchingPct: 'Default Matching Percentage',
      description: 'Description',
    };
    return labels[fieldName] || fieldName;
  }
}
