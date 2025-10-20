import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CategoryService } from '../category.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-category-form',
  templateUrl: './category-form.component.html',
  styleUrls: ['./category-form.component.scss'],
})
export class CategoryFormComponent implements OnInit, OnDestroy {
  categoryForm: FormGroup;
  isEditMode = false;
  categoryId: number | null = null;
  isLoading = false;
  isSubmitting = false;

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private categoryService: CategoryService,
    private alertService: AlertService
  ) {
    this.categoryForm = this.createForm();
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.categoryId = +params['id'];
        this.loadCategory();
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      categoryName: ['', [Validators.required, Validators.maxLength(100)]],
      categoryCode: ['', [Validators.required, Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(500)]],
      isActive: [true],
    });
  }

  private loadCategory(): void {
    if (!this.categoryId) return;

    this.isLoading = true;
    this.categoryService
      .find(this.categoryId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          if (res.body?.data) {
            this.categoryForm.patchValue(res.body.data);
          }
          this.isLoading = false;
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load category details');
          this.router.navigate(['/admin/config-setup/category']);
        },
      });
  }

  onSubmit(): void {
    if (this.categoryForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.categoryForm.value;

      const operation = this.isEditMode
        ? this.categoryService.update(this.categoryId!, formData)
        : this.categoryService.create(formData);

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          const message = this.isEditMode
            ? 'Category updated successfully'
            : 'Category created successfully';
          this.alertService.showSuccessMessage(message);
          this.router.navigate(['/admin/category']);
        },
        error: (err: any) => {
          this.isSubmitting = false;
          const message = this.isEditMode
            ? 'Failed to update category'
            : 'Failed to create category';
          this.alertService.showErrorMessage(message);
        },
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin/config-setup/category']);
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
