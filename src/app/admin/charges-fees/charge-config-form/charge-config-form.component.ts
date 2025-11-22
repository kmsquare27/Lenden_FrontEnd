import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, min, of } from 'rxjs';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ICharge } from 'src/app/admin/charges-fees/charge.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LimitConfigService } from '../../limit-configuration/limit-config.service';
import { ChargeService } from '../charge.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';

@Component({
    selector: 'app-charge-config-form',
    templateUrl: './charge-config-form.component.html',
    styleUrls: ['./charge-config-form.component.scss'],
    standalone: false
})
export class ChargeConfigFormComponent implements OnInit {

  chargeDetails: ICharge | null = null;
  chargeForm: FormGroup | null = null

  selectorCodes: any[] = [];
  transactionCategoryCodes: any[] = [];
  transactionFeatureCode: any[] = [];
  userTypeDropDown: any[] = [];
  groupDropDown:any[] = [];


  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private chargeService: ChargeService,
    private limitService: LimitConfigService,
    private transactionFeatureService: TransactionFeatureService,
    private alertService: AlertService
    ) { }

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id']
    if (id) {
      this.getChargeDetails(id);
    }
    else {
      this.getRequiredDropDowns();
    }
  }

  getChargeDetails(id: any) {
    this.chargeService.chargeDetails(id).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.chargeDetails = res.data;
          this.getRequiredDropDowns();
        }
        else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          this.router.navigate(['/admin', 'charges-and-gl'])
        }

      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        this.router.navigate(['/admin', 'charges-and-gl'])
      }
    })
  }

  private initializeForm() {
    this.chargeForm = new FormGroup({
      id: new FormControl(this.chargeDetails?.id ?? null),
      transactionCategoryCode: new FormControl(this.chargeDetails?.transactionCategoryCode ?? null, [Validators.required]),
      transactionFeatureCode: new FormControl(this.chargeDetails?.transactionFeatureCode ?? null, [Validators.required]),
      chargeGlAccountNo: new FormControl(this.chargeDetails?.chargeGlAccountNo ?? null, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace, WhiteSpaceValidator.cannotContainSpaceInBewteenText]),
      feeGlAccountNo: new FormControl(this.chargeDetails?.feeGlAccountNo ?? null, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace, WhiteSpaceValidator.cannotContainSpaceInBewteenText]),
      vatGlAccountNo: new FormControl(this.chargeDetails?.vatGlAccountNo ?? null, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace, WhiteSpaceValidator.cannotContainSpaceInBewteenText]),
      vat: new FormControl(this.chargeDetails?.vat ?? 0, [Validators.required, Validators.min(0)]),
      chargeAmountFlat: new FormControl(this.chargeDetails?.chargeAmountFlat ?? 0, [Validators.required, Validators.min(0)]),
      chargeAmountInPercent: new FormControl(this.chargeDetails?.chargeAmountInPercent ?? 0, [Validators.required, Validators.min(0)]),
      chargeAmountSelectorFlag: new FormControl(this.chargeDetails?.chargeAmountSelectorFlag ?? null, [Validators.required]),
      feeAmountFlat: new FormControl(this.chargeDetails?.feeAmountFlat ?? 0, [Validators.required, Validators.min(0)]),
      feeAmountInPercent: new FormControl(this.chargeDetails?.feeAmountInPercent ?? 0, [Validators.required, Validators.min(0)]),
      feeAmountSelectorFlag: new FormControl(this.chargeDetails?.feeAmountSelectorFlag ?? null, [Validators.required]),
      isActive: new FormControl(this.chargeDetails?.isActive),
      status: new FormControl(this.chargeDetails?.status ?? ''),
      minMonthlyTransactionAmount: new FormControl(this.chargeDetails?.minMonthlyTransactionAmount ?? 0),
      maxMonthlyTransactionAmount: new FormControl(this.chargeDetails?.maxMonthlyTransactionAmount ?? 0),
      // userType: new FormControl(this.chargeDetails?.userType ?? 0, [Validators.required]),
      // userGroupId: new FormControl(this.chargeDetails?.userGroupId ?? 0)
    })
  }

  private getRequiredDropDowns() {
    forkJoin({
      categoryCode: this.limitService.getCategoryCodeDropDown().pipe(catchError(error => of(error))),
      featureCode: this.limitService.getFeatureCodeDropDown().pipe(catchError(error => of(error))),
      selectorFlag: this.chargeService.getSelectorFlagDropDown().pipe(catchError(error => of(error))),
      // groups: this.chargeService.getGroupListDrowpDown().pipe(catchError(error => of(error))),
      // userType: this.chargeService.getUserTypeDropDown().pipe(catchError(error => of(error)))
    }).subscribe({
      next: (res: any) => {
        this.transactionCategoryCodes = [...res?.categoryCode?.data]
        this.transactionFeatureCode = [...res?.featureCode?.data]
        this.selectorCodes = [...res?.selectorFlag?.data]
        // this.groupDropDown = [...res?.groups.data];
        // this.userTypeDropDown = [...res?.userType.data];
      },
      error: (err) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })

    this.initializeForm();
  }

  getTransactionFeaturesByCategory(categoryCode: any) {    
    this.transactionFeatureService.queryByCategory(categoryCode).subscribe({
      next: (res: any) => {           
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.transactionFeatureCode = [...res?.body?.data];
        } else {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }


  createChargeConfig() {
    console.log(this.chargeForm?.value);
    this.chargeService.create(this.chargeForm?.value).subscribe({
      next: (res: any) => {        
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        this.router.navigate(['/admin', 'charges-and-gl'])
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })


  }
  editChargeConfig() {
    this.chargeService.edit(this.chargeForm?.value).subscribe({
      next: (res: any) => {        
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        this.router.navigate(['/admin', 'charges-and-gl'])
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }
}
