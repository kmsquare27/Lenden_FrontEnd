import { Component, OnInit } from '@angular/core';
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
})
export class MultiWalletWalletsCreateComponent implements OnInit {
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
    this.initForm();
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

  initForm() {
    this.walletForm = this.fb.group({
      walletTitle: [this.walletDetails?.walletTitle || '', Validators.required],
      walletCode: [this.walletDetails?.walletCode || '', Validators.required],
      walletDescription: [this.walletDetails?.walletDescription || ''],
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
      this.walletForm.markAllAsTouched(); 
      return;
    }

    const payload = {
      ...this.walletForm.value,
      createdBy: this.createdBy,
      userType: Number(this.walletForm.value.userType),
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