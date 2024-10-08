import { ChangeDetectorRef, Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';
import { catchError, forkJoin, of } from 'rxjs';
import { Validators } from 'ngx-editor';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-multi-wallet-charge-config-details',
  templateUrl: './multi-wallet-charge-config-details.component.html',
  styleUrls: ['./multi-wallet-charge-config-details.component.scss'],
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
  featureName:any;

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
          this.multiWalletChargeConfigDetails = res?.data;
          this.featureName = this.multiWalletChargeConfigDetails?.featureName;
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
          this.multiWalletChargeConfigDetails.featureCode,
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
              detail.chargeValueInPercent,
              [Validators.required],
            ],
            priority: [detail.priority, Validators.required],
          })
        );
      });
    } catch (e) {
      console.log('++++++++++ Error', e);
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
    const newValue = event.target.value;
    this.multiWalletChargeConfigUpdateForm
      .get('multiWalletChargeDetailsInfoList')
      .at(index)
      .get('chargeValueInPercent')
      .setValue(newValue);
  }

  checkValueAvailability(obj: any) {
    return (
      !!obj.walletId &&
      obj.chargeValueInPercent !== '' &&
      !!obj.priority &&
      obj.priority !== ''
    );
  }

  checkSubmissionValidity() {
    let isDisable = true;
    const transactionFeatureCode =
      this.multiWalletChargeConfigUpdateForm?.value?.transactionFeatureCode;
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
    this.displayData = JSON.stringify(
      this.multiWalletChargeConfigUpdateForm?.value
    );
    this.remarksDetails = 'Multi wallet charge configuration has been updated';
    const isValidPriority = this.checkWalletPriorityValidity();
    if (isValidPriority) {
      this.multiWalletService
        .updateMultiWalletChargeConfigMaker(
          this.updateFormData(),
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
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    } else {
      this.alertService.showCommonAlertMessage(
        'Priority can not be same',
        'E0000'
      );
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
