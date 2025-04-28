import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';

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

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private alertService: AlertService,
    private multiWalletService: MultiWalletService
  ) {
    this.initForm();
  }

  ngOnInit() {
    this.loadFeatureOptions();
    this.loadWalletOptions();
    this.fetchAccountAndSetRole();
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

  loadFeatureOptions() {
    this.loadingFeatures = true;
    this.multiWalletService.getFeatureList().subscribe(
      (response) => {
        if (response.responseCode === 'S100000') {
          this.featureOptions = response.data.map((item: any) => ({
            label: item.transactionFeatureName,
            value: item.transactionFeatureCode,
            name: item.transactionFeatureName,
            code: item.transactionFeatureCode,
          }));
        }
        this.loadingFeatures = false;
      },
      (error) => {
        this.alertService.showCommonAlertMessage(error.responseMessage, error.responseCode);
        this.loadingFeatures = false;
      }
    );
  }

  loadWalletOptions() {
    this.loadingWallets = true;
    this.multiWalletService.getWalletListInfo().subscribe(
      (response: any) => {
        if (response?.data && response.data.length > 0) {
          this.walletOptions = response.data.map((item: any) => ({
            label: item.value,
            value: item.key,
            name: item.value,
            id: item.key,
          }));
        }
        this.loadingWallets = false;
      },
      (error) => {
        this.alertService.showCommonAlertMessage(error.responseMessage, error.responseCode);
        this.loadingWallets = false;
      }
    );
  }

  onFeatureCodeChange(event: any) {
    const selectedValue = event.value;
    const selectedFeature = this.featureOptions.find(opt => opt.value === selectedValue);
    
    if (selectedFeature) {
      this.featureConfigCreationForm.patchValue({
        featureCode: selectedFeature.value,
        featureName: selectedFeature.label
      }, { emitEvent: false });

      this.selectedTransactionFeature = selectedFeature;
    }
  }

  onWalletSelect(event: any) {
    const selectedValue = event.value;
    const selectedWallet = this.walletOptions.find(opt => opt.value === selectedValue);

    if (selectedWallet) {
      this.featureConfigCreationForm.patchValue({
        walletId: selectedWallet.value,
        walletName: selectedWallet.label
      }, { emitEvent: false });

      this.selectedWallet = selectedWallet;
    }
  }

  private fetchAccountAndSetRole(): void {
    this.multiWalletService.fetchAccount().subscribe({
      next: (account) => {
        this.createBy = account.data?.username || 'defaultUser';
        this.featureConfigCreationForm.patchValue({
          createdBy: this.createBy
        }, { emitEvent: false });
      },
      error: (err) => {
        this.createBy = 'defaultUser';
        this.featureConfigCreationForm.patchValue({
          createdBy: this.createBy
        }, { emitEvent: false });
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }

  onSubmit() {
    this.featureConfigCreationForm.markAllAsTouched();

    if (this.featureConfigCreationForm.invalid) {
      this.alertService.showCommonAlertMessage('Please fill all required fields', 'E100000');
      return;
    }

    const formData = this.featureConfigCreationForm.value;
    const data = {
      featureCode: formData.featureCode,
      featureName: formData.featureName,
      walletId: formData.walletId.value,
      walletName: formData.walletName,
      isActive: formData.isActive,
      createdBy: formData.createdBy
    };

    const displayData = `Creating feature config: ${formData.featureName} for wallet ${formData.walletName}`;
    const remarksDetails = {
      action: 'Create Feature Config',
      performedBy: formData.createdBy,
      timestamp: new Date().toISOString()
    };

    this.multiWalletService.createFeatureConfig(
      data,
      displayData,
      remarksDetails,
      formData.featureCode
    ).subscribe(
      (response) => {
        if (response.responseCode === 'S100000') {
          this.alertService.showCommonAlertMessage('Feature configuration created successfully', 'S100000');
          this.router.navigate(['/multi-wallet/feature-config-list']);
        } else {
          this.alertService.showCommonAlertMessage(response.responseMessage, response.responseCode);
        }
      },
      (error) => {
        this.alertService.showCommonAlertMessage(error.responseMessage, error.responseCode);
      }
    );
  }

  onCancel() {
    this.featureConfigCreationForm.reset({
      isActive: true,
      createdBy: this.createBy || 'defaultUser'
    });
    this.selectedWallet = null;
    this.selectedTransactionFeature = null;
  }
}
