import { TempRequestService } from 'src/app/core/services/temp-request.service';
import {Component} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {Observable, finalize, forkJoin, catchError, of} from 'rxjs';
import {FileService} from 'src/app/core/services/file.service';
import {AlertService} from 'src/app/shared/services/alert.service';
import {ChargeService} from '../../charges-fees/charge.service';
import {IOffer} from '../offer.model';
import {OfferService} from '../offer.service';

@Component({
    selector: 'app-offer-form',
    templateUrl: './offer-form.component.html',
    styleUrls: ['./offer-form.component.scss'],
    standalone: false
})
export class OfferFormComponent {
  editForm: FormGroup | any;
  isSaving = false;
  image: string | any;
  offerDetails: IOffer | any;
  isEditMode: boolean = false;
  actionCodeList: any = [];
  userTypes: any = [];
  termsAndConditionList: any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private fileService: FileService,
    private offerService: OfferService,
    private chargeService: ChargeService,
    private tempRequestService: TempRequestService
  ) {
  }

  ngOnInit() {
    this.getDropDowns();
    this.getTermsAndConditionList();

    this.editForm = this.fb.group({
      offerName: ['', Validators.required],
      offerCode: ['', Validators.required],
      description: ['', Validators.required],
      offerImage: ['', Validators.required],
      isFlat: [false, Validators.required],
      maxUseLimit: [0, Validators.required],
      minTxnAmount: [0, Validators.required],
      maxTxnAmount: [0, Validators.required],
      offerAmount: [0, Validators.required],
      maxOfferAmount: [0],
      offerConditions: ['', Validators.required],
      termsAndConditionsFeatureCode: ['', Validators.required],
      actionCode: ['', Validators.required],
      actionUrl: ['', Validators.required],
      merchantUrl: ['', Validators.required],
      isActive: [true, Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      showingOrder: [0, Validators.required],
      userTypeCode: ['', Validators.required],
      userType: [''],
      fileSource: [null]
    });

    const offerCode = this.activatedRoute.snapshot.params['code'] || null;
    if (offerCode !== null) {
      this.getDetails(offerCode);
      this.isEditMode = true;
    }
  }

  getDetails(code: string | any): void {
    this.offerService.find(code)
      .subscribe({
        next: (res: any) => {
          console.log(res);

          this.offerDetails = res.body.data;
          console.log(this.offerDetails);

          this.editForm.patchValue(this.offerDetails);
        },
        error: (err: any) => console.log(err)
      })
  }

  getTermsAndConditionList(userType = '1') {
    this.offerService.termsAndConditions(userType)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.termsAndConditionList = res.body.data.data;
          console.log(this.termsAndConditionList);
        },
        error: (err: any) => console.log(err)
      })
  }

  private getDropDowns() {
    forkJoin({
      // groups: this.chargeService.getGroupListDrowpDown().pipe(catchError(error => of(error))),
      actionCodeResponse: this.offerService.getActionCode().pipe(catchError(error => of(error))),
      userTypeResponse: this.chargeService.getUserTypeDropDown().pipe(catchError(error => of(error)))
    }).subscribe((res: any) => {
      console.log(res);
      // this.groupDropDown = [...res?.groups.data];
      this.actionCodeList = [...res?.actionCodeResponse.data.settingsValue];
      this.userTypes = [...res?.userTypeResponse.data];
    })
  }

  getActionName(value: any) {
    return this.actionCodeList.find((el: any) => el.value === value)?.key;
  }

  loadData() {
    this.previousData = {
      offerName: this.offerDetails?.offerName,
      description: this.offerDetails?.description,
      offerImage: this.offerDetails?.offerImage,
      isFlat: this.offerDetails?.isFlat,
      maxUseLimit: this.offerDetails?.maxUseLimit,
      minTxnAmount: this.offerDetails?.minTxnAmount,
      maxTxnAmount: this.offerDetails?.maxTxnAmount,
      offerAmount: this.offerDetails?.offerAmount,
      maxOfferAmount: this.offerDetails?.maxOfferAmount,
      offerConditions: this.offerDetails?.offerConditions,
      termsAndConditionsUrl: this.offerDetails?.termsAndConditionsFeatureCode,
      actionName: this.getActionName(this.offerDetails?.actionCode),
      actionUrl: this.offerDetails?.actionUrl,
      merchantUrl: this.offerDetails?.merchantUrl,
      isActive: this.offerDetails?.isActive,
      startDate: this.offerDetails?.startDate,
      endDate: this.offerDetails?.endDate,
      showingOrder: this.offerDetails?.showingOrder,
      userType: this.offerDetails?.userTypeCode === 1 ? "Customer" : "Merchant",
    };

    this.updatedData = {
      offerName: this.editForm?.value.offerName,
      description: this.editForm?.value.description,
      offerImage: this.editForm?.value.offerImage,
      isFlat: this.editForm?.value.isFlat,
      maxUseLimit: this.editForm?.value.maxUseLimit,
      minTxnAmount: this.editForm?.value.minTxnAmount,
      maxTxnAmount: this.editForm?.value.maxTxnAmount,
      offerAmount: this.editForm?.value.offerAmount,
      maxOfferAmount: this.editForm?.value.maxOfferAmount || 0,
      offerConditions: this.editForm?.value.offerConditions,
      termsAndConditionsUrl: this.editForm?.value.termsAndConditionsFeatureCode,
      actionName: this.getActionName(this.editForm?.value.actionCode),
      actionUrl: this.editForm?.value.actionUrl,
      merchantUrl: this.editForm?.value.merchantUrl,
      isActive: this.editForm?.value.isActive,
      startDate: this.editForm?.value.startDate,
      endDate: this.editForm?.value.endDate,
      showingOrder: this.editForm?.value.showingOrder,
      userType: this.editForm?.value.userTypeCode === 1 ? "Customer" : "Merchant",
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  submit(): void {
    if (this.editForm.valid) {
      delete this.editForm.value.fileSource;
      this.editForm.get('userType').setValue(this.editForm.value.userTypeCode);
      this.isSaving = true;
      this.editForm.patchValue({
        maxOfferAmount: this.editForm.value.isFlat === true
          ? null
          : this.editForm.value.maxOfferAmount,
        startDate: this.formatDate(typeof this.editForm.value.startDate === 'string'
          ? new Date(this.editForm.value.startDate)
          : this.editForm.value.startDate),
        endDate: this.formatDate(typeof this.editForm.value.endDate === 'string'
          ? new Date(this.editForm.value.endDate)
          : this.editForm.value.endDate),
      });

      this.loadData();
      if(this.isEditMode) {
        this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);

        if(this.remarksDetails.startsWith('F')) {
          this.subscribeToSaveResponse(this.offerService.edit(this.editForm.value, this.displayData, this.remarksDetails))
        } else {
          this.alertService.showCommonAlertMessage("You haven't made any changes");
        }
      } else {
        this.remarksDetails = "New data has been created";
        this.subscribeToSaveResponse(this.offerService.create(this.editForm.value, this.displayData, this.remarksDetails));
      }
    }
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      this.image = file;
      const formData = new FormData();
      formData.append("file", this.image);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.editForm?.patchValue({
            offerImage: res.body.data
          });
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
  }

  protected formatDate(date: any) {
    let formatDate = date ? date.toISOString().split('T')[0] : '';
    return formatDate;
  }

  protected subscribeToSaveResponse(result: Observable<any>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: (res: any) => this.onSaveSuccess(res.body.responseMessage, res.body.responseCode),
      error: (err) => this.onSaveError(err.error.responseMessage, err.error.responseCode),
    });
  }

  protected onSaveSuccess(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
    this.previousState();
  }

  protected onSaveError(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }

  previousState(): void {
    window.history.back();
  }
}
