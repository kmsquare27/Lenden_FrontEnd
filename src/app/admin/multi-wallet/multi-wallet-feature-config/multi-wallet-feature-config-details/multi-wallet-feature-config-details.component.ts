import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';
import { Validators } from 'ngx-editor';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

@Component({
    selector: 'app-multi-wallet-feature-config-details',
    templateUrl: './multi-wallet-feature-config-details.component.html',
    styleUrls: ['./multi-wallet-feature-config-details.component.scss'],
    standalone: false
})
export class MultiWalletFeatureConfigDetailsComponent {
  featureConfigCreationForm: FormGroup | any;
  featureConfigDetails: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private route: Router,
    private fb: FormBuilder,
    private alertService: AlertService,
    private multiWalletService: MultiWalletService,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit() {
    this.getDetailedMultiWalletFeatureConfigInfo();
  }

  getDetailedMultiWalletFeatureConfigInfo() {
    const id = this.activatedRoute.snapshot.params['id'];

    this.multiWalletService.getMultiWalletFeatureConfigDetails(id).subscribe({
      next: (res: any) => {
        if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
        this.featureConfigDetails = res?.data;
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
    this.featureConfigCreationForm = this.fb.group({
      id: [],
      featureCode: [this.featureConfigDetails.featureCode, Validators.required],
      featureName: [this.featureConfigDetails.featureName, Validators.required],
    });
  }

  submit() {
    delete this.featureConfigCreationForm?.value.id;
    this.displayData = JSON.stringify(this.featureConfigCreationForm?.value);
    this.remarksDetails = 'New data has been updated';

    this.multiWalletService
      .updateMultiWalletFeatureConfigMaker(
        this.activatedRoute.snapshot.params['id'],
        this.featureConfigCreationForm?.value,
        this.displayData,
        this.remarksDetails,
        FeatureCodeEnum.UPDATE_MULTI_WALLET_FEATURE_CONFIGURATION
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.featureConfigCreationForm.reset();
          this.route.navigate(['/admin/multi-wallet/feature-config']);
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
