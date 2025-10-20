import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { TypeService } from '../type.service';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-type-form',
  templateUrl: './type-form.component.html',
  styleUrls: ['./type-form.component.scss'],
})
export class TypeFormComponent implements OnInit, OnDestroy {
  typeForm: FormGroup;
  isEditMode = false;
  typeId: number | null = null;
  isLoading = false;
  isSubmitting = false;

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private typeService: TypeService,
    private alertService: AlertService
  ) {
    this.typeForm = this.createForm();
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.typeId = +params['id'];
        this.loadType();
      }
    });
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
          this.router.navigate(['/admin/config-setup/type']);
        },
      });
  }

  onSubmit(): void {
    if (this.typeForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.typeForm.value;

      const operation = this.isEditMode
        ? this.typeService.update(this.typeId!, formData)
        : this.typeService.create(formData);

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          const message = this.isEditMode
            ? 'Type updated successfully'
            : 'Type created successfully';
          this.alertService.showSuccessMessage(message);
          this.router.navigate(['/admin/type']);
        },
        error: (err: any) => {
          this.isSubmitting = false;
          const message = this.isEditMode
            ? 'Failed to update type'
            : 'Failed to create type';
          this.alertService.showErrorMessage(message);
        },
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/admin/config-setup/type']);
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
