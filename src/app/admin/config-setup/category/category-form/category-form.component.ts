import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { CategoryService } from '../category.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-category-form',
  templateUrl: './category-form.component.html',
  styleUrls: ['./category-form.component.scss'],
  standalone: false,
})
export class CategoryFormComponent implements OnInit, OnDestroy {
  categoryForm: FormGroup;
  isEditMode = false;
  categoryId: number | null = null;
  originalCategory: any = null; // Store the original category data
  isLoading = false;
  isSubmitting = false;

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ref: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private categoryService: CategoryService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {
    this.categoryForm = this.createForm();
  }

  ngOnInit(): void {
    // Check if this is edit mode based on config data
    if (this.config.data?.category) {
      // If we have the full category object, use it directly
      this.isEditMode = true;
      this.originalCategory = this.config.data.category;
      this.categoryForm.patchValue(this.config.data.category);
      this.categoryForm.get('categoryCode')?.disable();
      this.categoryForm.get('categoryCode')?.updateValueAndValidity();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      categoryName: ['', [Validators.required, Validators.maxLength(100)]],
      categoryCode: [''],
    });
  }

  // private loadCategory(): void {
  //   if (!this.categoryId) return;

  //   this.isLoading = true;
  //   this.categoryService
  //     .find(this.categoryId)
  //     .pipe(takeUntil(this.unsubscribe$))
  //     .subscribe({
  //       next: (res: any) => {
  //         if (res.body?.data) {
  //           this.categoryForm.patchValue(res.body.data);
  //         }
  //         this.isLoading = false;
  //       },
  //       error: (err: any) => {
  //         this.isLoading = false;
  //         this.alertService.showErrorMessage('Failed to load category details');
  //         this.ref.close();
  //       },
  //     });
  // }

  onSubmit(): void {
    if (this.categoryForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.categoryForm.value;

      let operation;
      if (this.isEditMode) {
        const updatedCategory = {
          categoryName: this.categoryForm.value.categoryName,
        };

        const remarksDetails = this.tempRequestService.compareChanges(this.originalCategory, updatedCategory);

        const displayData = JSON.stringify(updatedCategory);
        operation = this.categoryService.makeRequestUpdateType(
          this.categoryForm.getRawValue(),
          displayData,
          remarksDetails
        );
      } else {
        const remarksDetails = 'New data has been created';
        const displayData = JSON.stringify({
          categoryName: formData.categoryName,
        });

        operation = this.categoryService.makeRequestCreateType(formData, displayData, remarksDetails);
      }

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (res && res.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const message = this.isEditMode ? 'Category updated successfully' : 'Category created successfully';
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
    Object.keys(this.categoryForm.controls).forEach((key) => {
      const control = this.categoryForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.categoryForm.get(fieldName);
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
      categoryName: 'Category Name',
      categoryCode: 'Category Code',
      description: 'Description',
    };
    return labels[fieldName] || fieldName;
  }
}
