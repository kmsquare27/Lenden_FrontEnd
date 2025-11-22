import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { jwtDecode } from 'jwt-decode';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-multi-wallet-wallets-create',
    templateUrl: './multi-wallet-wallets-create.component.html',
    styleUrls: ['./multi-wallet-wallets-create.component.scss'],
    standalone: false
})
export class MultiWalletWalletsCreateComponent implements OnInit {
  walletForm: FormGroup | any;
  walletDetails: any;
  createdBy?: string;

  // Dropdown with number values
  userTypeList = USER_TYPE_LIST;

  constructor(
    private route: Router,
    private fb: FormBuilder,
    private alertService: AlertService,
    private multiWalletService: MultiWalletService,
    private activatedRoute: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.initForm();
    const token = sessionStorage.getItem('authtoken');
    if (token) {
      try {
        const decodedData = jwtDecode<any>(token);
        this.createdBy = decodedData.userIdentity;
      } catch (err: any) {
        this.alertService.showErrorMessage(err);
      }
    }
  }

  initForm() {
    this.walletForm = this.fb.group({
      walletTitle: [this.walletDetails?.walletTitle || '', Validators.required],
      walletCode: [this.walletDetails?.walletCode || '', Validators.required],
      walletDescription: [this.walletDetails?.walletDescription || ''],
      userType: [this.walletDetails?.userType || null, Validators.required],
      isActive: [this.walletDetails?.active || false, Validators.required],
      applyPrimaryWalletCharge: [
        this.walletDetails?.applyPrimaryWalletCharge || false,
      ],
    });

    // Subscribe to isActive value changes to control applyPrimaryWalletCharge
    this.walletForm
      .get('isActive')
      .valueChanges.subscribe((isActive: boolean) => {
        if (!isActive) {
          this.walletForm.get('applyPrimaryWalletCharge').setValue(false);
          this.walletForm.get('applyPrimaryWalletCharge').disable();
        } else {
          this.walletForm.get('applyPrimaryWalletCharge').enable();
        }
      });

    // Set initial state for applyPrimaryWalletCharge based on isActive
    if (!this.walletForm.get('isActive').value) {
      this.walletForm.get('applyPrimaryWalletCharge').disable();
    }

    // Force change detection to ensure UI reflects initial state
    this.cdr.detectChanges();
  }
  cancel() {
    // Reset the form to its initial state
    this.walletForm.reset({
      isActive: false,
      applyPrimaryWalletCharge: false,
    });

    if (!this.walletForm.get('isActive').value) {
      this.walletForm.get('applyPrimaryWalletCharge').disable();
    }
  }

  submit() {
    if (this.walletForm.invalid) {
      this.walletForm.markAllAsTouched();
      return;
    }

    const payload = {
      ...this.walletForm.value,
      createdBy: this.createdBy,
      userType: Number(this.walletForm.value.userType),
      applyPrimaryWalletCharge: this.walletForm.value.applyPrimaryWalletCharge,
    };

    this.multiWalletService
      .createMultiWalletMaker(
        payload,
        JSON.stringify(payload),
        'New data has been updated',
        FeatureCodeEnum.ADD_MULTI_WALLET
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.walletForm.reset();
          this.route.navigate(['/admin/multi-wallet/wallets']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }
}
