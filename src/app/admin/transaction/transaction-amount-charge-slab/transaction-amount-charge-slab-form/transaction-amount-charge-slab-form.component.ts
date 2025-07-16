import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TransactionAmountChargeSlabService } from '../transaction-amount-charge-slab.service';
import { catchError, forkJoin, of } from 'rxjs';
import { ChargeService } from 'src/app/admin/charges-fees/charge.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { MultiWalletService } from 'src/app/admin/multi-wallet/multi-wallet.service';
import { IMappedResponseList } from 'src/app/admin/multi-wallet/multi-wallet-charge-config/multi-wallet-charge-config.model';

@Component({
  selector: 'app-transaction-amount-charge-slab-form',
  templateUrl: './transaction-amount-charge-slab-form.component.html',
  styleUrls: ['./transaction-amount-charge-slab-form.component.scss'],
})
export class TransactionAmountChargeSlabFormComponent {
  featureCodeOptions: any[] = [];
  selectedFeatureCode: string | null = null;
  walletList: IMappedResponseList[] = [];

  get filteredFeatureCodeOptions(): any[] {
    return (this.featureCodeOptions || []).filter(
      (option) => option && option.hasSlabConfiguration === false
    );
  }

  get filteredWalletList(): IMappedResponseList[] {
    const selectedFeature = this.filteredFeatureCodeOptions.find(
      (f) => f.transactionFeatureCode === this.selectedFeatureCode
    );
    if (!selectedFeature || typeof selectedFeature.userType !== 'number')
      return [];
    return this.walletList.filter(
      (wallet) => wallet.userType === selectedFeature.userType
    );
  }

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private chargeService: ChargeService,
    private transactionAmountChargeSlabService: TransactionAmountChargeSlabService,
    private multiWalletService: MultiWalletService
  ) {
    this.loadFeatureCodeOptions();
    this.loadWalletList();
  }

  loadFeatureCodeOptions() {
    this.chargeService.getFeatureCodeDropDown().subscribe({
      next: (response: any) => {
        if (response && response.data) {
          this.featureCodeOptions = response.data;
        } else {
          this.featureCodeOptions = [];
        }
      },
      error: (error) => {
        this.featureCodeOptions = [];
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Error loading feature codes',
          'error'
        );
      },
    });
  }

  loadWalletList() {
    this.multiWalletService.getWalletListInfo().subscribe({
      next: (response: IMappedResponseList[]) => {
        if (response) {
          this.walletList = response;
        } else {
          this.walletList = [];
        }
        console.log('Wallet List:', this.walletList);
      },
      error: (error) => {
        this.walletList = [];
        this.alertService.showCommonAlertMessage(
          error.error?.responseMessage || 'Error loading wallet list',
          'error'
        );
      },
    });
  }

  onFeatureChange() {
    const selectedFeature = this.filteredFeatureCodeOptions.find(
      (f) => f.transactionFeatureCode === this.selectedFeatureCode
    );
    console.log('Selected Feature:', selectedFeature);
    console.log('Filtered Wallet List:', this.filteredWalletList);
  }
}
