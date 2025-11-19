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

@Component({
  selector: 'app-create-prefund',
  templateUrl: './create-prefund.component.html',
  styleUrls: ['./create-prefund.component.scss'],
})
export class CreatePrefundComponent implements OnInit, OnDestroy {
  prefundForm!: FormGroup;
  glConfigOptions: { label: string; value: number; data?: any }[] = [];
  isSubmitting = false;
  selectedConfigDetails: any = null;
  processedRateCard: any = null;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private prefundService: PrefundService,
    private settlementConfigurationService: SettlementConfigurationService,
    private authService: AuthService,
    private router: Router,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.fetchGlToGlConfigs();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
    this.settlementConfigurationService
      .getSettlementConfigurationList(query)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res: any) => {
          const list = res?.data?.data || res?.data || res || [];
          this.glConfigOptions = (list || []).map((item: any) => ({
            label: item.configurationName || `Configuration #${item.id}`,
            value: item.id,
            data: item, // Store full configuration data
          }));
        },
        error: () => {
          this.glConfigOptions = [];
        },
      });
  }

  onConfigurationChange(event: any) {
    const selectedId = event.value;
    if (!selectedId) {
      this.selectedConfigDetails = null;
      this.processedRateCard = null;
      return;
    }

    // Find the full configuration from stored data
    const selectedOption = this.glConfigOptions.find(
      (opt) => opt.value === selectedId
    );
    if (selectedOption && selectedOption.data) {
      const configData = selectedOption.data;

      // Parse GL account strings (format: "code(name)")
      const fromGlParts = this.parseGlAccountString(
        configData.fromGlAccountIdStr
      );
      const toGlParts = this.parseGlAccountString(configData.toGlAccountIdStr);

      this.selectedConfigDetails = {
        ...configData,
        fromGlAccount: fromGlParts.code,
        fromGlAccountName: fromGlParts.name,
        toGlAccount: toGlParts.code,
        toGlAccountName: toGlParts.name,
      };

      this.processRateCard(this.selectedConfigDetails.rateCard);
    }
  }

  parseGlAccountString(glAccountStr: string): { code: string; name: string } {
    if (!glAccountStr) {
      return { code: 'N/A', name: '' };
    }

    // Format: "201000000(E-money Creation)"
    const match = glAccountStr.match(/^([^(]+)\(([^)]+)\)$/);
    if (match) {
      return {
        code: match[1].trim(),
        name: match[2].trim(),
      };
    }

    // If no parentheses found, return the whole string as code
    return { code: glAccountStr, name: '' };
  }

  processRateCard(rateCard: any) {
    if (!rateCard) {
      this.processedRateCard = null;
      return;
    }

    try {
      // Validate and parse rate card if it's a string
      let parsedRateCard = rateCard;
      if (typeof rateCard === 'string') {
        try {
          parsedRateCard = JSON.parse(rateCard);
        } catch (parseError) {
          console.error('Invalid rate card JSON:', parseError);
          this.processedRateCard = null;
          return;
        }
      }

      // Handle nested structure
      if (parsedRateCard?.rateCardDetails) {
        this.processedRateCard = parsedRateCard.rateCardDetails;
      } else {
        this.processedRateCard = parsedRateCard;
      }
    } catch (error) {
      console.error('Error processing rate card:', error);
      this.processedRateCard = null;
    }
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

    this.prefundService
      .createPrefundRequest(payload)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.isSubmitting = false;

          if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              response.responseMessage,
              response.responseCode
            );
            // Navigate to all requests list after successful creation
            this.router.navigate(['/admin/prefund/all-requests']);
          } else {
            this.alertService.showCommonAlertMessage(
              response.responseMessage,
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
