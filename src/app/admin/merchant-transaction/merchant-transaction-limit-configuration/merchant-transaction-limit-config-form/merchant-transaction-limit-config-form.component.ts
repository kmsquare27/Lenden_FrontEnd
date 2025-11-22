import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantTransactionFeatureService } from '../../merchant-transaction-feature/merchant-transaction-feature.service';
import { MerchantTransactionLimitConfigModel } from '../merchant-transaction-limit-config.model';
import { MerchantTransactionLimitConfigService } from '../merchant-transaction-limit-config.service';
import { MerchantGroupService } from 'src/app/admin/merchant-group/merchant-group.service';

@Component({
    selector: 'app-limit-config-form',
    templateUrl: './merchant-transaction-limit-config-form.component.html',
    styleUrls: ['./merchant-transaction-limit-config-form.component.scss'],
    standalone: false
})
export class MerchantTransactionLimitConfigFormComponent implements OnInit {

  limitConfigDetails: MerchantTransactionLimitConfigModel | null = null;
  limitConfigForm: FormGroup | null = null;

  transactionCategoryCodeList: any[] = [];
  transactionFeatureCodeList: any[] = [];
  userTypeDropDown: any[] = [];
  groupDropDown:any[] = [];
  chargeDeductionList: any[] = [];
  isEditMode: any = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private limitService: MerchantTransactionLimitConfigService,
    private transactionFeatureService: MerchantTransactionFeatureService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService,
    private merchantGroupService: MerchantGroupService
  ) { }

  async ngOnInit() {
    await this.getDropDowns();

    const id = this.activatedRoute?.snapshot?.params['id']
    if (id) {
      this.isEditMode = true;
      this.getMerchantTransactionLimitConfigDetails(id);
    }
    else {
      // this.getRoles();
      this.initiateForm();
    }
  }

  private getMerchantTransactionLimitConfigDetails(id: any) {
    this.limitService.getLimintconfigDetails(id).subscribe({
      next: (res: any) => {
        this.limitConfigDetails = { ...res.data };
        this.initiateForm();
      },
      error: (err: any) => {

      }
    })
  }

  private getDropDowns(): Promise<any> {
    
    return new Promise((resolve, reject) => {
      forkJoin({
        categoryCode: this.limitService.getCategoryCodeDropDown().pipe(catchError(error => of(error))),
        featureCode: this.limitService.getFeatureCodeDropDown().pipe(catchError(error => of(error))),
        chargeDeduction: this.limitService.chargeDeductionList().pipe(catchError(error => of(error))),
        groups: this.merchantGroupService.query('').pipe(catchError(error => of(error))),
        // userType: this.chargeService.getUserTypeDropDown().pipe(catchError(error => of(error)))
      }).subscribe({
        next: (res: any) => {
          this.transactionCategoryCodeList = [...res.categoryCode.data]
          this.transactionFeatureCodeList = [...res.featureCode.data]
          this.chargeDeductionList = [...res.chargeDeduction.data]
          this.groupDropDown = [...res.groups.body.data.data];
          // this.userTypeDropDown = [...res?.userType.data];
          resolve(true);
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
        }
      })
    });
  }

  getMerchantTransactionFeaturesByCategory(categoryCode: any) {    
    this.transactionFeatureService.queryByCategory(categoryCode).subscribe({
      next: (res: any) => {           
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.transactionFeatureCodeList = [...res?.body?.data];
        } else {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }


  initiateForm() {
    this.limitConfigForm = new FormGroup({
      id: new FormControl(this.limitConfigDetails?.id??null),
      transactionCategoryCode: new FormControl(this.limitConfigDetails?.transactionCategoryCode ?? null, Validators.required),
      transactionCategoryName: new FormControl(this.getCategoryLabel(this.limitConfigDetails?.transactionCategoryCode)),
      transactionConfigCode: new FormControl(this.limitConfigDetails?.transactionConfigCode ?? null, Validators.required),
      transactionTitle: new FormControl(this.limitConfigDetails?.transactionTitle ?? null, Validators.required),
      coolDownPeriodInMinute: new FormControl(this.limitConfigDetails?.coolDownPeriodInMinute ?? 0, Validators.required),
      perTransactionMinimumLimit: new FormControl(this.limitConfigDetails?.perTransactionMinimumLimit ?? 0, Validators.required),
      perTransactionMaximumLimit: new FormControl(this.limitConfigDetails?.perTransactionMaximumLimit ?? 0, Validators.required),
      dailyTransactionAmountLimit: new FormControl(this.limitConfigDetails?.dailyTransactionAmountLimit ?? 0, Validators.required),
      dailyTransactionCountLimit: new FormControl(this.limitConfigDetails?.dailyTransactionCountLimit ?? 0, Validators.required),
      monthlyTransactionAmountLimit: new FormControl(this.limitConfigDetails?.monthlyTransactionAmountLimit ?? 0, Validators.required),
      monthlyTransactionCountLimit: new FormControl(this.limitConfigDetails?.monthlyTransactionCountLimit ?? 0, Validators.required),
      transactionFeatureCode: new FormControl(this.limitConfigDetails?.transactionFeatureCode ?? null, Validators.required),
      transactionFeatureName: new FormControl(this.getFeatureLabel(this.limitConfigDetails?.transactionFeatureCode)),
      chargeDeductionFlag: new FormControl(this.limitConfigDetails?.chargeDeductionFlag ?? null, Validators.required),
      // userType: new FormControl(this.limitConfigDetails?.userType ?? 0, [Validators.required]),
      groupCode: new FormControl(this.limitConfigDetails?.groupCode ?? 0, [Validators.required])
    });
  }

  getCategoryLabel(categoryCode: any) {
    const transactionCategoryName =  this.transactionCategoryCodeList.filter(el => el.transactionCategoryCode === categoryCode)[0]?.transactionCategoryName;
    return transactionCategoryName;
  }

  getFeatureLabel(featureCode: any) {
    const transactionFeatureName =  this.transactionFeatureCodeList.filter(el => el.transactionFeatureCode === featureCode)[0]?.transactionFeatureName;
    return transactionFeatureName;
  }

  get limitFormControls() {
    return this.limitConfigForm?.controls;
  }

  getTransactionCategoryName(transactionCategoryCode: any) {
    return this.transactionCategoryCodeList.find((el: any) => el.transactionCategoryCode === transactionCategoryCode)?.transactionCategoryName;
  }

  getTransactionFeatureName(transactionFeatureCode: any) {
    return this.transactionFeatureCodeList.find((el: any) => el.transactionFeatureCode === transactionFeatureCode)?.transactionFeatureName;
  }

  getChargeDeductionName(code: any) {
    return this.chargeDeductionList.find((el: any) => el.code === code)?.name;
  }

  loadData() {
    this.previousData = {
      transactionCategoryName: this.getTransactionCategoryName(this.limitConfigDetails?.transactionCategoryCode),
      transactionTitle: this.limitConfigDetails?.transactionTitle,
      coolDownPeriodInMinute: this.limitConfigDetails?.coolDownPeriodInMinute,
      perTransactionMinimumLimit: this.limitConfigDetails?.perTransactionMinimumLimit, 
      perTransactionMaximumLimit: this.limitConfigDetails?.perTransactionMaximumLimit, 
      dailyTransactionAmountLimit: this.limitConfigDetails?.dailyTransactionAmountLimit, 
      dailyTransactionCountLimit: this.limitConfigDetails?.dailyTransactionCountLimit, 
      monthlyTransactionAmountLimit: this.limitConfigDetails?.monthlyTransactionAmountLimit, 
      monthlyTransactionCountLimit: this.limitConfigDetails?.monthlyTransactionCountLimit, 
      transactionFeatureName: this.getTransactionFeatureName(this.limitConfigDetails?.transactionFeatureCode),
      chargeDeductionFlag: this.getChargeDeductionName(this.limitConfigDetails?.chargeDeductionFlag),
      userGroupName: this.getUserGroupName(this.limitConfigDetails?.groupCode),
    };

    this.updatedData = {
      transactionCategoryName: this.getTransactionCategoryName(this.limitConfigForm?.value.transactionCategoryCode),
      transactionTitle: this.limitConfigForm?.value.transactionTitle,
      coolDownPeriodInMinute: this.limitConfigForm?.value.coolDownPeriodInMinute,
      perTransactionMinimumLimit: this.limitConfigForm?.value.perTransactionMinimumLimit, 
      perTransactionMaximumLimit: this.limitConfigForm?.value.perTransactionMaximumLimit, 
      dailyTransactionAmountLimit: this.limitConfigForm?.value.dailyTransactionAmountLimit, 
      dailyTransactionCountLimit: this.limitConfigForm?.value.dailyTransactionCountLimit, 
      monthlyTransactionAmountLimit: this.limitConfigForm?.value.monthlyTransactionAmountLimit, 
      monthlyTransactionCountLimit: this.limitConfigForm?.value.monthlyTransactionCountLimit, 
      transactionFeatureName: this.getTransactionFeatureName(this.limitConfigForm?.value.transactionFeatureCode),
      chargeDeductionFlag: this.getChargeDeductionName(this.limitConfigForm?.value.chargeDeductionFlag),
      userGroupName: this.getUserGroupName(this.limitConfigForm?.value.groupCode),
    };
  }


  addNewItem() {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    this.remarksDetails = "New data has been created";

    this.limitService.create(this.limitConfigForm?.value, this.displayData, this.remarksDetails).subscribe({
      next: (res: any) => {        
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        this.router.navigate(['/admin/merchant-transaction-limit']);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  editTransactionLimitConfig() {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);

    if(this.remarksDetails.startsWith('F')) {
      this.limitService.edit(this.limitConfigForm?.value, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {        
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin/merchant-transaction-limit']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }

  getUserGroupName(code: any) {
    return this.groupDropDown.find((el: any) => el.groupCode === code)?.groupName;
  }
}
