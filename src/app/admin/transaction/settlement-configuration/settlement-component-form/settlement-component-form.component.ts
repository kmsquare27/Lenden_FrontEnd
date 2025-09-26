import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormControl,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SettlementConfigurationService } from '../settlement-configuration.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ReconciliationService } from '../../../reconciliation/reconciliation.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ResponseCodeEnum } from '../../../../shared/Entity/response.enum';
import { AccountService } from 'src/app/auth/account.service';

@Component({
    selector: 'app-settlement-component-form',
    templateUrl: './settlement-component-form.component.html',
    styleUrls: ['./settlement-component-form.component.scss'],
    standalone: false
})
export class SettlementComponentFormComponent implements OnInit {
  settlementForm: FormGroup;
  isEditMode = false;
  settlementId: number | null = null;
  loading = false;

  // Change detection properties
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  // Dropdown data
  transactionFeatures: any[] = [];
  glAccounts: any[] = [];
  isLoadingGlAccounts = true;
  username = '';

  constructor(
    private fb: FormBuilder,
    private settlementService: SettlementConfigurationService,
    private reconciliationService: ReconciliationService,
    private router: Router,
    private route: ActivatedRoute,
    private alertService: AlertService,
    private tempRequestService: TempRequestService,
    private accService: AccountService
  ) {
    this.settlementForm = this.fb.group({
      configurationName: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      transactionFeatureCode: ['', Validators.required],
      liabilityAccountId: ['', Validators.required],
      tcsAccountId: ['', Validators.required],
      // hasTransactionFee: [false],
      status: [true],
    });
  }

  ngOnInit(): void {
    this.loadDropDownData();

    this.accService.identity().subscribe((account: any) => {
      if (account) {
        this.username = account?.userName || account?.data?.username || '';
      }
    });

    // // Dynamically add/remove transactionFee control
    // this.settlementForm
    //   .get('hasTransactionFee')
    //   ?.valueChanges.subscribe((checked) => {
    //     if (checked) {
    //       this.settlementForm.addControl(
    //         'transactionFee',
    //         new FormControl(null, [
    //           Validators.required,
    //           Validators.pattern(/^\d+(\.\d+)?$/),
    //           Validators.max(100),
    //         ])
    //       );
    //     } else {
    //       this.settlementForm.removeControl('transactionFee');
    //     }
    //   });

    // // If you want to show the input on load if hasTransactionFee is true
    // if (this.settlementForm.get('hasTransactionFee')?.value) {
    //   this.settlementForm.addControl(
    //     'transactionFee',
    //     new FormControl(null, [
    //       Validators.required,
    //       Validators.pattern(/^\d+(\.\d+)?$/),
    //       Validators.max(100),
    //     ])
    //   );
    // }

    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.isEditMode = true;
        this.settlementId = +params['id'];
        this.loadSettlementConfiguration(this.settlementId);
      }
    });
  }

  private loadDropDownData(): void {
    this.isLoadingGlAccounts = true;

    forkJoin({
      features: this.reconciliationService
        .getFeatureCodeDropDown()
        .pipe(catchError(() => of({ data: [] }))),
      glAccounts: this.reconciliationService
        .getAllGlAccounts()
        .pipe(catchError(() => of({ data: [] }))),
    }).subscribe((response: any) => {
      this.transactionFeatures = response.features.data;
      this.glAccounts = [...response.glAccounts.data];
      this.isLoadingGlAccounts = false;
    });
  }

  loadSettlementConfiguration(id: number): void {
    this.loading = true;
    this.settlementService.getSettlementConfigurationById(id).subscribe({
      next: (response: any) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.settlementForm.patchValue(response.data);
          this.previousData = { ...response.data };
        } else {
          this.alertService.showErrorMessage(
            'Failed to load settlement configuration'
          );
        }
        this.loading = false;
      },
      error: (error) => {
        this.alertService.showErrorMessage(
          'Failed to load settlement configuration'
        );
        this.loading = false;
      },
    });
  }

  onSubmit(): void {
    if (this.settlementForm.valid) {
      this.loading = true;
      const formData = this.settlementForm.value;

      // Handle transaction fee similar to settlement component
      const payload = {
        configurationName: formData.configurationName,
        description: formData.description,
        transactionFeatureCode: formData.transactionFeatureCode,
        liabilityAccountId: formData.liabilityAccountId,
        tcsAccountId: formData.tcsAccountId,
        // settlementTransactionFeeInPercentage: formData.hasTransactionFee
        //   ? formData.transactionFee
        //   : 0,
        status: formData.status,
      };

      if (this.isEditMode) {
        // Check if there are any changes
        const hasChanges = this.hasFormChanges(payload);
        if (!hasChanges) {
          this.alertService.showCommonAlertMessage(
            'No changes detected. Please make changes before updating.',
            'INFO'
          );
          this.loading = false;
          return;
        }
      }

      if (this.isEditMode && this.settlementId) {
        this.updatedData = { ...payload };
        this.displayData = JSON.stringify(this.updatedData);
        this.remarksDetails = this.tempRequestService.compareChanges(
          this.previousData,
          this.updatedData
        );

        this.settlementService
          .updateSettlementConfiguration(
            {...payload as any, id: this.settlementId},
            this.displayData,
            this.remarksDetails
          )
          .subscribe({
            next: (response: any) => {
              if (
                response.body?.responseCode ===
                ResponseCodeEnum.OPERATION_SUCCESSFUL
              ) {
                this.alertService.showCommonAlertMessage(
                  response.body.responseMessage,
                  response.body.responseCode
                );
                this.router.navigate(['/admin/settlement-configuration']);
              } else {
                this.alertService.showResponseAlert(
                  response.body?.responseCode,
                  response.body?.responseMessage
                );
              }
              this.loading = false;
            },
            error: (error) => {
              this.alertService.showCommonAlertMessage(
                error.error?.responseMessage ||
                  'Failed to update settlement configuration',
                error.error?.responseCode
              );
              this.loading = false;
            },
          });
      } else {
        const payloadWithCreatedInfo = {...payload, createdBy: this.username, createdDate: new Date() };
        const displayData = JSON.stringify(payloadWithCreatedInfo);
        const remarksDetails = 'Settlement configuration created';

        this.settlementService
          .createSettlementConfiguration(
            payloadWithCreatedInfo as any,
            displayData,
            remarksDetails
          )
          .subscribe({
            next: (res: any) => {
              if (
                res.body?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
              ) {
                this.alertService.showCommonAlertMessage(
                  res.body.responseMessage,
                  res.body.responseCode
                );
                this.router.navigate(['/admin/settlement-configuration']);
              } else {
                this.alertService.showResponseAlert(
                  res.body?.responseCode,
                  res.body?.responseMessage
                );
              }
              this.loading = false;
            },
            error: (err) => {
              this.alertService.showCommonAlertMessage(
                err.error?.responseMessage,
                err.error?.responseCode
              );
              this.loading = false;
            },
          });
      }
    }
  }

  // if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
  //             this.alertService.showCommonAlertMessage(
  //               res.body?.responseMessage,
  //               res.body?.responseCode
  //             );
  //             this.getList();
  //           } else {
  //             this.alertService.showResponseAlert(
  //               res.body.responseCode,
  //               res.body.responseMessage,
  //             );
  //           }

  cancel(): void {
    this.router.navigate(['/admin/settlement-configuration']);
  }

  // Helper methods for form validation
  isFieldInvalid(fieldName: string): boolean {
    const field = this.settlementForm.get(fieldName);
    return field ? field.invalid && field.touched : false;
  }

  getFieldError(fieldName: string): string {
    const field = this.settlementForm.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required'])
        return `${this.getFieldLabel(fieldName)} is required`;
      if (field.errors['minlength'])
        return `${this.getFieldLabel(fieldName)} must be at least ${
          field.errors['minlength'].requiredLength
        } characters`;
      // if (field.errors['min'])
      //   return `${this.getFieldLabel(fieldName)} must be at least ${
      //     field.errors['min'].min
      //   }`;
      // if (field.errors['max'])
      //   return `${this.getFieldLabel(fieldName)} must be at most ${
      //     field.errors['max'].max
      //   }`;
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      configurationName: 'Configuration Name',
      description: 'Description',
      transactionFeatureCode: 'Transaction Feature',
      liabilityAccountId: 'Liability Account',
      tcsAccountId: 'TCS Account',
      // settlementTransactionFeeInPercentage: 'Transaction Fee',
    };
    return labels[fieldName] || fieldName;
  }

  private hasFormChanges(newData: any): boolean {
    if (!this.previousData) return false;

    const fieldsToCompare = [
      'configurationName',
      'description',
      'transactionFeatureCode',
      'liabilityAccountId',
      'tcsAccountId',
      'status',
    ];

    return fieldsToCompare.some(
      (field) => this.previousData[field] !== newData[field]
    );
  }
}
