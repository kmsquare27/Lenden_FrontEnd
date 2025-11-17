import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { PrefundService } from '../prefund.service';
import { Subject, takeUntil } from 'rxjs';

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
  bankList: { label: string; value: string }[] = [];
  branchList: Branch[] = [];
  isSubmitting = false;
  selectedBank: string = '';

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private alertService: AlertService,
    private prefundService: PrefundService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.fetchBankList();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  initializeForm() {
    this.prefundForm = this.fb.group({
      fromAccountNumber: [
        '',
        [Validators.required, Validators.pattern(/^\d+$/)],
      ],
      toAccountNumber: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      bankName: ['', Validators.required],
      branchName: ['', Validators.required],
      accountName: ['', Validators.required],
      routingNumber: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      remarks: ['', Validators.maxLength(300)],
    });
  }

  fetchBankList() {
    this.prefundService
      .getBankList()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: any) => {
          if (response.responseCode === 'S100000') {
            this.bankList = response.data.map((bankObj: any) => ({
              label: bankObj.bankName,
              value: bankObj.bankName,
            }));
          } else {
            this.alertService.showCommonAlertMessage(
              'Failed to fetch bank list',
              'ERROR'
            );
          }
        },
        error: (error) => {
          console.error('Error fetching bank list:', error);
          this.alertService.showCommonAlertMessage(
            'Failed to fetch bank list',
            'ERROR'
          );
        },
      });
  }

  onBankChange(event: any) {
    const selectedBankName = event.value;
    this.selectedBank = selectedBankName;

    // Clear branch and routing number when bank changes
    this.prefundForm.patchValue({
      branchName: '',
      routingNumber: '',
    });

    if (selectedBankName) {
      this.fetchBranchList(selectedBankName);
    } else {
      this.branchList = [];
    }
  }

  fetchBranchList(bankName: string) {
    this.prefundService
      .getBranches(bankName)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: any) => {
          if (response.responseCode === 'S100000') {
            this.branchList = response.data.map((branch: any) => ({
              branchName: branch.branchName,
              routingNumber: branch.routingNumber,
            }));
          } else {
            this.branchList = [];
            this.alertService.showCommonAlertMessage(
              'Failed to fetch branch list',
              'ERROR'
            );
          }
        },
        error: (error) => {
          console.error('Error fetching branches:', error);
          this.branchList = [];
          this.alertService.showCommonAlertMessage(
            'Failed to fetch branch list',
            'ERROR'
          );
        },
      });
  }

  onBranchChange(event: any) {
    const selectedBranchName = event.value;
    const selectedBranch = this.branchList.find(
      (branch) => branch.branchName === selectedBranchName
    );

    if (selectedBranch && selectedBranch.routingNumber) {
      this.prefundForm.patchValue({
        routingNumber: selectedBranch.routingNumber,
      });
    } else {
      this.prefundForm.patchValue({
        routingNumber: '',
      });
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

    // Prepare display data for checker review
    const displayData = {
      'From Account Number': formData.fromAccountNumber,
      'To Account Number': formData.toAccountNumber,
      Amount: formData.amount ? formData.amount.toFixed(4) : '0.0000',
      'Bank Name': formData.bankName,
      'Branch Name': formData.branchName,
      'Account Name': formData.accountName,
      'Routing Number': formData.routingNumber,
      Remarks: formData.remarks || 'N/A',
    };

    this.prefundService
      .createPrefundRequest(formData, displayData)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: any) => {
          this.isSubmitting = false;
          this.alertService.showCommonAlertMessage(
            response.responseMessage || 'Prefund request created successfully',
            response.responseCode
          );

          // Navigate to all requests list after successful creation
          this.router.navigate(['/admin/prefund/all-requests']);
        },
        error: (error: any) => {
          this.isSubmitting = false;
          this.alertService.showCommonAlertMessage(
            error?.error?.responseMessage || 'Failed to create prefund request',
            'ERROR'
          );
        },
      });
  }

  onCancel() {
    this.router.navigate(['/admin/prefund/all-requests']);
  }

  onReset() {
    this.prefundForm.reset();
    this.branchList = [];
    this.selectedBank = '';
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
