import { Component } from '@angular/core';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { Validators } from 'ngx-editor';
import { catchError, forkJoin, of } from 'rxjs';
import { AccountService } from 'src/app/auth/account.service';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MultiWalletService } from '../../multi-wallet.service';

@Component({
  selector: 'app-multi-wallet-charge-config-create',
  templateUrl: './multi-wallet-charge-config-create.component.html',
  styleUrls: ['./multi-wallet-charge-config-create.component.scss'],
})
export class MultiWalletChargeConfigCreateComponent {
  multiWalletChargeConfigCreationForm: FormGroup | any;
  displayData: any;
  remarksDetails: any;
  transactionFeatureCodeList: any;
  walletIdList: any;
  selectedTransactionFeature: any;
  priorityRangeList: any;

  constructor(
    private route: Router,
    private fb: FormBuilder,
    private alertService: AlertService,
    private accountService: AccountService,
    private multiWalletService: MultiWalletService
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
      console.log('res', res);
      this.walletIdList = [...res.walletInfoResponse?.data];
      this.transactionFeatureCodeList = [...res.featureCodeResponse?.data];
      console.log(
        'this.transactionFeatureCodeList',
        this.transactionFeatureCodeList
      );
      this.priorityRangeList = Array.from(
        {
          length: this.walletIdList?.length,
        },
        (_, i) => i + 1
      );

      this.initForm();
    });
  }

  initForm() {
    this.multiWalletChargeConfigCreationForm = this.fb.group({
      id: [],
      transactionFeatureCode: [null, Validators.required],
      multiWalletChargeDetailsInfoList: this.fb.array([]),
    });
  }

  get multiWalletChargeDetailsInfoList(): FormArray {
    return this.multiWalletChargeConfigCreationForm.get(
      'multiWalletChargeDetailsInfoList'
    ) as FormArray;
  }

  getWalletNameById(walletId: any) {
    const result = this.walletIdList.filter(
      (elem: any) => elem.key === walletId
    );
    return result.length > 0 ? result[0].value : null;
  }

  onFeatureCodeChange(): void {
    this.multiWalletChargeDetailsInfoList.clear();

    // Get the selected feature's userType
    const selectedFeature = this.transactionFeatureCodeList.find(
      (feature: any) =>
        feature.transactionFeatureCode === this.selectedTransactionFeature
    );
    const userType = selectedFeature?.userType;
    console.log('userType', userType);

    this.walletIdList.forEach((elem: any) => {
      const walletTitle = this.getWalletNameById(elem.key);

      this.multiWalletChargeDetailsInfoList.push(
        this.fb.group({
          walletId: [walletTitle, Validators.required],
          chargeValueInPercent: [
            null,
            [
              Validators.required,
              Validators.minLength(0),
              Validators.maxLength(100),
            ],
          ],
          priority: ['', Validators.required],
          userType: [userType], // Add userType to the form group
        })
      );
    });
  }

  updateChargeValue(event: any, index: any) {
    const newValue = event.target.value;
    this.multiWalletChargeConfigCreationForm
      .get('multiWalletChargeDetailsInfoList')
      .at(index)
      .get('chargeValueInPercent')
      .setValue(newValue);
  }

  checkValueAvailability(obj: any) {
    return (
      !!obj.walletId &&
      !!obj.chargeValueInPercent &&
      obj.chargeValueInPercent !== '' &&
      !!obj.priority &&
      obj.priority !== ''
    );
  }

  checkSubmissionValidity() {
    let isDisable = true;
    const transactionFeatureCode =
      this.multiWalletChargeConfigCreationForm?.value?.transactionFeatureCode;
    const walletCharges =
      this.multiWalletChargeConfigCreationForm?.value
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
    delete this.multiWalletChargeConfigCreationForm?.value.id;

    this.displayData = JSON.stringify(
      this.multiWalletChargeConfigCreationForm?.value
    );
    this.remarksDetails = 'Multi wallet charge configuration has been created';

    const isValidPriority = this.checkWalletPriorityValidity();
    if (isValidPriority) {
      this.multiWalletService
        .createMultiWalletChargeConfigMaker(
          this.updateFormData(),
          this.displayData,
          this.remarksDetails,
          FeatureCodeEnum.ADD_MULTI_WALLET_CONFIGURATION
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.multiWalletChargeConfigCreationForm.reset();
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

  getWalletValueByName(walletName: any) {
    const result = this.walletIdList.filter(
      (elem: any) => elem.value == walletName
    );
    return result.length > 0 ? result[0].key : null;
  }

  updateFormData() {
    const formData = this.multiWalletChargeConfigCreationForm?.value;
    formData.multiWalletChargeDetailsInfoList =
      formData.multiWalletChargeDetailsInfoList.map((elem: any) => {
        console.log('Element Id', elem.walletId);
        elem.walletId = this.getWalletValueByName(elem.walletId);
        return elem;
      });
    return formData;
  }

  checkWalletPriorityValidity() {
    const chargeConfigList =
      this.multiWalletChargeConfigCreationForm?.value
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
}
