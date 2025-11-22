import { TempRequestService } from './../../../../core/services/temp-request.service';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { finalize, Observable } from 'rxjs';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantService } from '../../merchant.service';
import { IMerchantRegistered } from '../merchant-registered.model';
import { MerchantRateCardService } from 'src/app/admin/merchant-rate-card/merchant-rate-card.service';
import { IMerchantRateCardFilter } from 'src/app/admin/merchant-rate-card/merchant-rate-card.model';
import { MerchantGroupService } from 'src/app/admin/merchant-group/merchant-group.service';
import { IMerchantGroupFilter } from 'src/app/admin/merchant-group/merchant-group.model';
// import { Validators } from 'ngx-editor';

@Component({
    selector: 'app-merchant-registered-form',
    templateUrl: './merchant-registered-form.component.html',
    styleUrls: ['./merchant-registered-form.component.scss'],
    standalone: false
})
export class MerchantRegisteredFormComponent implements OnInit {
  userIdentity: string | any;
  editForm: FormGroup | any;
  editFormOfBusiness: FormGroup | any;
  merchantDetails: IMerchantRegistered | any = null;
  merchantDetailsData: any;
  checkerMakerStatus = [
    { value: 0, name: 'Reinitiate' },
    { value: 1, name: 'Initiate' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  businessTypeList: any;
  businessSubTypeList: any;
  nullType: any = '';

  eKYCStatus = [
    { value: 1, name: 'Basic' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];
  occupations = [];
  salarySources = [];
  genders = [];
  approximateSalaries = [];
  isSaving = false;
  rateCardList: any = [];
  groupList: any = [];
  accountStatus: any = [
    { code: 1, name: 'Active' },
    { code: 5, name: 'Account Closed' },
    { code: 3, name: 'Account Restricted' },
  ];
  currentStatus: any;
  currentAccountStatus: any;
  signatoryHierarchyLevels: any[] = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  previousDataOfBusiness: any;
  updatedDataOfBusiness: any;
  displayDataOfBusiness: any;
  remarksDetailsOfBusiness: any;

  payloadOfBusiness: any;
  showSubTypes: boolean = false;

  openSettlementManualfeild: boolean = false;
  settlementValue: number = -1;
  disableSubmitButton: boolean = false;

  settlementModeList = [
    { key: 'Auto', value: -1 },
    { key: 'Manual', value: -2 },
  ];

  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected commonService: CommonService,
    private merchantService: MerchantService,
    private merchantGroupService: MerchantGroupService,
    private merchantRateCardService: MerchantRateCardService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.getPersonalInfo();
    this.getGroupList();
    this.getRateCardList();
    this.getAccountStatusList();
    this.getBusinessType();
    this.editForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      displayName: [''],
      merchantLegalName: [''],
      merchantCategoryCode: [''],
      merchantCategoryDescription: [''],
      accountStatus: [''],
      merchantGroup: [''],
      merchantCode: [''],
      merchantName: ['', Validators.required],
      organizationName: [''],
      merchantAddress: [''],
      businessName: [''],
      typeOfBusiness: [''],
      businessCategory: [''],
      state: [''],
      district: [''],
      thana: [''],
      postalCode: [''],
      postOffice: [''],
      businessEmail: [''],
      contactNo: [''],
      incomeSource: ['', Validators.required],
      monthlyIncome: ['', Validators.required],
      rateCardId: ['', Validators.required],
      groupId: [''],
      merchantUserHierarchyRange: [''],
      settlementInDays: [''],
      manualSettlementValue: ['', this.notNullValidator],
    });

    this.editFormOfBusiness = this.fb.group({
      userIdentity: [''],
      businessName: [''],
      typeOfBusiness: [''],
      subTypeOfBusiness: [''],
      businessAddress: [''],
      tradeLicence: [''],
      tinNumber: [''],
      binNumber: [''],
      bankAccountNo: [''],
      bankAccountName: [''],
      bankName: [''],
      bankBranchName: [''],
      routingNumber: [''],
      contactType: [''],
      nameContactPerson: [''],
      numberContactPerson: [''],
      emailContactPerson: [''],
      addressContactPerson: [''],
      nidContactPerson: [''],
    });

    this.getMerchantDetails();
  }

  getBusinessType() {
    this.merchantService.businessTypeList().subscribe({
      next: (res: any) => {
        this.businessTypeList = [...res.body.data];
        const temp = this.getBusinessTypeCode(
          this.merchantDetails?.businessInformationResponse?.typeOfBusiness
        );
        this.getBusinessSubTypes(temp);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getBusinessSubTypes(data: any) {
    this.merchantService.businessSubTypeList(data).subscribe({
      next: (res: any) => {
        this.businessSubTypeList = [...res.body.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  notNullValidator(control: AbstractControl): { [key: string]: any } | null {
    const value = control.value;
    const valueType = typeof value;
    if (value === null) {
      return { notNull: true };
    } else if (value < 1 && valueType == 'number') {
      return { negativeValue: true, message: 'Value must be 0 or greater' };
    }

    return null;
  }
  setInitialSettlementValue() {
    if (
      this.merchantDetails &&
      this.merchantDetails?.settlementInDays !== null
    ) {
      if (this.merchantDetails.settlementInDays === -1) {
        this.editForm.patchValue({
          settlementInDays: -1,
        });
      } else if (this.merchantDetails.settlementInDays !== -1) {
        this.openSettlementManualfeild = true;
        this.settlementModeList[1].value =
          this.merchantDetails.settlementInDays;
        this.editForm.patchValue({
          manualSettlementValue: this.merchantDetails.settlementInDays,
        });
      }
    }
  }

  settlementModeChange() {
    this.settlementValue = this.editForm.get('settlementInDays').value;
    if (this.settlementValue === -1) {
      this.openSettlementManualfeild = false;
    } else {
      this.openSettlementManualfeild = true;
      if (this.editForm.value?.manualSettlementValue === '')
        this.disableSubmitButton = true;
    }
  }
  settlementModeValueChange() {
    let value = this.editForm.get('manualSettlementValue').value;
    if (value === null) {
      this.disableSubmitButton = true;
    } else this.disableSubmitButton = false;
  }

  getRateCardList() {
    const model = new IMerchantRateCardFilter(0, -1);
    this.merchantRateCardService.query(model).subscribe({
      next: (res: any) => {
        this.rateCardList = [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }
  getAccountStatusList() {
    this.commonService.accountStatusList().subscribe({
      next: (res: any) => {
        this.accountStatus = [...res.body.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getPersonalInfo() {
    this.commonService.personalInfo().subscribe({
      next: (res: any) => {
        const personalInfo = res.body.data;
        this.occupations = personalInfo.occupations;
        this.salarySources = personalInfo.salarySources;
        this.genders = personalInfo.genders;
        this.approximateSalaries = personalInfo.approximateSalary;
        if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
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

  getOccupation(val: any) {
    const arr = this.occupations as any[];
    return arr.find((el: any) => el.value === val)?.key;
  }
  getApproximateSalary(value: any) {
    const arr = this.approximateSalaries as any[];
    return arr.find((el: any) => el.value === value)?.key;
  }
  getSalarySource(value: any) {
    const arr = this.salarySources as any[];
    return arr.find((el: any) => el.value === value)?.key;
  }

  getGroupList() {
    const qModel = new IMerchantGroupFilter(0, 100000);
    this.merchantGroupService.query(qModel).subscribe({
      next: (res: any) => {
        this.groupList = res.body.data.data;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getMerchantDetails() {
    this.userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.findMerchantRegistered(this.userIdentity).subscribe({
      next: (res: any) => {
        this.merchantDetails = res.body.data;
        this.editForm.patchValue(this.merchantDetails);
        this.merchantDetails.userIdentity = this.merchantDetails?.walletNo;
        if (this.merchantDetails?.businessInformationResponse?.typeOfBusiness) {
          this.showSubTypes = true;
          this.getBusinessType();
        }
        this.updateFormValue();
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
        this.setInitialSettlementValue();
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  onParentTypeChange(event: any) {
    if (this.editFormOfBusiness?.value?.typeOfBusiness) {
      this.showSubTypes = true;
      this.getBusinessSubTypes(
        this.getBusinessTypeCode(this.editFormOfBusiness?.value.typeOfBusiness)
      );
    } else {
      this.showSubTypes = false;
    }
  }

  makeSubTypeToFalse() {
    this.showSubTypes = false;
  }

  getBusinessTypeCode(data: any) {
    const value = this.businessTypeList.find(
      (el: any) => el?.name === data
    )?.code;
    return value;
  }

  updateFormValue() {
    this.editFormOfBusiness.patchValue({
      userIdentity: this.merchantDetails?.walletNo,
      businessName:
        this.merchantDetails?.businessInformationResponse?.businessName,
      typeOfBusiness:
        this.merchantDetails?.businessInformationResponse?.typeOfBusiness,
      subTypeOfBusiness:
        this.merchantDetails?.businessInformationResponse?.subTypeOfBusiness,
      businessAddress:
        this.merchantDetails?.businessInformationResponse?.businessAddress,
      tradeLicence:
        this.merchantDetails?.businessInformationResponse?.tradeLicence,
      tinNumber: this.merchantDetails?.businessInformationResponse?.tinnumber,
      binNumber: this.merchantDetails?.businessInformationResponse?.binnumber,
      bankAccountNo:
        this.merchantDetails?.businessInformationResponse?.bankAccountNo,
      bankAccountName:
        this.merchantDetails?.businessInformationResponse?.bankAccountName,
      bankName: this.merchantDetails?.businessInformationResponse?.bankName,
      bankBranchName:
        this.merchantDetails?.businessInformationResponse?.bankBranchName,
      routingNumber:
        this.merchantDetails?.businessInformationResponse?.routingNumber,
      contactType: this.merchantDetails?.pointOfContactResponse?.contactType,
      nameContactPerson:
        this.merchantDetails?.pointOfContactResponse?.nameContactPerson,
      numberContactPerson:
        this.merchantDetails?.pointOfContactResponse?.numberContactPerson,
      emailContactPerson:
        this.merchantDetails?.pointOfContactResponse?.emailContactPerson,
      addressContactPerson:
        this.merchantDetails?.pointOfContactResponse?.addressContactPerson,
      nidContactPerson:
        this.merchantDetails?.pointOfContactResponse?.nidContactPerson,
    });
  }

  getCheckerMakerStatus(value: any) {
    return this.checkerMakerStatus.find((el) => el.value === value)?.name;
  }

  getEKYCStatus(value: any) {
    return this.eKYCStatus.find((el) => el.value === value)?.name;
  }

  getGroupName(groupCode: any) {
    return this.groupList.find((el: any) => el.groupCode === groupCode)
      ?.groupName;
  }

  getRateCardName(id: any) {
    return this.rateCardList.find((el: any) => el.id === id)?.name;
  }

  getAccountStatus(code: any) {
    return this.accountStatus.find((el: any) => el.code === code)?.name;
  }

  loadData() {
    this.previousData = {
      merchantName: this.merchantDetails?.merchantName,
      incomeSource: this.getSalarySource(this.merchantDetails?.incomeSource),
      monthlyIncome: this.getApproximateSalary(
        this.merchantDetails?.monthlyIncome
      ),
      rateCard: this.getRateCardName(this.merchantDetails?.rateCardId),
      group: this.getGroupName(this.merchantDetails?.groupId),
      accountStatus: this.getAccountStatus(this.merchantDetails?.accountStatus),
      signatoryHierarchyLevel: this.merchantDetails?.merchantUserHierarchyRange,
      settlementInDays:
        this.merchantDetails?.settlementInDays === -1
          ? 'Auto'
          : this.merchantDetails?.settlementInDays,
    };

    this.updatedData = {
      merchantName: this.editForm?.value.merchantName,
      incomeSource: this.getSalarySource(this.editForm?.value.incomeSource),
      monthlyIncome: this.getApproximateSalary(
        this.editForm?.value.monthlyIncome
      ),
      rateCard: this.getRateCardName(this.editForm?.value.rateCardId),
      group: this.getGroupName(this.editForm?.value.groupId),
      accountStatus: this.getAccountStatus(this.editForm?.value.accountStatus),
      signatoryHierarchyLevel: this.editForm?.value.merchantUserHierarchyRange,
      settlementInDays:
        this.editForm?.value.settlementInDays === -1
          ? 'Auto'
          : this.editForm?.value.settlementInDays,
    };
  }

  submit(): void {
    if (this.editForm.value?.settlementInDays !== -1) {
      this.editForm.value.settlementInDays =
        this.editForm.value?.manualSettlementValue;
    }

    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    if (this.remarksDetails.startsWith('F')) {
      this.isSaving = true;
      this.subscribeToSaveResponse(
        this.merchantService.editRegisteredMerchant(
          this.editForm.value,
          this.userIdentity,
          this.displayData,
          this.remarksDetails
        )
      );
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }

  getContactType(data: any) {
    if (data == 1) return 'Owner';
    else if (data == 2) return 'Representative';
    else return '';
  }

  loadDataOfBusiness() {
    this.previousDataOfBusiness = {
      userIdentity: this.merchantDetails?.walletNo,
      businessName:
        this.merchantDetails?.businessInformationResponse?.businessName,
      typeOfBusiness:
        this.merchantDetails?.businessInformationResponse?.typeOfBusiness,
      subTypeOfBusiness:
        this.merchantDetails?.businessInformationResponse?.subTypeOfBusiness,
      businessAddress:
        this.merchantDetails?.businessInformationResponse?.businessAddress,
      tradeLicence:
        this.merchantDetails?.businessInformationResponse?.tradeLicence,
      tinNumber: this.merchantDetails?.businessInformationResponse?.tinNumber,
      binNumber: this.merchantDetails?.businessInformationResponse?.binNumber,
      bankAccountNo:
        this.merchantDetails?.businessInformationResponse?.bankAccountNo,
      bankAccountName:
        this.merchantDetails?.businessInformationResponse?.bankAccountName,
      bankName: this.merchantDetails?.businessInformationResponse?.bankName,
      bankBranchName:
        this.merchantDetails?.businessInformationResponse?.bankBranchName,
      routingNumber:
        this.merchantDetails?.businessInformationResponse?.routingNumber,
      contactType: this.getContactType(
        this.merchantDetails?.pointOfContactResponse?.contactType
      ),
      nameContactPerson:
        this.merchantDetails?.pointOfContactResponse?.nameContactPerson,
      numberContactPerson:
        this.merchantDetails?.pointOfContactResponse?.numberContactPerson,
      emailContactPerson:
        this.merchantDetails?.pointOfContactResponse?.emailContactPerson,
      addressContactPerson:
        this.merchantDetails?.pointOfContactResponse?.addressContactPerson,
      nidContactPerson:
        this.merchantDetails?.pointOfContactResponse?.nidContactPerson,
    };

    this.updatedDataOfBusiness = {
      userIdentity: this.editFormOfBusiness?.value.userIdentity,
      businessName: this.editFormOfBusiness?.value.businessName,
      typeOfBusiness: this.editFormOfBusiness?.value.typeOfBusiness,
      subTypeOfBusiness: this.editFormOfBusiness?.value.subTypeOfBusiness,
      businessAddress: this.editFormOfBusiness?.value.businessAddress,
      tradeLicence: this.editFormOfBusiness?.value.tradeLicence,
      tinNumber: this.editFormOfBusiness?.value.tinnumber,
      binNumber: this.editFormOfBusiness?.value.binnumber,
      bankAccountNo: this.editFormOfBusiness?.value.bankAccountNo,
      bankAccountName: this.editFormOfBusiness.value.bankAccountName,
      bankName: this.editFormOfBusiness?.value.bankName,
      bankBranchName: this.editFormOfBusiness?.value.bankBranchName,
      routingNumber: this.editFormOfBusiness?.value.routingNumber,
      contactType: this.getContactType(
        this.editFormOfBusiness?.value.contactType
      ),
      nameContactPerson: this.editFormOfBusiness?.value.nameContactPerson,
      numberContactPerson: this.editFormOfBusiness?.value.numberContactPerson,
      emailContactPerson: this.editFormOfBusiness?.value.emailContactPerson,
      addressContactPerson: this.editFormOfBusiness?.value.addressContactPerson,
      nidContactPerson: this.editFormOfBusiness?.value.nidContactPerson,
    };
  }

  loadPayload() {
    return {
      userIdentity: this.editFormOfBusiness?.value.userIdentity,

      businessInformationRequest: {
        businessName: this.editFormOfBusiness?.value.businessName,
        typeOfBusiness: this.editFormOfBusiness?.value?.typeOfBusiness,
        subTypeOfBusiness: this.editFormOfBusiness?.value?.subTypeOfBusiness,
        businessAddress: this.editFormOfBusiness?.value.businessAddress,
        tradeLicence: this.editFormOfBusiness?.value.tradeLicence,
        tinNumber: this.editFormOfBusiness?.value.tinNumber,
        binNumber: this.editFormOfBusiness?.value.binNumber,
        bankAccountNo: this.editFormOfBusiness?.value.bankAccountNo,
        bankAccountName: this.editFormOfBusiness?.value.bankAccountName,
        bankName: this.editFormOfBusiness?.value.bankName,
        bankBranchName: this.editFormOfBusiness?.value.bankBranchName,
        routingNumber: this.editFormOfBusiness?.value.routingNumber,
      },
      pointOfContactRequest: {
        contactType: this.editFormOfBusiness?.value.contactType,
        nameContactPerson: this.editFormOfBusiness?.value.nameContactPerson,
        numberContactPerson: this.editFormOfBusiness?.value.numberContactPerson,
        emailContactPerson: this.editFormOfBusiness?.value.emailContactPerson,
        addressContactPerson:
          this.editFormOfBusiness?.value.addressContactPerson,
        nidContactPerson: this.editFormOfBusiness?.value.nidContactPerson,
      },
    };
  }

  updateBusinessInformation(): void {
    this.loadDataOfBusiness();
    this.displayDataOfBusiness = JSON.stringify(this.updatedDataOfBusiness);
    this.remarksDetailsOfBusiness = this.tempRequestService.compareChanges(
      this.previousDataOfBusiness,
      this.updatedDataOfBusiness
    );

    if (this.remarksDetailsOfBusiness.startsWith('F')) {
      this.isSaving = true;
      this.subscribeToSaveResponse(
        this.merchantService.editBusinessInformation(
          this.loadPayload(),
          this.displayDataOfBusiness,
          this.remarksDetailsOfBusiness
        )
      );
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }

  protected subscribeToSaveResponse(result: Observable<any>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: (res: any) =>
        this.onSaveSuccess(res.body.responseMessage, res.body.responseCode),
      error: (err) =>
        this.onSaveError(err.error.responseMessage, err.error.responseCode),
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
