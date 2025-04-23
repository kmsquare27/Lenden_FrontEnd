import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';

@Component({
  selector: 'app-multi-wallet-wallets-details',
  templateUrl: './multi-wallet-wallets-details.component.html',
  styleUrls: ['./multi-wallet-wallets-details.component.scss'],
})
export class MultiWalletWalletsDetailsComponent implements OnInit {
  walletForm: FormGroup | any;
  walletDetails: any;
  createdBy?: string;

  // Dropdown with number values
  userTypeList = USER_TYPE_LIST;

  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];

  constructor(
    private route: Router,
    private fb: FormBuilder,
    private alertService: AlertService,
    private multiWalletService: MultiWalletService,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit() {
    this.getDetailedMultiWalletInfo();
    const token = sessionStorage.getItem('authtoken');
    if (token) {
      try {
        const decodedData = jwtDecode<any>(token);
        this.createdBy = decodedData.userIdentity;
      } catch (err) {
        console.error('Invalid token', err);
      }
    }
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
      walletTitle: [this.walletDetails?.walletTitle || '', Validators.required],
      walletCode: [this.walletDetails?.walletCode || '', Validators.required],
      priority: [
        this.walletDetails?.priority || '',
        [Validators.required, Validators.min(1)],
      ],
      userType: [this.walletDetails?.userType || null, Validators.required],
      isActive: [this.walletDetails?.active || '', Validators.required],
    });
  }

  submit() {
    if (this.walletForm.invalid) {
      this.walletForm.markAllAsTouched(); // Mark fields as touched to display validation errors
      return;
    }

    const id = this.activatedRoute.snapshot.params['id'];
    const payload = {
      ...this.walletForm.value,
      createdBy: this.createdBy,
      userType: Number(this.walletForm.value.userType),
    };
    this.multiWalletService
      .updateMultiWalletMaker(
        id,
        payload,
        JSON.stringify(payload),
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
