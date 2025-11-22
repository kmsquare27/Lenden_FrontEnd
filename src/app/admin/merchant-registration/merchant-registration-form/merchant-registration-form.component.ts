import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { catchError, forkJoin, of } from 'rxjs';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { IMerchantRegistration } from '../merchant-registration.model';
import { MerchantRegistrationService } from '../merchant-registration.service';

@Component({
    selector: 'app-merchant-registration-form',
    templateUrl: './merchant-registration-form.component.html',
    styleUrls: ['./merchant-registration-form.component.scss'],
    standalone: false
})
export class MerchantRegistrationFormComponent {
  merchantRegistrationForm: FormGroup | any;
  merchantRegistrationDetails: IMerchantRegistration | null = null;

  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  userIdentity: any;
  merchantDetails: any;

  isEditMode = false;

  parentList: any[] = [{ name: 'PARENT', code: 'PARENT' }];
  UiFeildTitle: boolean = false;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private tempRequestService: TempRequestService,
    private MerchantRegistrationService: MerchantRegistrationService
  ) {}

  ngOnInit(): void {
    this.getDropDowns();
    this.initiateForm();

    const id = this.activatedRoute.snapshot.params['userIdentity'] || null;

    if (id !== null) {
      this.isEditMode = true;
    }
  }

  initiateForm() {
    this.merchantRegistrationForm = this.fb.group({
      id: [null],
      name: ['', Validators.required],
      parentTypeCode: ['', Validators.required],
      uiFieldTitle: ['', this.UiFeildTitle ? [Validators.required] : []],
      sortingOrder: ['', Validators.required],
    });
  }

  getMerchantDetails() {
    this.userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.MerchantRegistrationService.findMerchantRegistered(
      this.userIdentity
    ).subscribe({
      next: (res: any) => {
        this.merchantDetails = res.body.data;
        this.updateForm(this.merchantDetails);
        if (res.body.responseCode !== 'S100000') {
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

  updateForm(data: any) {
    this.merchantRegistrationForm.patchValue({
      id: data.id,
      name: data.name,
      parentTypeCode: data.parentTypeCode,
      uiFieldTitle: data.uiFieldTitle,
      sortingOrder: data.sortingOrder,
    });
  }

  private getDropDowns() {
    forkJoin({
      response: this.MerchantRegistrationService.getParent().pipe(
        catchError((error) => of(error))
      ),
    }).subscribe({
      next: (res: any) => {
        if (this.isEditMode) this.getMerchantDetails();
        for (let x of res.response.body.data) this.parentList.push(x);
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });

    this.initiateForm();
  }

  onParentTypeChange(event: any) {
    if (event.value === 'PARENT') {
      this.UiFeildTitle = true;
      this.merchantRegistrationForm
        .get('uiFieldTitle')
        .setValidators([Validators.required]);
    } else {
      this.UiFeildTitle = false;
      this.merchantRegistrationForm.get('uiFieldTitle').setValidators(null);
      this.merchantRegistrationForm
        .get('uiFieldTitle')
        .updateValueAndValidity();
    }
  }

  loadData() {
    this.previousData = {
      name: this.merchantDetails?.name,
      parentTypeCode: this.parentList.find((item: any) => {
        return item?.code === this.merchantDetails?.parentTypeCode;
      })?.name,
      uiFieldTitle: this.merchantDetails?.uiFieldTitle,
      order: this.merchantDetails?.sortingOrder,
    };

    this.updatedData = {
      name: this.merchantRegistrationForm?.value?.name,
      parentTypeCode: this.parentList.find((item: any) => {
        return (
          item.code ===
          this.merchantRegistrationForm.get('parentTypeCode').value
        );
      })?.name,
      uiFieldTitle: this.merchantRegistrationForm?.value?.uiFieldTitle,
      order: this.merchantRegistrationForm?.value?.sortingOrder,
    };

    if (this.updatedData.parentTypeCode !== 'PARENT')
      delete this.updatedData['uiFieldTitle'];

    this.displayData = JSON.stringify(this.updatedData);
  }

  create() {
    this.loadData();
    this.remarksDetails = 'New Businees Type Registration';
    this.MerchantRegistrationService.createMerchant(
      this.merchantRegistrationForm.value,
      this.displayData,
      this.remarksDetails
    ).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showSuccessMessage();
          this.router.navigate(['/admin', 'merchant-registration']);
        } else {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate(['/admin', 'merchant-registration']);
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

  edit() {
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    if (this.remarksDetails.startsWith('F')) {
      this.MerchantRegistrationService.updateMerchantType(
        this.merchantRegistrationForm.value,
        this.displayData,
        this.remarksDetails
      ).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate(['/admin', 'merchant-registration']);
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

  previousState(): void {
    window.history.back();
  }
}
