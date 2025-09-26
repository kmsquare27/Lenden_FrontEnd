import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IMerchantRegistered, IMerchantRequest } from '../../merchant/merchant-registered/merchant-registered.model';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { BankManagementService } from '../../bank-management/bank-management.service';
import { MerchantRateCardService } from '../../merchant-rate-card/merchant-rate-card.service';
import { MerchantService } from '../../merchant/merchant.service';
import { CustomerCareManagmentService } from '../customer-care-managment.service';
import { IMerchantRateCardFilter } from '../../merchant-rate-card/merchant-rate-card.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { ILinkedBankFilter } from '../../bank-management/bank-management.models';

@Component({
    selector: 'app-merchant-reset-pin',
    templateUrl: './merchant-reset-pin.component.html',
    styleUrls: ['./merchant-reset-pin.component.scss'],
    standalone: false
})
export class MerchantResetPinComponent implements OnInit {
  merchantDetails: IMerchantRegistered | any = null;
  merchantReqDetails: IMerchantRequest | any = null;
  statusForm: FormGroup | any;

  userIdentity: any;
  rateCardList: any;
  userLinkedBankList: any[] = [];


  checkerMakerStatus = [
    { value: 0, name: 'Reinitiate' },
    { value: 1, name: 'Initiate' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  eKYCStatus = [
    { value: 1, name: 'Basic' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];
  occupations = [];
  salarySources = [];
  genders = [];
  approximateSalaries = [];
  searchingForm: FormGroup = this.fb.group({
    userIdentity: [null],
  });
  constructor(
    private fb: FormBuilder,
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected commonService: CommonService,
    private bankService: BankManagementService,
    private customerCareService: CustomerCareManagmentService
  ) { }

  ngOnInit() {
  }

  onSearch() {
    this.userIdentity = this.searchingForm.value.userIdentity;
    this.customerCareService.findMerchantRegistered(this.userIdentity)
      .subscribe({
        next: (res: any) => {
          this.merchantDetails = res.body.data;
          console.log(this.merchantDetails);
          // this.getLinkedBankList();
          this.getMerchantDetails();
          if (res.body.responseCode == ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });

  }

  getMerchantDetails() {
    // this.userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.customerCareService.findMerchantRegistered(this.userIdentity)
      .subscribe({
        next: (res: any) => {
          this.merchantDetails = res.body.data;
          console.log(this.merchantDetails);
          this.getLinkedBankList();
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });

  }

  getLinkedBankList() {
    const queryModel: ILinkedBankFilter = new ILinkedBankFilter(0, -1);
    queryModel.userIdentity = this.userIdentity;
    queryModel.userType = 2;
    this.bankService.getLinkedBankList(queryModel).subscribe({
      next: (res: any) => {
        console.log(res.data);
        this.userLinkedBankList = [...res.data.data]
        // this.getRateCardList();
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  getRateCardList() {
    const model = new IMerchantRateCardFilter(0, -1);
    this.customerCareService.query(model)
      .subscribe({
        next: (res: any) => {
          this.rateCardList = [...res.body.data.data];
          this.getPersonalInfo();
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  getPersonalInfo() {
    this.commonService.personalInfo()
      .subscribe({
        next: (res: any) => {
          console.log(res);
          const personalInfo = res.body.data;
          this.occupations = personalInfo.occupations;
          this.salarySources = personalInfo.salarySources;
          this.genders = personalInfo.genders;
          this.approximateSalaries = personalInfo.approximateSalary;
          if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });

  }

  getRateCard(value: any) {
    return this.rateCardList.find((el: any) => el.id === value)?.name || '';
  }

  getOccupation(val: any) {
    const arr = this.occupations as any[];
    return arr.find((el: any) => el.value === val)?.key || '';
  }

  getApproximateSalary(value: any) {
    const arr = this.approximateSalaries as any[];
    return arr.find((el: any) => el.value === value)?.key || '';
  }

  getSalarySource(value: any) {
    const arr = this.salarySources as any[];
    return arr.find((el: any) => el.value === value)?.key || '';
  }

  getGender(value: any) {
    const arr = this.genders as any[];
    return arr.find((el: any) => el.value === value)?.key || '';
  }

  getCheckerMakerStatus(value: any) {
    return this.checkerMakerStatus.find(el => el.value === value)?.name || '';
  }

  getEKYCStatus(value: any) {
    return this.eKYCStatus.find(el => el.value === value)?.name || '';
  }


}
