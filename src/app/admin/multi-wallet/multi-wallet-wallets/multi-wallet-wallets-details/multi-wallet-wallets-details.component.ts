import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

@Component({
  selector: 'app-multi-wallet-wallets-details',
  templateUrl: './multi-wallet-wallets-details.component.html',
  styleUrls: ['./multi-wallet-wallets-details.component.scss']
})
export class MultiWalletWalletsDetailsComponent implements OnInit {
  walletForm: FormGroup | any;
  walletDetails: any;

  // Dropdown with number values
  userTypeList = [1, 2, 3, 4, 5];

  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ]

  constructor(
    private route: Router,
    private fb: FormBuilder,
    private alertService: AlertService,
    private multiWalletService: MultiWalletService,
    private activatedRoute: ActivatedRoute
  ) { }

  ngOnInit() {
    this.getDetailedMultiWalletInfo();
  }

  getDetailedMultiWalletInfo() {
    const id = this.activatedRoute.snapshot.params['id'];

    this.multiWalletService.getWalletInfo(id).subscribe({
      next: (res: any) => {
        if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          return;
        }
        this.walletDetails = res?.data;
        this.initForm();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  initForm() {
    this.walletForm = this.fb.group({
      walletTitle: [
        this.walletDetails?.walletTitle || '',
        Validators.required,
      ],
      walletCode: [
        this.walletDetails?.walletCode || '',
        Validators.required,
      ],
      priority: [
        this.walletDetails?.priority || '',
        [Validators.required, Validators.min(1)],
      ],
      userType: [
        this.walletDetails?.userType || null,
        Validators.required,
      ],
      isActive: [
        this.walletDetails?.active || '',
        Validators.required,
      ],
    });
  }

  submit() {
    if (this.walletForm.invalid) {
      this.walletForm.markAllAsTouched(); // Mark fields as touched to display validation errors
      return;
    }

    const id = this.activatedRoute.snapshot.params['id'];
    this.multiWalletService
      .updateMultiWalletMaker(
        id,
        this.walletForm.value,
        JSON.stringify(this.walletForm.value),
        'New data has been updated',
        FeatureCodeEnum.UPDATE_MULTI_WALLET_CONFIGURATION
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