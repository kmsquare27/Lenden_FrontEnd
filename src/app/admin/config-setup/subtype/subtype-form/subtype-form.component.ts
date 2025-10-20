import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { SubTypeService } from '../subtype.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-subtype-form',
  templateUrl: './subtype-form.component.html',
  styleUrls: ['./subtype-form.component.scss'],
})
export class SubTypeFormComponent implements OnInit, OnDestroy {
  subTypeForm: FormGroup;
  isEditMode = false;
  subTypeId: number | null = null;
  isLoading = false;
  isSubmitting = false;

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private subTypeService: SubTypeService,
    private alertService: AlertService
  ) {
    this.subTypeForm = this.createForm();
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.subTypeId = +params['id'];
        this.loadSubType();
      }
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      subTypeName: ['', [Validators.required, Validators.maxLength(100)]],
      subTypeCode: ['', [Validators.required, Validators.maxLength(50)]],
      description: ['', [Validators.maxLength(500)]],
      isActive: [true],
    });
  }

  private loadSubType(): void {
    if (!this.subTypeId) return;

    this.isLoading = true;
    this.subTypeService
      .find(this.subTypeId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          if (res.body?.data) {
            this.subTypeForm.patchValue(res.body.data);
          }
          this.isLoading = false;
        },
        error: (err: any) => {
          this.isLoading = false;
          this.alertService.showErrorMessage('Failed to load sub type details');
          this.router.navigate(['/admin/config-setup/subtype']);
        },
      });
  }

  onSubmit(): void {
    if (this.subTypeForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.subTypeForm.value;

      const operation = this.isEditMode
        ? this.subTypeService.update(this.subTypeId!, formData)
        : this.subTypeService.create(formData);

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          const message = this.isEditMode
            ? 'Sub type updated successfully'
            : 'Sub type created successfully';
          this.alertService.showSuccessMessage(message);
          this.router.navigate(['/admin/subtype']);
        },
        error: (err: any) => {
          this.isSubmitting = false;
          const message = this.isEditMode
            ? 'Failed to update sub type'
            : 'Failed to create sub type';
          this.alertService.showErrorMessage(message);
        },
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin/config-setup/subtype']);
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
      subTypeName: 'Sub Type Name',
      subTypeCode: 'Sub Type Code',
      description: 'Description',
    };
    return labels[fieldName] || fieldName;
  }
}
