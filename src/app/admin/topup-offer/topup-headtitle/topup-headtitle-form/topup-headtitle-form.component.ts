import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ITopupHeadTitleFilter, ITopupHeadTitleFilterByOperator } from '../topup-headtitle.model';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { TopupHeadtitleService } from '../topup-headtitle.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonService } from 'src/app/shared/services/common.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { OperatorTypeEnum } from 'src/app/shared/Entity/operator-type.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import {catchError, tap} from "rxjs/operators";
import {EMPTY, from} from "rxjs";
import { switchMap } from 'rxjs/operators';


@Component({
    selector: 'app-your-component',
    templateUrl: './topup-headtitle-form.component.html',
    styleUrls: ['./topup-headtitle-form.component.css'],
    standalone: false
})
export class TopupHeadtitleFormComponent implements OnInit {
  topupHeadTitleForm: FormGroup | any;
  isEditMode = false;

  connectionTypes = [
    { label: 'Prepaid', value: 'prepaid' },
    { label: 'Postpaid', value: 'postpaid' },
  ];

  operators = [
    { name: 'GP', value: 1 },
    { name: 'Banglalink', value: 2 },
    { name: 'Robi', value: 3 },
    { name: 'Teletalk', value: 5 },
    { name: 'Airtel', value: 6 },
    { name: 'Skitto', value: 13 },
  ];
  topupOfferDetails: any;
  operator: any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private fb: FormBuilder,
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private topupHeadTitleService: TopupHeadtitleService,
    private tempRequestService: TempRequestService
    ) {}

  ngOnInit(): void {
    this.operator = this.activatedRoute.snapshot.params['operatorType'] || null;
    const id = this.activatedRoute.snapshot.params['id'] || null;
    if (id !== null) {
      this.getDetails(id);
      this.isEditMode = true;
    }
    this.initForm();
  }

  initForm() {
    this.topupHeadTitleForm = this.fb.group({
      id: [''],
      connectionType: ['', Validators.required],
      operatorTypeName: [''],
      isActive: [true, Validators.required],
      nameInPrimaryLanguage: ['', Validators.required],
      nameInSecondaryLanguage: ['', Validators.required],
      operatorType: ['', Validators.required],
      sequence: ['', Validators.required],
    });
  }

  getDetails(id: any): void {
    this.topupHeadTitleService.findHeadTitle(id, this.operator).subscribe({
      next: (res: any) => {
        console.log(res);

        this.topupOfferDetails = res.body.data;
        console.log(this.topupOfferDetails);

        this.updateForm(this.topupOfferDetails);
      },
      error: (err: any) => console.log(err),
    });
  }

  updateForm(topupOfferDetails: any) {
    this.topupHeadTitleForm.patchValue(topupOfferDetails);
    this.topupHeadTitleForm.get('operatorTypeName').setValue(this.getOperatorName(this.topupOfferDetails?.operatorType))
  }

  getOperatorName(value: any) {
    return this.operators.find((el) => el.value === value)?.name;
  }

  getConnectionTypeName(value: any) {
    return this.connectionTypes.find((el) => el.value === value)?.label;
  }

  loadData() {
    this.previousData = {
      operatorType: this.getOperatorName(this.topupOfferDetails?.operatorType),
      connectionType: this.getConnectionTypeName(this.topupOfferDetails?.connectionType),
      // operatorType: this.topupOfferDetails?.operatorType,
      // connectionType: this.topupOfferDetails?.connectionType,
      nameInPrimaryLanguage: this.topupOfferDetails?.nameInPrimaryLanguage,
      nameInSecondaryLanguage: this.topupOfferDetails?.nameInSecondaryLanguage,
      sequence: this.topupOfferDetails?.sequence,
      isActive: this.topupOfferDetails?.isActive,
    };

    this.updatedData = {
      operatorType: this.getOperatorName(this.topupHeadTitleForm?.value.operatorType),
      connectionType: this.getConnectionTypeName(this.topupHeadTitleForm?.value.connectionType),
      // operatorType: this.topupHeadTitleForm?.value.operatorType,
      // connectionType: this.topupHeadTitleForm?.value.connectionType,
      nameInPrimaryLanguage: this.topupHeadTitleForm?.value.nameInPrimaryLanguage,
      nameInSecondaryLanguage: this.topupHeadTitleForm?.value.nameInSecondaryLanguage,
      sequence: this.topupHeadTitleForm?.value.sequence,
      isActive: this.topupHeadTitleForm?.value.isActive,
    };
  }


 /* submit() {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      if (this.remarksDetails.startsWith('F')) {
        this.topupHeadTitleService
          .updateHeadTitle(
            this.topupHeadTitleForm?.value,
            this.displayData,
            this.remarksDetails
          )
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.router.navigate(['/admin/topup/offer/head-title/all']);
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
      this.topupHeadTitleService
        .createHeadTitle(
          this.topupHeadTitleForm?.value,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin/topup/offer/head-title/all']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    }
  }*/

  submit() {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);

    this.topupHeadTitleService.checkHeadTitle(this.topupHeadTitleForm?.value)
      .pipe(
        switchMap((res: any) => {
          console.log("checkheadtitle response :", res);
          if (this.isEditMode) {
            return this.updateHeadTitle();
          } else {
            return this.createHeadTitle();
          }
        })
      )
      .subscribe({
        next: (res: any) => {
          this.router.navigate(['/admin/topup/offer/head-title/all']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        }
      });
  }
updateHeadTitle() {
  return this.topupHeadTitleService.updateHeadTitle(
    this.topupHeadTitleForm?.value,
    this.displayData,
    this.remarksDetails
  ).pipe(
    tap((res: any) => {
      this.alertService.showCommonAlertMessage(
        res.body.responseMessage,
        res.body.responseCode
      );
      this.router.navigate(['/admin/topup/offer/head-title/all']);
    })
  );
}

createHeadTitle() {
  this.remarksDetails = 'New data has been created';
  return this.topupHeadTitleService.createHeadTitle(
    this.topupHeadTitleForm?.value,
    this.displayData,
    this.remarksDetails
  ).pipe(
    tap((res: any) => {
      this.alertService.showCommonAlertMessage(
        res.body.responseMessage,
        res.body.responseCode
      );
      this.router.navigate(['/admin/topup/offer/head-title/all']);
    })
  );
}


previousState(): void {
    window.history.back();
  }
}
