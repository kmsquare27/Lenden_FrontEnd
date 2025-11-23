import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { FileService } from 'src/app/core/services/file.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { environment } from 'src/environments/environment';
import { v4 as uuidv4 } from 'uuid';

import { ChargeService } from '../../charges-fees/charge.service';
import { EmoneyService } from '../../emoney/emoney.service';
import { IDistributorRegisteredFilter } from '../distributor-registered.model';
import { DistributorRegistrationService } from '../distributor-registration.service';

@Component({
  selector: 'app-create-e-money-request',
  templateUrl: './create-e-money-request.component.html',
  styleUrls: ['./create-e-money-request.component.scss'],
  standalone: false,
})
export class CreateEMoneyRequestComponent implements OnInit, OnDestroy {
  distributorEMoneyForm!: FormGroup;
  isEditMode = false;
  maxDate: Date = new Date();

  // Data lists
  banklist: any[] = [];
  distributorList: any[] = [];

  // Selected values
  selectedBank: any = null;

  // File upload
  uploadedFiles: any[] = [];
  payloadDocuments: any[] = [];
  baseUrl = environment.baseUrl;

  // Loading states
  isSubmitting = false;
  isLoadingBanks = false;
  isLoadingDistributors = false;

  private unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private fileService: FileService,
    private emoneyService: EmoneyService,
    private distributorRegService: DistributorRegistrationService,
    private chargeService: ChargeService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.loadInitialData();
    this.checkEditMode();
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private initializeForm(): void {
    this.distributorEMoneyForm = this.fb.group({
      id: [''],
      bankName: ['', Validators.required],
      branchName: ['', Validators.required],
      toAccountNumber: ['', Validators.required],
      accountName: ['', Validators.required],
      routingNumber: ['', Validators.required],
      fromAccountNumber: [''],
      depositBranchName: [''],
      depositeDate: [new Date().toISOString().split('T')[0], Validators.required],
      requestedChannel: ['WEB', Validators.required],
      transactionNumber: [uuidv4() as string],
      referenceNo: [''],
      amount: ['', [Validators.required, Validators.min(1)]],
      remarks: [''],
      uploadedDocumentList: [[]],
      transactionCode: ['E_MONEY', Validators.required],
      featureCode: ['E-M_32_05', Validators.required],
      userIdentity: ['', Validators.required],
      instituteCode: ['', Validators.required],
      status: [''],
      isEditable: [''],
      requestId: [''],
      isDeleted: [''],
      approvedBy: [''],
      approvedDate: [''],
      tnxRefNo: [''],
      makerComments: [''],
      checkerComments: [''],
      fromBankName: [''],
      portalIdentity: [''],
    });
  }

  private loadInitialData(): void {
    this.fetchBankList();
    this.getRegisteredDistributorList();
  }

  private checkEditMode(): void {
    const reqId = this.activatedRoute.snapshot.params['id'];
    if (reqId) {
      this.isEditMode = true;
      this.getDetails(reqId);
    }
  }

  fetchBankList(): void {
    this.isLoadingBanks = true;
    this.emoneyService
      .bankList1()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const data = res.body.data;
          this.banklist = data.map((item: any) => ({
            ...item,
            displayName: `${item.bankName} (${item.accountNumber})`,
          }));
          this.isLoadingBanks = false;
        },
        error: () => {
          this.isLoadingBanks = false;
        },
      });
  }

  protected getRegisteredDistributorList(): void {
    this.isLoadingDistributors = true;
    const distributorQueryModel = new IDistributorRegisteredFilter(0, -1);
    this.distributorRegService
      .getDistributorList(distributorQueryModel)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          if (res && res.data) {
            this.distributorList = res.data.map((item: any) => ({
              ...item,
              displayName: `${item.walletNo} (${item.fullName})`,
            }));
          } else {
            this.distributorList = [];
          }
          this.isLoadingDistributors = false;
        },
        error: () => {
          this.isLoadingDistributors = false;
        },
      });
  }

  getDetails(id: any): void {
    this.emoneyService
      .find(id)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const emoneyDetails = res.body.data;
          this.distributorEMoneyForm.patchValue(emoneyDetails);

          // Make fields readonly in edit mode
          if (this.isEditMode) {
            this.distributorEMoneyForm.get('userIdentity')?.disable();
            this.distributorEMoneyForm.get('amount')?.disable();
          }
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }

  onBankChange(bank: any): void {
    if (bank) {
      this.selectedBank = bank;
      this.setBankData(bank);
      this.featureCodeOnBankNameChange(bank);
    }
  }

  setBankData(bank: any): void {
    this.distributorEMoneyForm.patchValue({
      bankName: `${bank.bankName} - ${bank.branchName} - ${bank.accountName} - ${bank.accountNumber}`,
      branchName: bank.branchName,
      routingNumber: bank.routingNumber,
      accountName: bank.accountName,
      toAccountNumber: bank.accountNumber,
      instituteCode: bank.instituteCode,
    });
  }

  onDistributorChange(walletNo: any): void {
    const distributor = this.distributorList.find((el: any) => el.walletNo === walletNo);
    if (distributor) {
      this.distributorEMoneyForm.patchValue({
        fromAccountNumber: distributor.walletNo,
        userIdentity: distributor.walletNo,
      });
    }
  }

  featureCodeOnBankNameChange(bank: any): void {
    const bankId = bank.id;
    const userType = 4; // Distributor

    if (bankId) {
      this.chargeService
        .getFeatureCodeByBankId(userType, bankId, 'IN')
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (response: any) => {
            if (response?.data) {
              this.distributorEMoneyForm.patchValue({
                featureCode: response.data.featureCode,
              });
            }
          },
          error: (error) => {
            console.error('Error fetching feature code:', error);
          },
        });
    }
  }

  onFileSelect(event: any): void {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];

      // Check if file already uploaded
      const fileExists = this.uploadedFiles.some((f) => f.type === file.name);
      if (fileExists) {
        this.alertService.showErrorMessage('This file has already been uploaded');
        event.target.value = '';
        return;
      }

      // Upload file
      const formData = new FormData();
      formData.append('file', file);

      this.fileService
        .public(formData)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe({
          next: (res: any) => {
            this.uploadedFiles.push({
              type: file.name,
              fileName: file.name,
            });
            this.payloadDocuments.push({
              path: res.body.data,
              type: file.name,
              fileName: file.name,
            });
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            event.target.value = '';
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage || 'File upload failed',
              err.error.responseCode
            );
            event.target.value = '';
          },
        });
    }
  }

  triggerFileInput(): void {
    document.getElementById('billerCategoryIcon')?.click();
  }

  removeDocument(index: number): void {
    this.uploadedFiles.splice(index, 1);
    this.payloadDocuments.splice(index, 1);
  }

  clearAllDocuments(): void {
    this.uploadedFiles = [];
    this.payloadDocuments = [];
  }

  downloadFile(index: number): void {
    if (this.payloadDocuments[index]?.path) {
      window.open(`${environment.baseUrl}${this.payloadDocuments[index].path}`, '_blank');
    }
  }

  isImage(fileName: string): boolean {
    const ext = fileName.split('.').pop()?.toLowerCase();
    return ['jpeg', 'jpg', 'png', 'svg', 'gif', 'webp'].includes(ext || '');
  }

  onSubmit(): void {
    if (this.distributorEMoneyForm.invalid) {
      Object.keys(this.distributorEMoneyForm.controls).forEach((key) => {
        this.distributorEMoneyForm.get(key)?.markAsTouched();
      });
      this.alertService.showErrorMessage('Please fill all required fields');
      return;
    }

    if (!this.isEditMode && this.payloadDocuments.length === 0) {
      this.alertService.showErrorMessage('Please upload at least one document');
      return;
    }

    this.isSubmitting = true;

    // Prepare form value (include disabled fields for submission)
    const formValue = {
      ...this.distributorEMoneyForm.getRawValue(),
      uploadedDocumentList: this.payloadDocuments,
    };

    if (this.isEditMode) {
      this.updateRequest(formValue);
    } else {
      this.createRequest(formValue);
    }
  }

  private createRequest(formValue: any): void {
    this.emoneyService
      .createDistributorEMoneyRequest(formValue)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.isSubmitting = false;
          if (res.responseCode.startsWith('S')) {
            this.alertService.showSuccessMessage(res.responseMessage);
            this.router.navigate(['/admin/distributor/e-money/all-request-list']);
          } else {
            this.alertService.showAlertMessage(res.responseMessage, res.responseCode);
          }
        },
        error: (err) => {
          this.isSubmitting = false;
          this.alertService.showAlertMessage(
            err.error?.responseMessage || 'Failed to create request',
            err.error?.responseCode
          );
        },
      });
  }

  private updateRequest(formValue: any): void {
    this.emoneyService
      .updateRequest(formValue)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res) => {
          this.isSubmitting = false;
          if (res?.responseCode.startsWith('S')) {
            this.alertService.showSuccessMessage(res.responseMessage, res.responseCode);
            this.router.navigate(['/admin/emoney']);
          } else {
            this.alertService.showAlertMessage(res?.responseMessage, res.responseCode);
          }
        },
        error: (err) => {
          this.isSubmitting = false;
          this.alertService.showAlertMessage(
            err.error?.responseMessage || 'Failed to update request',
            err.error?.responseCode
          );
        },
      });
  }

  onCancel(): void {
    if (this.isEditMode) {
      this.router.navigate(['/admin/emoney']);
    } else {
      this.router.navigate(['/admin/distributor/e-money/all-request-list']);
    }
  }

  // Helper to check if form control has error and is touched
  hasError(controlName: string, errorType: string): boolean {
    const control = this.distributorEMoneyForm.get(controlName);
    return !!(control?.hasError(errorType) && control?.touched);
  }

  // TrackBy function for ngFor
  trackByIndex(index: number): number {
    return index;
  }
}
