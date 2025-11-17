import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { PrefundService } from '../prefund.service';
import { Subject, takeUntil } from 'rxjs';
import { SettlementConfigurationService } from 'src/app/admin/transaction/settlement-configuration/settlement-configuration.service';
import { AuthService } from 'src/app/auth/auth.service';
import { format } from 'date-fns';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

interface Branch {
  branchName: string;
  routingNumber: string | null;
}

@Component({
  selector: 'app-create-prefund',
  templateUrl: './create-prefund.component.html',
  styleUrls: ['./create-prefund.component.scss'],
})
export class CreatePrefundComponent implements OnInit, OnDestroy {
  prefundForm: FormGroup | any;
  isSubmitting = false;
  glConfigOptions: { label: string; value: number }[] = [];

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private alertService: AlertService,
    private prefundService: PrefundService,
    private settlementService: SettlementConfigurationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.fetchGlToGlConfigs();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  initializeForm() {
    this.prefundForm = this.fb.group({
      glToGlTransferConfigurationId: ['', [Validators.required]],
      amount: [
        '',
        [
          Validators.required,
          Validators.maxLength(50),
          Validators.pattern(/^\d+$/),
        ],
      ],
      description: ['', [Validators.maxLength(300)]],
    });
  }

  fetchGlToGlConfigs() {
    const query = { pageNumber: 0, pageSize: -1 };
    this.settlementService
      .getSettlementConfigurationList(query)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const list = res?.data?.data || res?.data || res || [];
          this.glConfigOptions = (list || []).map((item: any) => ({
            label: item.configurationName || `Configuration #${item.id}`,
            value: item.id,
          }));
        },
        error: () => {
          this.glConfigOptions = [];
        },
      });
  }

  onSubmit() {
    if (this.prefundForm.invalid) {
      this.markFormGroupTouched(this.prefundForm);
      this.alertService.showCommonAlertMessage(
        'Please fill all required fields correctly',
        'ERROR'
      );
      return;
    }

    this.isSubmitting = true;
    const formData = this.prefundForm.value;

    // Add createdBy and createdDate to payload
    const currentDate = format(new Date(), 'yyyy-MM-dd');
    const username = this.authService.getLoggedInUserInfo?.username || '';

    const payload = {
      ...formData,
      createdBy: username,
      createdDate: currentDate,
    };

    // Prepare display data for checker review (only the 3 fields)
    const selectedConfigLabel = this.glConfigOptions.find(
      (opt) => opt.value === formData.glToGlTransferConfigurationId
    )?.label;

    const amountNum = parseFloat(formData.amount);
    const amountFormatted = isNaN(amountNum) ? '0.0000' : amountNum.toFixed(4);

    const displayData = {
      'GL to GL Configuration':
        selectedConfigLabel || formData.glToGlTransferConfigurationId,
      Amount: amountFormatted,
      Description: formData.description || 'N/A',
      'Created By': username,
      'Created Date': currentDate,
    };

    this.prefundService
      .createPrefundRequest(payload, displayData)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: any) => {
          this.isSubmitting = false;

          if (
            response?.body?.responseCode ===
            ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            this.alertService.showCommonAlertMessage(
              response.body.responseMessage ||
                'Prefund request created successfully',
              response.body.responseCode
            );
            // Navigate to all requests list after successful creation
            // this.router.navigate(['/admin/prefund/all-requests']);
          } else {
            this.alertService.showCommonAlertMessage(
              response?.body?.responseMessage ||
                'Failed to create prefund request',
              'ERROR'
            );
          }
        },
        error: (error: any) => {
          this.isSubmitting = false;
        },
      });
  }

  onCancel() {
    this.router.navigate(['/admin/prefund/all-requests']);
  }

  onReset() {
    this.prefundForm.reset();
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.prefundForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getErrorMessage(fieldName: string): string {
    const field = this.prefundForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return 'This field is required';
      if (field.errors['pattern']) return 'Invalid format';
      if (field.errors['min']) return 'Amount must be greater than 0';
      if (field.errors['maxlength'])
        return `Maximum ${field.errors['maxlength'].requiredLength} characters allowed`;
    }
    return '';
  }
}
