import { ChangeDetectorRef, Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

@Component({
    selector: 'app-multi-wallet-charge-config-details',
    templateUrl: './multi-wallet-charge-config-details.component.html',
    styleUrls: ['./multi-wallet-charge-config-details.component.scss'],
    standalone: false
})
export class MultiWalletChargeConfigDetailsComponent {
  multiWalletChargeConfigUpdateForm: FormGroup | any;
  displayData: any;
  remarksDetails: any;
  transactionFeatureCodeList: any;
  walletIdList: any;
  multiWalletChargeConfigDetails: any;
  featureCode: string = '';
  priorityRangeList: any;
  featureName: any;

  constructor(
    private route: Router,
    private fb: FormBuilder,
    private alertService: AlertService,
    private multiWalletService: MultiWalletService,
    protected activatedRoute: ActivatedRoute,
    private cd: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.getDropDowns();
  }

  private getDropDowns() {
    forkJoin({
      walletInfoResponse: this.multiWalletService
        .getWalletListInfo()
        .pipe(catchError((error) => of(error))),
      featureCodeResponse: this.multiWalletService
        .getMultiWalletMappedFeatureList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.walletIdList = [...res.walletInfoResponse?.data];
      this.getDetailedMultiWalletChargeConfigInfo();
      this.transactionFeatureCodeList = [...res.featureCodeResponse?.data];
    });
  }

  getDetailedMultiWalletChargeConfigInfo() {
    const featureCode = this.activatedRoute.snapshot.params['featureCode'];

    this.multiWalletService
      .getMultiWalletChargeConfigDetails(featureCode)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
            );
          }
          this.featureName = this.transactionFeatureCodeList.find(
            (elem: any) => elem.transactionFeatureCode === featureCode
          )?.transactionFeatureName;

          this.multiWalletChargeConfigDetails = res?.data;
          this.featureCode = this.multiWalletChargeConfigDetails?.featureCode;
          this.priorityRangeList = Array.from(
            {
              length:
                this.multiWalletChargeConfigDetails
                  ?.multiWalletChargeResponseList?.length,
            },
            (_, i) => i + 1
          );

          if (this.walletIdList) {
            this.initForm();
          }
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
    if (this.multiWalletChargeConfigDetails) {
      this.multiWalletChargeConfigUpdateForm = this.fb.group({
        id: [this.multiWalletChargeConfigDetails.id],
        transactionFeatureCode: [
          this.activatedRoute.snapshot.params['featureCode'],
          Validators.required,
        ],
        multiWalletChargeDetailsInfoList: this.fb.array([]),
      });

      this.initializeMultiWalletChargeDetailsInfoList();
    }
  }

  get multiWalletChargeDetailsInfoList(): FormArray {
    return this.multiWalletChargeConfigUpdateForm.get(
      'multiWalletChargeDetailsInfoList'
    ) as FormArray;
  }

  initializeMultiWalletChargeDetailsInfoList() {
    const detailsList =
      this.multiWalletChargeConfigDetails.multiWalletChargeResponseList;
    try {
      detailsList.forEach((detail: any) => {
        const walletTitle = this.getWalletNameById(detail.walletId);
        this.multiWalletChargeDetailsInfoList.push(
          this.fb.group({
            walletId: [walletTitle, Validators.required],
            chargeValueInPercent: [
              Number(detail.chargeValueInPercent),
              [Validators.required, Validators.min(0), Validators.max(100)],
            ],
            priority: [detail.priority, Validators.required],
          })
        );
      });
    } catch (e) {
      // Error handling can remain silent or you could add proper error handling here
    }
  }

  getWalletNameById(walletId: any) {
    const result = this.walletIdList.filter(
      (elem: any) => elem.key === walletId
    );
    return result.length > 0 ? result[0].value : null;
  }

  getWalletValueByName(walletName: any) {
    const result = this.walletIdList.filter(
      (elem: any) => elem.value == walletName
    );
    return result.length > 0 ? result[0].key : null;
  }

  updateChargeValue(event: any, index: any) {
    const newValue = Number(event.target.value);
    const control =this.multiWalletChargeConfigUpdateForm
      .get('multiWalletChargeDetailsInfoList')
      .at(index)
      .get('chargeValueInPercent')
    
     control.setValue(newValue);
     control.markAsDirty();
     control.markAsTouched();
     control.updateValueAndValidity();

     // Force recheck of submission validity
     this.checkSubmissionValidity();
  }

  checkValueAvailability(obj: any) {
    const chargeValue = Number(obj.chargeValueInPercent);
    return (
      !!obj.walletId &&
      (chargeValue === 0 || !!chargeValue) &&
      chargeValue >= 0 &&
      chargeValue <= 100 && // Add check for max value
      !!obj.priority &&
      obj.priority !== ''
    );
  }

  checkSubmissionValidity() {
    let isDisable = true;
    const transactionFeatureCode =
      this.activatedRoute.snapshot.params['featureCode'];
    const walletCharges =
      this.multiWalletChargeConfigUpdateForm?.value
        ?.multiWalletChargeDetailsInfoList;

    if (!transactionFeatureCode) {
      return isDisable;
    }

    isDisable = !walletCharges.every((elem: any) =>
      this.checkValueAvailability(elem)
    );

    return isDisable;
  }

  submit() {
    delete this.multiWalletChargeConfigUpdateForm?.value.id;

    const formValue = {
      transactionFeatureCode:
        this.activatedRoute.snapshot.params['featureCode'],
    };

    this.displayData = JSON.stringify(formValue);
    this.remarksDetails = 'Multi wallet charge configuration has been updated';
    const isValidPriority = this.checkWalletPriorityValidity();

    if (isValidPriority) {
      const updatedFormData = this.updateFormData();
      updatedFormData.transactionFeatureCode =
        this.activatedRoute.snapshot.params['featureCode'];

      this.multiWalletService
        .updateMultiWalletChargeConfigMaker(
          updatedFormData,
          this.displayData,
          this.remarksDetails,
          this.featureCode,
          FeatureCodeEnum.UPDATE_MULTI_WALLET_CONFIGURATION
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.multiWalletChargeConfigUpdateForm.reset();
            this.route.navigate(['/admin/multi-wallet/charge-config']);
          },
        });
    }
  }

  checkWalletPriorityValidity() {
    const chargeConfigList =
      this.multiWalletChargeConfigUpdateForm?.value
        ?.multiWalletChargeDetailsInfoList;

    const priorityList = chargeConfigList.map((elem: any) => elem.priority);
    priorityList.sort();

    for (let i = 0; i < priorityList.length - 1; i++) {
      if (priorityList[i] == priorityList[i + 1]) {
        return false;
      }
    }
    return true;
  }

  updateFormData() {
    const formData = this.multiWalletChargeConfigUpdateForm?.value;
    formData.multiWalletChargeDetailsInfoList =
      formData.multiWalletChargeDetailsInfoList.map((elem: any) => {
        elem.walletId = this.getWalletValueByName(elem.walletId);
        return elem;
      });
    return formData;
  }
}
