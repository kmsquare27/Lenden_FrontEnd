import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Route, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { CardRequisitionStatusEnum } from 'src/app/shared/Entity/card-requisition-status-enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { FileService } from 'src/app/core/services/file.service';
import { catchError, forkJoin, of } from 'rxjs';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-debit-card-operations-request-history-edit',
    templateUrl: './debit-card-operations-request-history-edit.component.html',
    styleUrls: ['./debit-card-operations-request-history-edit.component.css'],
    standalone: false
})
export class DebitCardOperationsRequestHistoryEditComponent implements OnInit {
  cardRequistionDetailsInfo: any = null;
  officeIdImage: any = null;
  electricityBillImage: any = null;
  nomineeNidFrontImg: any = null;
  nomineeNidBackImg: any = null;
  nomineeName: any = null;
  nomineeNid: any = null;
  nomineeRelationship: any = '004';
  nomineePhoneNumber: any = null;
  nomineeDob: any = null;
  contactAddress: any = null;
  presentAddress: any = null;
  presentPostCode: any = null;
  permanentAddress: any = null;
  permanentPostCode: any = null;
  displayData: any = null;
  remarksDetails: any = null;
  requisitionId: any = null;
  nomineeNidFrontImgAlt: string = 'Nominee Nid Front Image';
  nomineeNidFrontPreviewImg: any = null;
  nomineeNidBackImgAlt: string = 'Nominee Nid Back Image';
  nomineeNidBackPreviewImg: any = null;
  officeIdImgAlt: string = 'Office Id Image';
  officeIdPreviewImg: any = null;
  electricBillImgAlt: string = 'Electric Bill Image';
  electricBillPreviewImg: any = null;
  nomineeRelationShipList: any;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected alertService: AlertService,
    protected commonService: CommonService,
    private debitCardOperationService: DebitCardOpeartionsService,
    private router: Router,
    private fileService: FileService
  ) {}

  ngOnInit() {
    this.getDropDowns();
    this.getCardRequistionInfo();
  }

  private getDropDowns() {
    forkJoin({
      nomineeRelationShipResponse: this.debitCardOperationService
        .getNomineeRelationShipList()
        .pipe(catchError((error) => of(error))),
      bankListResponse: this.debitCardOperationService
        .getBankList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.nomineeRelationShipList = [...res.nomineeRelationShipResponse?.data];
    });
  }

  getCardRequistionInfo() {
    const id = this.activatedRoute.snapshot.params['id'];
    this.requisitionId = id;
    this.debitCardOperationService.getCardRequisitionDetails(id).subscribe({
      next: (res: any) => {
        if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
        this.cardRequistionDetailsInfo = res.data;
        if (
          this.cardRequistionDetailsInfo?.cardRequisitionBasicInfo
            ?.cardRequisitionStatus != 'Rectification Required'
        ) {
          this.router.navigate(['not-found']);
        }

        this.setRelevantUpdateAPISValue();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  setRelevantUpdateAPISValue() {
    this.officeIdPreviewImg =
      environment.imageBaseUrl +
      this.cardRequistionDetailsInfo.cardRequisitionDocument.officeIdImage;

    this.electricBillPreviewImg =
      environment.imageBaseUrl +
      this.cardRequistionDetailsInfo.cardRequisitionDocument.electricBillImage;

    this.nomineeNidFrontPreviewImg =
      environment.imageBaseUrl +
      this.cardRequistionDetailsInfo.cardRequisitionNomineeInformation.nidFront;
    this.nomineeNidBackPreviewImg =
      environment.imageBaseUrl +
      this.cardRequistionDetailsInfo.cardRequisitionNomineeInformation.nidBack;

    this.nomineeName =
      this.cardRequistionDetailsInfo.cardRequisitionNomineeInformation.name;
    this.nomineeNid =
      this.cardRequistionDetailsInfo.cardRequisitionNomineeInformation.nidNumber;
    this.nomineeRelationship =
      this.cardRequistionDetailsInfo.cardRequisitionNomineeInformation.relationshipCode;
    this.nomineePhoneNumber =
      this.cardRequistionDetailsInfo.cardRequisitionNomineeInformation.phoneNumber;
    this.nomineeDob =
      this.cardRequistionDetailsInfo.cardRequisitionNomineeInformation.dateOfBirth;

    this.contactAddress =
      this.cardRequistionDetailsInfo?.cardRequisitionOtherInformation?.contactAddress;
    this.presentAddress =
      this.cardRequistionDetailsInfo?.cardRequisitionOtherInformation?.presentAddress;
    this.presentPostCode =
      this.cardRequistionDetailsInfo?.cardRequisitionOtherInformation?.presentPostcode;
    this.permanentAddress =
      this.cardRequistionDetailsInfo?.cardRequisitionOtherInformation?.permanentAddress;
    this.permanentPostCode =
      this.cardRequistionDetailsInfo?.cardRequisitionOtherInformation?.permanentPostcode;
  }

  uploadNomineeNidFrontImage(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.nomineeNidFrontPreviewImg =
            environment.imageBaseUrl + res.body.data;
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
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

  uploadNomineeNidBackImage(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.nomineeNidBackPreviewImg =
            environment.imageBaseUrl + res.body.data;
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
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

  uploadOfficeIdImage(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.officeIdPreviewImg = environment.imageBaseUrl + res.body.data;
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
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

  uploadElectricityBillImage(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.electricBillPreviewImg =
            environment.imageBaseUrl + res.body.data;
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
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

  submit() {
    const id = this.requisitionId;
    this.modifyAllImage();

    const requisitionEditData = {
      nomineeName: this.nomineeName,
      nomineeNid: this.nomineeNid,
      nomineeNidFrontImg: this.nomineeNidFrontPreviewImg,
      nomineeNidBackImg: this.nomineeNidBackPreviewImg,
      nomineeRelationship: this.nomineeRelationship,
      nomineePhoneNumber: this.nomineePhoneNumber,
      nomineeDob: this.nomineeDob,
      contactAddress: this.contactAddress,
      presentAddress: this.presentAddress,
      presentPostCode: this.presentPostCode,
      permanentAddress: this.permanentAddress,
      permanentPostCode: this.permanentPostCode,
      officeIdImage: this.officeIdPreviewImg,
      electricityBillImage: this.electricBillPreviewImg,
    };

    this.debitCardOperationService
      .editCardRequisitionInfo(requisitionEditData, id)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate([
            'admin/debit-card-operations/pending-request-list',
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

  modifyAllImage() {
    this.nomineeNidFrontPreviewImg = this.removeImageBaseUrlAndExpirySecret(
      this.nomineeNidFrontPreviewImg,
      environment.imageBaseUrl
    );

    this.nomineeNidBackPreviewImg = this.removeImageBaseUrlAndExpirySecret(
      this.nomineeNidBackPreviewImg,
      environment.imageBaseUrl
    );

    this.officeIdPreviewImg = this.removeImageBaseUrlAndExpirySecret(
      this.officeIdPreviewImg,
      environment.imageBaseUrl
    );

    this.electricBillPreviewImg = this.removeImageBaseUrlAndExpirySecret(
      this.electricBillPreviewImg,
      environment.imageBaseUrl
    );
  }

  removeImageBaseUrlAndExpirySecret(imageUrl: string, baseUrl: string) {
    const imageUrlAfterRemovingBasePath = imageUrl.replace(baseUrl, '');
    let parts = imageUrlAfterRemovingBasePath.split('/');
    if (parts.length > 6) {
      parts.pop();
    }
    let result = parts.join('/');

    return result;
  }
}
