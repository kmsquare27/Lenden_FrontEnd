import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, tap, finalize } from 'rxjs/operators';

@Component({
  selector: 'app-multi-wallet-feature-config-create',
  templateUrl: './multi-wallet-feature-config-create.component.html',
  styleUrls: ['./multi-wallet-feature-config-create.component.scss'],
})
export class MultiWalletFeatureConfigCreateComponent {
  featureConfigCreationForm!: FormGroup;
  featureOptions: any[] = [];
  walletOptions: any[] = [];
  selectedWallet: any = null;
  selectedTransactionFeature: any = null;
  loadingFeatures = false;
  loadingWallets = false;
  createBy: string = '';
  isEditMode = false;
  featureConfigId: string | null = null;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private alertService: AlertService,
    private multiWalletService: MultiWalletService
  ) {
    this.initForm();
  }

  ngOnInit() {
    this.featureConfigId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.featureConfigId;

  
    this.loadOptions().subscribe(() => {
      this.fetchAccountAndSetRole();

      if (this.isEditMode) {
        this.loadFeatureConfigDetails();
      }
    });
  }
 
  loadOptions(): Observable<any> {
    this.loadingFeatures = true;
    this.loadingWallets = true;

    return forkJoin([this.loadFeatureOptions(), this.loadWalletOptions()]).pipe(
      finalize(() => {
        this.loadingFeatures = false;
        this.loadingWallets = false;
      })
    );
  }

  initForm() {
    this.featureConfigCreationForm = this.fb.group({
      featureCode: [null, Validators.required],
      featureName: [null],
      walletId: [null, Validators.required],
      walletName: [null],
      isActive: [true],
      createdBy: [this.createBy || 'defaultUser', Validators.required],
    });
  }
  loadFeatureConfigDetails() {
    console.log('Loading feature config details... before if');
    if (!this.featureConfigId) return;
    console.log('Loading feature config details... after if');

    forkJoin([this.loadFeatureOptions(), this.loadWalletOptions()]).subscribe(
      () => {
        console.log('Feature options and wallet options loaded successfully.');
        this.multiWalletService
          .getFeatureConfigDetails(this.featureConfigId!)
          .subscribe(
            (response) => {  // Changed from configDetails to response
              // Check if response is successful
              if (response.responseCode === 'S100000') {
                const data = response.data;  // Access data from response
                
                const selectedFeature = this.featureOptions.find(
                  (opt) => opt.value === data.featureCode
                );
                const selectedWallet = this.walletOptions.find(
                  (opt) => opt.value === data.walletId
                );
    
                console.log('Selected Feature:', selectedFeature);
                console.log('Selected Wallet:', selectedWallet);
    
                this.featureConfigCreationForm.patchValue({
                  featureCode: selectedFeature?.value || data.featureCode || null,
                  featureName: selectedFeature?.label || data.featureName || null,
                  walletId: selectedWallet?.value || data.walletId || null,
                  walletName: selectedWallet?.label || data.walletName || null,
                  isActive: data.isActive || true,
                  createdBy: data.createdBy || this.createBy || 'defaultUser',
                });
    
                this.selectedTransactionFeature = selectedFeature;
                this.selectedWallet = selectedWallet;
              } else {
                this.alertService.showCommonAlertMessage(
                  response.responseMessage || 'Failed to load feature configuration',
                  response.responseCode || 'ERROR'
                );
              }
            },
            (error) => {
              console.error('Error loading feature config details:', error);
              this.alertService.showCommonAlertMessage(
                error.message || 'Failed to load feature configuration',
                error.status || 'ERROR'
              );
            }
          );
      },
      (error) => {
        console.error('Error loading options:', error);
        this.alertService.showCommonAlertMessage(
          error.message || 'Failed to load options',
          error.status || 'ERROR'
        );
      }
    );
  }

  loadFeatureOptions(): Observable<any> {
    this.loadingFeatures = true;
    return this.multiWalletService.getFeatureList().pipe(
      tap((response) => {
        if (response.responseCode === 'S100000') {
          this.featureOptions = response.data.map((item: any) => ({
            label: item.transactionFeatureName,
            value: item.transactionFeatureCode,
            name: item.transactionFeatureName,
            code: item.transactionFeatureCode,
          }));
        }
        this.loadingFeatures = false;
      }),
      catchError((error) => {
        this.alertService.showCommonAlertMessage(
          error.responseMessage,
          error.responseCode
        );
        this.loadingFeatures = false;
        return of(null);
      })
    );
  }

  loadWalletOptions(): Observable<any> {
    this.loadingWallets = true;
    return this.multiWalletService.getWalletListInfo().pipe(
      tap((response: any) => {
        if (response?.data && response.data.length > 0) {
          this.walletOptions = response.data.map((item: any) => ({
            label: item.value,
            value: item.key,
            name: item.value,
          }));
        }
        this.loadingWallets = false;
      }),
      catchError((error) => {
        this.alertService.showCommonAlertMessage(
          error.responseMessage,
          error.responseCode
        );
        this.loadingWallets = false;
        return of(null);
      })
    );
  }

  onFeatureCodeChange(event: any) {
    const selectedValue = event.value;
    const selectedFeature = this.featureOptions.find(
      (opt) => opt.value === selectedValue
    );

    if (selectedFeature) {
      this.featureConfigCreationForm.patchValue(
        {
          featureCode: selectedFeature.value,
          featureName: selectedFeature.label,
        },
        { emitEvent: false }
      );

      this.selectedTransactionFeature = selectedFeature;
    }
  }

  onWalletSelect(event: any) {
    const selectedValue = event.value;
    const selectedWallet = this.walletOptions.find(
      (opt) => opt.value === selectedValue
    );

    if (selectedWallet) {
      this.featureConfigCreationForm.patchValue(
        {
          walletId: selectedValue,
          walletName: selectedWallet.label,
        },
        { emitEvent: false }
      );

      this.selectedWallet = selectedWallet;
    }
  }

  private fetchAccountAndSetRole(): void {
    this.multiWalletService.fetchAccount().subscribe({
      next: (account) => {
        this.createBy = account.data?.username || 'defaultUser';
        this.featureConfigCreationForm.patchValue(
          {
            createdBy: this.createBy,
          },
          { emitEvent: false }
        );
      },
      error: (err) => {
        this.createBy = 'defaultUser';
        this.featureConfigCreationForm.patchValue(
          {
            createdBy: this.createBy,
          },
          { emitEvent: false }
        );
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }

  // onSubmit() {
  //   this.featureConfigCreationForm.markAllAsTouched();

  //   if (this.featureConfigCreationForm.invalid) {
  //     this.alertService.showCommonAlertMessage(
  //       'Please fill all required fields',
  //       'E100000'
  //     );
  //     return;
  //   }

  //   const formData = this.featureConfigCreationForm.value;
  //   const data = {
  //     featureCode: formData.featureCode,
  //     featureName: formData.featureName,
  //     walletId: formData.walletId,
  //     walletName: formData.walletName,
  //     isActive: formData.isActive,
  //     createdBy: formData.createdBy,
  //   };

  //   const displayData = JSON.stringify(data);
  //   const remarksDetails = {
  //     action: this.isEditMode
  //       ? 'Update Feature Config'
  //       : 'Create Feature Config',
  //     performedBy: formData.createdBy,
  //     timestamp: new Date().toISOString(),
  //   };

  //   if (this.isEditMode && this.featureConfigId) {
  //     this.multiWalletService
  //       .updateFeatureConfig(
  //         this.featureConfigId,
  //         data,
  //         displayData,
  //         JSON.stringify(remarksDetails),
  //         formData.featureCode
  //       )
  //       .subscribe(
  //         (response) => {
  //           this.handleResponse(response);
  //         },
  //         (error) => {
  //           this.handleError(error);
  //         }
  //       );
  //   } else {
  //     this.multiWalletService
  //       .createFeatureConfig(
  //         data,
  //         displayData,
  //         JSON.stringify(remarksDetails),
  //         formData.featureCode
  //       )
  //       .subscribe(
  //         (response) => {
  //           this.handleResponse(response);
  //         },
  //         (error) => {
  //           this.handleError(error);
  //         }
  //       );
  //   }
  // }

  onSubmit() {
    this.featureConfigCreationForm.markAllAsTouched();

    if (this.featureConfigCreationForm.invalid) {
      this.alertService.showCommonAlertMessage(
        'Please fill all required fields',
        'E100000'
      );
      return;
    }

    const formData = this.featureConfigCreationForm.value;

    const data: any = {
      featureCode: formData.featureCode,
      featureName: formData.featureName,
      walletId: formData.walletId,
      walletName: formData.walletName,
      isActive: formData.isActive,
      createdBy: formData.createdBy,
    };

    if (this.isEditMode && this.featureConfigId) {
      data.id = this.featureConfigId;
    }

    const displayData = JSON.stringify(data);

    const remarksDetails = {
      action: this.isEditMode
        ? 'Update Feature Config'
        : 'Create Feature Config',
      performedBy: formData.createdBy,
      timestamp: new Date().toISOString(),
    };

    const remarksJson = JSON.stringify(remarksDetails);

    if (this.isEditMode && this.featureConfigId) {
      this.multiWalletService
        .updateFeatureConfig(
          data,
          displayData,
          remarksJson,
          formData.featureCode
        )
        .subscribe(
          (response) => this.handleResponse(response),
          (error) => this.handleError(error)
        );
    } else {
      this.multiWalletService
        .createFeatureConfig(
          data,
          displayData,
          remarksJson,
          formData.featureCode
        )
        .subscribe(
          (response) => this.handleResponse(response),
          (error) => this.handleError(error)
        );
    }
  }

  private handleResponse(response: any) {
    if (response.body?.responseCode === 'S100000') {
      this.alertService.showCommonAlertMessage(
        response.body.responseMessage,
        response.body.responseCode
      );
      this.router.navigate(['/admin/multi-wallet/feature-config']);
    } else {
      this.alertService.showCommonAlertMessage(
        response.body?.responseMessage || 'Unknown error occurred',
        response.body?.responseCode || 'E000000'
      );
    }
  }

  private handleError(error: any) {
    this.alertService.showCommonAlertMessage(
      error.error?.responseMessage || 'An error occurred',
      error.error?.responseCode || 'E000000'
    );
  }

  onCancel() {
    this.featureConfigCreationForm.reset({
      isActive: true,
      createdBy: this.createBy || 'defaultUser',
    });
    this.selectedWallet = null;
    this.selectedTransactionFeature = null;
  }
}
