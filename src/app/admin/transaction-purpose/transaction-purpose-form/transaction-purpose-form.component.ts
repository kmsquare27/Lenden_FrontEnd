import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TransactionPurposeService } from '../transaction-purpose.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ITransactionPurpose, TransactionFeatureType } from '../transaction-purpose.model';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { catchError, forkJoin, of } from 'rxjs';
import { ChargeService } from '../../charges-fees/charge.service';

@Component({
    selector: 'app-transaction-purpose-form',
    templateUrl: './transaction-purpose-form.component.html',
    styleUrls: ['./transaction-purpose-form.component.scss'],
    standalone: false
})
export class TransactionPurposeFormComponent implements OnInit {

  isEditMode: boolean = false;
  purposeDetails!: ITransactionPurpose;
  purposeForm!: FormGroup;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  maxLength: number = 256;
  showRemainingChars: boolean = false;
  remainingChars: number = this.maxLength;
  featureTypes!: TransactionFeatureType[];

  constructor(
    private activatedRoute: ActivatedRoute,
    private transactionPurposeService: TransactionPurposeService,
    private alertService: AlertService,
    private router: Router,
    private tempRequestService: TempRequestService,
    private chargeService: ChargeService
  ) {

  }

  ngOnInit(): void {
    this.getDropDowns();
    this.initializeForm();
    const id = this.activatedRoute?.snapshot?.params['id'];

    if (id) {
      this.getPurposeInfo(id);
      this.isEditMode = true;
    }
  }

  getPurposeInfo(id: string) {
    this.transactionPurposeService.details(id).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.purposeDetails = res.data;
          this.initializeForm();
        }
        else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          this.router.navigate(['/admin/transaction-purpose']);
        }

      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        this.router.navigate(['/admin/transaction-purpose']);
      }
    })

  }

  initializeForm() {
    this.purposeForm = new FormGroup({
      id: new FormControl(this.purposeDetails?.id ?? ''),
      code: new FormControl(this.purposeDetails?.code ?? '', [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      name: new FormControl(this.purposeDetails?.name ?? '', [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      featureCode: new FormControl(this.purposeDetails?.featureCode ?? '', [Validators.required]),
      order: new FormControl(this.purposeDetails?.order ?? '', [Validators.required, Validators.min(1)]),
      isActive: new FormControl(this.purposeDetails == undefined ? true : this.purposeDetails?.isActive, [Validators.required]),
      defaultNote: new FormControl(this.purposeDetails?.defaultNote ?? '')
    });
  }

  getTransactionFeatureLabel(Code: any) {
    return this.featureTypes.find(item => item.transactionFeatureCode === Code)?.transactionFeatureName ?? "Unknown";
  }

  loadData() {
    this.previousData = {
      Code: this.purposeDetails?.code,
      "Transaction Purpose": this.purposeDetails?.name,
      "Transaction Feature": this.getTransactionFeatureLabel(this.purposeDetails?.featureCode),
      Order: this.purposeDetails?.order,
      Active: this.purposeDetails?.isActive,
      Note: this.purposeDetails?.defaultNote
    };

    this.updatedData = {
      Code: this.purposeForm?.value.code,
      "Transaction Purpose": this.purposeForm?.value.name,
      "Transaction Feature": this.getTransactionFeatureLabel(this.purposeForm?.value.featureCode),
      Order: this.purposeForm?.value.order,
      Active: this.purposeForm?.value.isActive,
      Note: this.purposeForm?.value.defaultNote
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  submit() {
    let payload;
    payload = { ...this.purposeForm?.value };
    this.loadData();

    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);

      if (this.remarksDetails.startsWith('F')) {
        this.transactionPurposeService.edit(payload, this.displayData, this.remarksDetails).subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.router.navigate(['/admin/transaction-purpose'])
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          }
        })
      } else {
        this.alertService.showCommonAlertMessage("You haven't made any changes");
      }
    } else {
      this.remarksDetails = "New data has been created";
      this.transactionPurposeService.create(payload, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin/transaction-purpose'])
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })

    }
  }

  getDropDowns() {
    forkJoin({
      featureTypeResponse: this.chargeService.getFeatureCodeDropDown().pipe(catchError(error => of(error)))
    }).subscribe({
      next: (res: any) => {
        this.featureTypes = [...res?.featureTypeResponse.data];
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
        this.router.navigateByUrl("/admin/transaction-purpose");
      }
    })
  }

  isShowingOrderValid(): boolean {
    const showingOrderControl = this.purposeForm.get('order');
    return showingOrderControl?.valid || false;
  }

  previousState(): void {
    window.history.back();
  }

  updateCountdown(event: any) {
    let currentLength = event.target.value.length;
    this.remainingChars = this.maxLength - currentLength;
  }
}
