import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { LimitConfigModel } from '../limit-config.model';
import { LimitConfigService } from '../limit-config.service';

@Component({
  selector: 'app-limit-config-form',
  templateUrl: './limit-config-form.component.html',
  styleUrls: ['./limit-config-form.component.scss'],
})
export class LimitConfigFormComponent implements OnInit {
  limitConfigDetails: LimitConfigModel | null = null;
  limitConfigForm: FormGroup | null = null;

  transactionCategoryCodeList: any[] = [];
  transactionFeatureCodeList: any[] = [];
  userTypeDropDown: any[] = [];
  groupDropDown: any[] = [];
  chargeDeductionList: any[] = [];
  sampleJson: any =
    '[\n{\n"accountType": "GL",\n"account": "18",\n"transactionType": "C",\n"equation": "T*0+A*0+C*0+V*1"\n},\n{\n"accountType": "GL",\n"account": "17",\n"transactionType": "C",\n"equation": "T*0+A*0+C*1+V*0"\n},\n{\n"accountType": "GL",\n"account": "26",\n"transactionType": "C",\n"equation": "T*0+A*1+C*0+V*0"\n},\n{\n"accountType": "GL",\n"account": "15",\n"transactionType": "D",\n"equation": "T*1+A*0+C*0+V*0"\n}\n]';
  previousData: any;
  updatedData: any;
  remarksDetails: any;
  displayData: any;

  statusOptions = [
    { label: 'Active', value: true },
    { label: 'Inactive', value: false },
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private limitService: LimitConfigService,
    private transactionFeatureService: TransactionFeatureService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService,
    protected chargeService: ChargeService
  ) {}

  async ngOnInit() {
    await this.getDropDowns();

    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getLimitConfigDetails(id);
    } else {
      // this.getRoles();
      this.initiateForm();
    }
  }

  private getLimitConfigDetails(id: any) {
    this.limitService.getLimintconfigDetails(id).subscribe({
      next: (res: any) => {
        this.limitConfigDetails = { ...res.data };
        // First get the transaction features for the category
        if (this.limitConfigDetails?.transactionCategoryCode) {
          this.getTransactionFeaturesByCategory(
            this.limitConfigDetails?.transactionCategoryCode
          );
        }

        // Then initialize the form after features are loaded
        this.initiateForm();
      },
      error: (err: any) => {},
    });
  }

  private getDropDowns(): Promise<any> {
    return new Promise((resolve, reject) => {
      forkJoin({
        categoryCode: this.limitService
          .getCategoryCodeDropDown()
          .pipe(catchError((error) => of(error))),
        featureCode: this.limitService
          .getFeatureCodeDropDown()
          .pipe(catchError((error) => of(error))),
        chargeDeduction: this.limitService
          .chargeDeductionList()
          .pipe(catchError((error) => of(error))),
        groups: this.chargeService
          .getGroupListDrowpDown()
          .pipe(catchError((error) => of(error))),
        // userType: this.chargeService.getUserTypeDropDown().pipe(catchError(error => of(error)))
      }).subscribe({
        next: (res: any) => {
          // Check and assign categoryCode
          if (res.categoryCode?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.transactionCategoryCodeList = [...res.categoryCode.data];
          } else {
            this.transactionCategoryCodeList = [];
          }

          // Check and assign featureCode
          if (res.featureCode?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.transactionFeatureCodeList = [...res.featureCode.data];
          } else {
            this.transactionFeatureCodeList = [];
          }

          // Check and assign chargeDeduction
          if (res.chargeDeduction?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.chargeDeductionList = [...res.chargeDeduction.data];
          } else {
            this.chargeDeductionList = [];
          }

          // Check and assign groups
          if (res.groups?.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.groupDropDown = [...res?.groups.data];
          } else {
            this.groupDropDown = [];
          }

          resolve(true);
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(
            err.error.responseCode,
            err.error.responseMessage
          );
        },
      });
    });
  }

  getTransactionFeaturesByCategory(categoryCode: any) {
    this.transactionFeatureService.queryByCategory(categoryCode).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.transactionFeatureCodeList = [...res?.body?.data];
        } else {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  onFeatureCodeChange(featureCode: any) {
    if (featureCode) {
      this.getGroupsByFeatureCode(featureCode);
    } else {
      this.groupDropDown = [];
      this.limitConfigForm?.get('groupCode')?.disable();
    }
  }

  getGroupsByFeatureCode(featureCode: any) {
    this.chargeService.getGroupByFeatureCode(featureCode).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.groupDropDown = [...res?.data];
          this.limitConfigForm?.get('groupCode')?.enable();
          this.limitConfigForm?.get('groupCode')?.reset();
        } else {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          this.groupDropDown = [];
          this.limitConfigForm?.get('groupCode')?.disable();
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
        this.groupDropDown = [];
        this.limitConfigForm?.get('groupCode')?.disable();
      },
    });
  }

  initiateForm() {
    this.limitConfigForm = new FormGroup({
      id: new FormControl(this.limitConfigDetails?.id ?? null),
      transactionCategoryCode: new FormControl(
        this.limitConfigDetails?.transactionCategoryCode ?? null,
        Validators.required
      ),
      transactionConfigCode: new FormControl(
        this.limitConfigDetails?.transactionConfigCode ?? null,
        Validators.required
      ),
      transactionTitle: new FormControl(
        this.limitConfigDetails?.transactionTitle ?? null,
        Validators.required
      ),
      coolDownPeriodInMinute: new FormControl(
        this.limitConfigDetails?.coolDownPeriodInMinute ?? 0,
        Validators.required
      ),
      perTransactionMinimumLimit: new FormControl(
        this.limitConfigDetails?.perTransactionMinimumLimit ?? 0,
        Validators.required
      ),
      perTransactionMaximumLimit: new FormControl(
        this.limitConfigDetails?.perTransactionMaximumLimit ?? 0,
        Validators.required
      ),
      dailyTransactionAmountLimit: new FormControl(
        this.limitConfigDetails?.dailyTransactionAmountLimit ?? 0,
        Validators.required
      ),
      dailyTransactionCountLimit: new FormControl(
        this.limitConfigDetails?.dailyTransactionCountLimit ?? 0,
        Validators.required
      ),
      monthlyTransactionAmountLimit: new FormControl(
        this.limitConfigDetails?.monthlyTransactionAmountLimit ?? 0,
        Validators.required
      ),
      monthlyTransactionCountLimit: new FormControl(
        this.limitConfigDetails?.monthlyTransactionCountLimit ?? 0,
        Validators.required
      ),
      transactionFeatureCode: new FormControl(
        this.limitConfigDetails?.transactionFeatureCode ?? null,
        Validators.required
      ),
      chargeDeductionFlag: new FormControl(
        this.limitConfigDetails?.chargeDeductionFlag ?? null,
        Validators.required
      ),
      status: new FormControl(
        this.limitConfigDetails?.isActive ?? true,
        Validators.required
      ),
      // rateValueSystem: new FormControl(this.limitConfigDetails?.rateValueSystem ?? null, Validators.required),
      // userType: new FormControl(this.limitConfigDetails?.userType ?? 0, [Validators.required]),
      groupCode: new FormControl(
        {
          value: this.limitConfigDetails?.groupCode ?? 0,
          disabled: !this.limitConfigDetails?.transactionFeatureCode,
        },
        [Validators.required]
      ),
    });
  }

  get limitFormControls() {
    return this.limitConfigForm?.controls;
  }

  copyJson() {
    this.alertService.showSuccessMessage(
      'Successfully Copied JSON Data',
      'Success'
    );
  }

  loadData() {
    this.previousData = {
      transactionCategoryName: this.getTransactionCategoryName(
        this.limitConfigDetails?.transactionCategoryCode
      ),
      transactionTitle: this.limitConfigDetails?.transactionTitle,
      coolDownPeriodInMinute: this.limitConfigDetails?.coolDownPeriodInMinute,
      perTransactionMinimumLimit:
        this.limitConfigDetails?.perTransactionMinimumLimit,
      perTransactionMaximumLimit:
        this.limitConfigDetails?.perTransactionMaximumLimit,
      dailyTransactionAmountLimit:
        this.limitConfigDetails?.dailyTransactionAmountLimit,
      dailyTransactionCountLimit:
        this.limitConfigDetails?.dailyTransactionCountLimit,
      monthlyTransactionAmountLimit:
        this.limitConfigDetails?.monthlyTransactionAmountLimit,
      monthlyTransactionCountLimit:
        this.limitConfigDetails?.monthlyTransactionCountLimit,
      transactionFeatureName: this.getTransactionFeatureName(
        this.limitConfigDetails?.transactionFeatureCode
      ),
      chargeDeductionFlag: this.getChargeDeductionName(
        this.limitConfigDetails?.chargeDeductionFlag
      ),
      userGroupName: this.getUserGroupName(this.limitConfigDetails?.groupCode),
      isActive: this.limitConfigDetails?.isActive,
    };

    this.updatedData = {
      transactionCategoryName: this.getTransactionCategoryName(
        this.limitConfigForm?.value.transactionCategoryCode
      ),
      transactionTitle: this.limitConfigForm?.value.transactionTitle,
      coolDownPeriodInMinute:
        this.limitConfigForm?.value.coolDownPeriodInMinute,
      perTransactionMinimumLimit:
        this.limitConfigForm?.value.perTransactionMinimumLimit,
      perTransactionMaximumLimit:
        this.limitConfigForm?.value.perTransactionMaximumLimit,
      dailyTransactionAmountLimit:
        this.limitConfigForm?.value.dailyTransactionAmountLimit,
      dailyTransactionCountLimit:
        this.limitConfigForm?.value.dailyTransactionCountLimit,
      monthlyTransactionAmountLimit:
        this.limitConfigForm?.value.monthlyTransactionAmountLimit,
      monthlyTransactionCountLimit:
        this.limitConfigForm?.value.monthlyTransactionCountLimit,
      transactionFeatureName: this.getTransactionFeatureName(
        this.limitConfigForm?.value.transactionFeatureCode
      ),
      chargeDeductionFlag: this.getChargeDeductionName(
        this.limitConfigForm?.value.chargeDeductionFlag
      ),
      userGroupName: this.getUserGroupName(
        this.limitConfigForm?.value.groupCode
      ),
      isActive: this.limitConfigForm?.value.status,
      // rateValueSystem: this.limitConfigForm?.value.rateValueSystem,
    };
  }

  addNewItem() {
    this.loadData();
    this.remarksDetails = 'New data has been created';
    this.displayData = JSON.stringify(this.updatedData);

    this.limitService
      .create(
        this.limitConfigForm?.value,
        this.displayData,
        this.remarksDetails
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate(['/admin/limit']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  editLimitConfig() {
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );
    this.displayData = JSON.stringify(this.updatedData);
    if (this.remarksDetails.startsWith('F')) {
      this.limitService
        .edit(
          this.limitConfigForm?.value,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin/limit']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }

  getTransactionCategoryName(transactionCategoryCode: any) {
    return this.transactionCategoryCodeList.find(
      (el: any) => el.transactionCategoryCode === transactionCategoryCode
    )?.transactionCategoryName;
  }

  getTransactionFeatureName(transactionFeatureCode: any) {
    return this.transactionFeatureCodeList.find(
      (el: any) => el.transactionFeatureCode === transactionFeatureCode
    )?.transactionFeatureName;
  }

  getChargeDeductionName(code: any) {
    return this.chargeDeductionList.find((el: any) => el.code === code)?.name;
  }

  getUserGroupName(code: any) {
    return this.groupDropDown.find((el: any) => el.groupCode === code)
      ?.groupName;
  }
}
