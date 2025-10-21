import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { TypeService } from '../type.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-type-form',
  templateUrl: './type-form.component.html',
  styleUrls: ['./type-form.component.scss'],
})
export class TypeFormComponent implements OnInit, OnDestroy {
  typeForm: FormGroup;
  isEditMode = false;
  typeId: number | null = null;
  originalType: any = null; // Store the original type data
  isLoading = false;
  isSubmitting = false;

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ref: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private typeService: TypeService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {
    this.typeForm = this.createForm();
  }

  ngOnInit(): void {
    // Check if this is edit mode based on config data
    if (this.config.data?.type) {
      // If we have the full type object, use it directly
      this.isEditMode = true;
      this.originalType = this.config.data.type;
      this.typeForm.patchValue(this.config.data.type);
      this.typeForm.get('typeCode')?.disable();
      this.typeForm.get('typeCode')?.updateValueAndValidity();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      typeName: ['', [Validators.required, Validators.maxLength(100)]],
      typeCode: ['', [Validators.required, Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(500)]],
      isActive: [true],
    });
  }

  private loadType(): void {
    if (!this.typeId) return;

    this.isLoading = true;
    this.typeService
      .find(this.typeId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          if (res.body?.data) {
            this.typeForm.patchValue(res.body.data);
          }
          this.isLoading = false;
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load type details');
          this.ref.close();
        },
      });
  }

  onSubmit(): void {
    if (this.typeForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.typeForm.value;

      let operation;
      if (this.isEditMode) {
        const updatedType = {
          typeName: this.typeForm.value.typeName,
        };

        const remarksDetails = this.tempRequestService.compareChanges(
          this.originalType,
          updatedType
        );

        const displayData = JSON.stringify(updatedType);
        operation = this.typeService.makeRequestUpdateType(this.typeForm.getRawValue(), displayData, remarksDetails);
      } else {
        const remarksDetails = 'New data has been created';
        const displayData = JSON.stringify({
          typeName: formData.typeName,
        });

        operation = this.typeService.makeRequestCreateType(formData, displayData, remarksDetails);
      }

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (res && res.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const message = this.isEditMode
              ? 'Type updated successfully'
              : 'Type created successfully';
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
    Object.keys(this.typeForm.controls).forEach((key) => {
      const control = this.typeForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.typeForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
      if (control.errors['maxlength']) {
        return `${this.getFieldLabel(fieldName)} exceeds maximum length`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      typeName: 'Type Name',
      typeCode: 'Type Code',
      description: 'Description',
    };
    return labels[fieldName] || fieldName;
  }
}
