import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { SubTypeService } from '../subtype.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { TypeService } from '../../type/type.service';

@Component({
  selector: 'app-subtype-form',
  templateUrl: './subtype-form.component.html',
  styleUrls: ['./subtype-form.component.scss'],
})
export class SubTypeFormComponent implements OnInit, OnDestroy {
  subTypeForm: FormGroup;
  isEditMode = false;
  subTypeId: number | null = null;
  originalSubType: any = null; // Store the original subtype data
  isLoading = false;
  isSubmitting = false;
  typesList: any[] = [];

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ref: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private typeService: TypeService,
    private subTypeService: SubTypeService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {
    this.subTypeForm = this.createForm();
  }

  ngOnInit(): void {
    // Load types list for dropdown
    this.loadTypesList();

    // Check if this is edit mode based on config data
    if (this.config.data?.subType) {
      // If we have the full subtype object, use it directly
      this.isEditMode = true;
      this.originalSubType = this.config.data.subType;
      this.subTypeForm.patchValue(this.config.data.subType);
      this.subTypeForm.get('subtypeCode')?.disable();
      this.subTypeForm.get('subtypeCode')?.updateValueAndValidity();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      subtypeName: ['', [Validators.required, Validators.maxLength(100)]],
      subtypeCode: [''],
      typeId: ['', Validators.required],
    });
  }

  private loadTypesList(): void {
    this.isLoading = true;
    this.typeService
      .list()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          if (res && res.data) {
            this.typesList = res.data;

            if (this.isEditMode) {
              this.subTypeForm.get('typeId')?.setValue(
                this.config.data?.subType?.typeId || null
              );
            }
          }
        },
        error: (err: any) => {
          this.isLoading = false;
          // this.alertService.showErrorMessage('Failed to load types');
        },
      });
  }

  onSubmit(): void {
    if (this.subTypeForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.subTypeForm.value;

      let operation;
      if (this.isEditMode) {
        const updatedSubType = formData;

        const remarksDetails = this.tempRequestService.compareChanges(
          this.originalSubType,
          updatedSubType
        );

        const displayData = JSON.stringify(updatedSubType);
        operation = this.subTypeService.makeRequestUpdateType(
          this.subTypeForm.getRawValue(),
          displayData,
          remarksDetails
        );
      } else {
        const remarksDetails = 'New data has been created';
        const displayData = JSON.stringify(formData);

        operation = this.subTypeService.makeRequestCreateType(
          formData,
          displayData,
          remarksDetails
        );
      }

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (
            res &&
            res.body &&
            res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            const message = this.isEditMode
              ? 'Sub type updated successfully'
              : 'Sub type created successfully';
            this.alertService.showSuccessMessage(message);
            this.ref.close(res);
            return;
          }

          if (
            res &&
            res.body &&
            res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            this.alertService.showErrorMessage(
              res.body.responseMessage || 'Operation failed'
            );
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
    Object.keys(this.subTypeForm.controls).forEach((key) => {
      const control = this.subTypeForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.subTypeForm.get(fieldName);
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
      subtypeName: 'Sub Type Name',
      subtypeCode: 'Sub Type Code',
      typeId: 'Type',
    };
    return labels[fieldName] || fieldName;
  }
}
