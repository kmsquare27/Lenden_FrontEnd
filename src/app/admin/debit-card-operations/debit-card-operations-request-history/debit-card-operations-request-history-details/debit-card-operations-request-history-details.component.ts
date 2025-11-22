import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { CardRequisitionStatusEnum } from 'src/app/shared/Entity/card-requisition-status-enum';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-debit-card-operations-request-history-details',
    templateUrl: './debit-card-operations-request-history-details.component.html',
    styleUrls: ['./debit-card-operations-request-history-details.component.css'],
    standalone: false
})
export class DebitCardOperationsRequestHistoryDetailsComponent
  implements OnInit
{
  cardRequistionDetailsInfo: any = null;
  showEditButton: boolean = false;
  customerSignaturePreview: string = '';
  electricBillImagePreview: string = '';
  officeIdImagePreview: string = '';
  nomineeNidFrontPreview: string = '';
  nomineeNidBackPreview: string = '';

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected alertService: AlertService,
    protected commonService: CommonService,
    private debitCardOperationService: DebitCardOpeartionsService
  ) {}

  ngOnInit() {
    this.getCardRequistionInfo();
  }

  setShowEditButton() {
    this.showEditButton =
      this.cardRequistionDetailsInfo?.cardRequisitionBasicInfo
        ?.cardRequisitionStatus == 'Rectification Required'
        ? true
        : false;
  }

  getCardRequistionInfo() {
    const id = this.activatedRoute.snapshot.params['id'];

    this.debitCardOperationService.getCardRequisitionDetails(id).subscribe({
      next: (res: any) => {
        if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
        this.cardRequistionDetailsInfo = res.data;
        this.addBaseUrlToAllImages(this.cardRequistionDetailsInfo);
        this.setShowEditButton();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  addBaseUrlToAllImages(cardRequistionDetailsInfo: any) {
    this.customerSignaturePreview =
      environment.imageBaseUrl +
      cardRequistionDetailsInfo.cardRequisitionDocument?.signature;
    this.officeIdImagePreview =
      environment.imageBaseUrl +
      cardRequistionDetailsInfo.cardRequisitionDocument?.officeIdImage;
    this.electricBillImagePreview =
      environment.imageBaseUrl +
      cardRequistionDetailsInfo.cardRequisitionDocument?.electricBillImage;
    this.nomineeNidFrontPreview =
      environment.imageBaseUrl +
      cardRequistionDetailsInfo.cardRequisitionNomineeInformation?.nidFront;
    this.nomineeNidBackPreview =
      environment.imageBaseUrl +
      cardRequistionDetailsInfo.cardRequisitionNomineeInformation?.nidBack;
  }
}
