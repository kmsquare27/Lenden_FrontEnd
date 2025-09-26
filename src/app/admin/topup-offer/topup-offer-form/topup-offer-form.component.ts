import { TempRequestService } from './../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TopupOfferService } from '../topup-offer.service';
import { ITopupOfferFilter } from '../topup-offer.model';
import { OperatorTypeEnum } from 'src/app/shared/Entity/operator-type.enum';
import {catchError, switchMap, tap} from "rxjs/operators";
import {EMPTY} from "rxjs";

@Component({
    selector: 'app-topup-offer-form',
    templateUrl: './topup-offer-form.component.html',
    styleUrls: ['./topup-offer-form.component.scss'],
    standalone: false
})
export class TopupOfferFormComponent {
  queryModel: ITopupOfferFilter = new ITopupOfferFilter(0, 10);
  topupOfferForm: FormGroup | any;
  topupOfferDetails: any;
  isSaving = false;
  isEditMode = false;
  operator: any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  operatorName: any;
  operatorEnum = OperatorTypeEnum;
  operators = [
    { name: 'GP', value: 1 },
    { name: 'Banglalink', value: 2 },
    { name: 'Robi', value: 3 },
    { name: 'Teletalk', value: 5 },
    { name: 'Airtel', value: 6 },
    { name: 'Skitto', value: 13 },
  ];
  topupHeadTitleList: any[] = [];
  operatorArray: string[] = [];
  minDate: string;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private topupOfferService: TopupOfferService,
    private tempRequestService: TempRequestService
  ) {
    const today = new Date();
    this.minDate = today.toISOString().slice(0, 16);
  }

  ngOnInit(): void {
    this.operator = this.activatedRoute.snapshot.params['operatorType'] || null;
    this.operatorName = this.operatorEnum[this.operator];
    this.getDropDowns();
    const id = this.activatedRoute.snapshot.params['id'] || null;
    if (id !== null) {
      this.getDetails(id);
      this.isEditMode = true;
    }
    this.init();
  }

  init() {

    this.topupOfferForm = this.fb.group({
      id: [''],
      amount: ['', [Validators.required, Validators.min(20)]],
      amountUnit: [''],
      sms: [''],
      smsUnit: [''],
      minute: [''],
      minuteUnit: [''],
      internetVolume: [''],
      internetVolumeUnit: [''],
      callrate: [''],
      callrateUnit: [''],
      otherOffer: [''],
      otherOfferUnit: [''],
      operatorType: [this.operator],
      headTitleId: ['', Validators.required],
      headTitle: [''],
      validity: ['', Validators.required],
      validityUnit: ['', Validators.required],
      isActive: [true, Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      promotionalText: ['']
    });
  }

  getDetails(id: any): void {
    this.topupOfferService.findOffer(id, this.operator).subscribe({
      next: (res: any) => {
        //console.log("My res: " + res);

        this.topupOfferDetails = res.body.data;
        this.topupOfferDetails.startDate = this.topupOfferDetails?.startDate?.slice(0, 16);
        this.topupOfferDetails.endDate = this.topupOfferDetails?.endDate?.slice(0, 16);
        // console.log("After: " + this.topupOfferDetails);

        this.updateForm(this.topupOfferDetails);
      },
      error: (err: any) => console.log(err),
    });
  }
  updateForm(topupOfferDetails: any) {
    this.topupOfferForm.patchValue(topupOfferDetails);
  }

  getOperatorName(value: any) {
    return this.operators.find((el) => el.value === value)?.name;
  }

  getOperatorId(value: any) {}

  loadData() {
    this.previousData = {
      operatorType: this.operatorName,
      amount: this.topupOfferDetails?.amount,
      amountUnit: this.topupOfferDetails?.amountUnit,
      sms: this.topupOfferDetails?.sms,
      smsUnit: this.topupOfferDetails?.smsUnit,
      minute: this.topupOfferDetails?.minute,
      minuteUnit: this.topupOfferDetails?.minuteUnit,
      internetVolume: this.topupOfferDetails?.internetVolume,
      internetVolumeUnit: this.topupOfferDetails?.internetVolumeUnit,
      callrate: this.topupOfferDetails?.callrate,
      callrateUnit: this.topupOfferDetails?.callrateUnit,
      others: this.topupOfferDetails?.others,
      othersUnit: this.topupOfferDetails?.othersUnit,
      headTitle: this.topupOfferDetails?.headTitle,
      validity: this.topupOfferDetails?.validity,
      validityUnit: this.topupOfferDetails?.validityUnit,
      isActive: this.topupOfferDetails?.isActive,
      startDate: this.topupOfferDetails?.startDate,
      endDate: this.topupOfferDetails?.endDate,
      promotionalText: this.topupOfferDetails?.promotionalText,
    };

    this.updatedData = {
      operatorType: this.operatorName,
      amount: this.topupOfferForm?.value.amount,
      amountUnit: this.topupOfferForm?.value?.amountUnit,
      sms: this.topupOfferForm?.value.sms,
      smsUnit: this.topupOfferForm?.value?.smsUnit,
      minute: this.topupOfferForm?.value.minute,
      minuteUnit: this.topupOfferForm?.value?.minuteUnit,
      internetVolume: this.topupOfferForm?.value.internetVolume,
      internetVolumeUnit: this.topupOfferForm?.value?.internetVolumeUnit,
      callrate: this.topupOfferForm?.value?.callrate,
      callrateUnit: this.topupOfferForm?.value?.callrateUnit,
      others: this.topupOfferForm?.value?.others,
      othersUnit: this.topupOfferForm?.value?.othersUnit,
      headTitle: this.topupOfferForm?.value.headTitle,
      validity: this.topupOfferForm?.value.validity,
      validityUnit: this.topupOfferForm?.value?.validityUnit,
      isActive: this.topupOfferForm?.value.isActive,
      startDate: this.topupOfferForm?.value.startDate,
      endDate: this.topupOfferForm?.value.endDate,
      promotionalText: this.topupOfferForm?.value?.promotionalText
    };
    console.log("updated data: " + JSON.stringify(this.updatedData));

  }

  onHeadTitleChange(event: any) {
    const selectedOption = this.topupHeadTitleList.find(option => option.id === event);
    this.topupOfferForm.get('headTitle').setValue(selectedOption?.nameInPrimaryLanguage);
  }

  /*submit() {
    if(this.topupOfferForm?.value.startDate && this.topupOfferForm?.value.endDate && this.topupOfferForm?.value.startDate>this.topupOfferForm?.value.endDate) {
      this.alertService.showCommonAlertMessage(
        "Invalid date range! Start date is greater than end date."
      );
    } else {
      this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      if (this.remarksDetails.startsWith('F')) {
        this.topupOfferService
          .updateOffer(
            this.topupOfferForm?.value,
            this.displayData,
            this.remarksDetails
          )
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.router.navigate([
                '/admin/topup/offer/operator/',
                this.operator,
              ]);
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
          "You haven't made any changes"
        );
      }
    } else {
      this.remarksDetails = 'New data has been created';
      this.topupOfferService
        .createOffer(
          this.topupOfferForm?.value,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate([
              '/admin/topup/offer/operator/',
              this.operator,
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
  }*/
  submit() {
    if (this.topupOfferForm?.value.startDate && this.topupOfferForm?.value.endDate && this.topupOfferForm?.value.startDate > this.topupOfferForm?.value.endDate) {
      this.alertService.showCommonAlertMessage(
        "Invalid date range! Start date is greater than end date."
      );
    } else {
      this.loadData();
      this.displayData = JSON.stringify(this.updatedData);

      this.topupOfferService.checkOffer(this.topupOfferForm?.value)
        .pipe(
          switchMap((res: any) => {
            console.log("checkOffer response :", res);
            if (this.isEditMode) {
              return this.updateOffer();
            } else {
              return this.createOffer();
            }
          })
        )
        .subscribe({
          next: (res: any) => {
            this.router.navigate(['/admin/topup/offer/operator/', this.operator]);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          }
        });
    }
  }
  updateOffer() {
    this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);
    if (this.remarksDetails.startsWith('F')) {
      return this.topupOfferService.updateOffer(
        this.topupOfferForm?.value,
        this.displayData,
        this.remarksDetails
      ).pipe(
        tap((res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate(['/admin/topup/offer/operator/', this.operator]);
        }),
        catchError((err: any) => {
          // Show error message
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
          throw err;
        })
      );
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
      return EMPTY;
    }
  }

  createOffer() {
    // Set remarks details
    this.remarksDetails = 'New data has been created';
    // Create the offer
    return this.topupOfferService.createOffer(
      this.topupOfferForm?.value,
      this.displayData,
      this.remarksDetails
    ).pipe(
      tap((res: any) => {
        this.alertService.showCommonAlertMessage(
          res.body.responseMessage,
          res.body.responseCode
        );
        this.router.navigate(['/admin/topup/offer/operator/', this.operator]);
      }),
      catchError((err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
        throw err;
      })
    );
  }

  private getDropDowns() {
    this.topupOfferService.findHeadTitleByOperator(this.operator).subscribe({
      next: (res: any) => {
        // console.log(res);
        this.topupHeadTitleList = [...res.body.data];
        this.operatorArray = Object.keys(OperatorTypeEnum);
      },
      error: (err: any) => {
        // console.log(err);
      },
    });
  }

  previousState(): void {
    window.history.back();
  }

}
