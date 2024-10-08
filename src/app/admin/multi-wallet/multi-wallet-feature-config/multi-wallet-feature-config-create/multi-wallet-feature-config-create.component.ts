import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';
import { Validators } from 'ngx-editor';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

@Component({
  selector: 'app-multi-wallet-feature-config-create',
  templateUrl: './multi-wallet-feature-config-create.component.html',
  styleUrls: ['./multi-wallet-feature-config-create.component.scss'],
})
export class MultiWalletFeatureConfigCreateComponent {
  featureConfigCreationForm: FormGroup | any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private route: Router,
    private fb: FormBuilder,
    private alertService: AlertService,
    private multiWalletService: MultiWalletService
  ) {}

  ngOnInit() {
    this.initForm();
  }

  modifyChargeDeductionList(data: any) {
    const result = Object.entries(data).map(([key, value]) => ({ key, value }));
  }

  initForm() {
    this.featureConfigCreationForm = this.fb.group({
      id: [],
      featureCode: [null, Validators.required],
      featureName: [null, Validators.required],
    });
  }

  submit() {
    delete this.featureConfigCreationForm?.value.id;
    this.displayData = JSON.stringify(this.featureConfigCreationForm?.value);
    this.remarksDetails = 'New data has been created';

    this.multiWalletService
      .createMultiWalletFeatureConfigMaker(
        this.featureConfigCreationForm?.value,
        this.displayData,
        this.remarksDetails,
        FeatureCodeEnum.ADD_MULTI_WALLET_FEATURE_CONFIGURATION
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.featureConfigCreationForm.reset();
          this.route.navigate([
            '/admin/multi-wallet/feature-config',
          ]);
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
