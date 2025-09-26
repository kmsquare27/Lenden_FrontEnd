import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, min, of } from 'rxjs';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ICogConfig, CogFormEditPayload } from '../cog.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LimitConfigService } from '../../limit-configuration/limit-config.service';
import { CogService } from '../cog.service';
import { TransactionFeatureService } from '../../transaction/transaction-feature/transaction-feature.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

export function LeadingWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (value && typeof value === 'string' && value.trimLeft() !== value) {
      // Has leading whitespace
      return { leadingWhitespace: true };
    }
    // No leading whitespace or empty value
    return null;
  };
}
@Component({
    selector: 'app-cog-config-form',
    templateUrl: './cog-config-form.component.html',
    styleUrls: ['./cog-config-form.component.scss'],
    standalone: false
})
export class CogConfigFormComponent implements OnInit{

  cogConfigDetails: any;
  chargeForm: FormGroup|any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  sampleJson: any = '[\n{\n\"accountType\": \"GL\",\n\"account\": \"18\",\n\"transactionType\": \"C\",\n\"equation\": \"T*0+A*0+C*0+V*1\"\n},\n{\n\"accountType\": \"GL\",\n\"account\": \"17\",\n\"transactionType\": \"C\",\n\"equation\": \"T*0+A*0+C*1+V*0\"\n},\n{\n\"accountType\": \"GL\",\n\"account\": \"26\",\n\"transactionType\": \"C\",\n\"equation\": \"T*0+A*1+C*0+V*0\"\n},\n{\n\"accountType\": \"GL\",\n\"account\": \"15\",\n\"transactionType\": \"D\",\n\"equation\": \"T*1+A*0+C*0+V*0\"\n}\n]'

  selectorCodes: any[] = [];
  transactionFeatureName: any[] = [];
  transactionFeatureCode: any[] = [];
  userTypeDropDown: any[] = [];
  groupDropDown:any[] = [];
  transactionFeatures: any[]=[];
  data: any;
  isEditMode = false;
  cogDetails: ICogConfig | null = null;
  allType : any;
  isActive:boolean = true;
  // isDeleted:boolean = false;
  selectorFlag = [
    { value: 1, name: 'Percentage' },
    { value: 2, name: 'Flat' },
    { value: 3, name: 'Lower' },
    { value: 4, name: 'Higher' },
  ];

  userIdentity: any;


  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private cogService: CogService,
    private limitService: LimitConfigService,
    private tempRequestService: TempRequestService,
    private transactionFeatureService: TransactionFeatureService,
    private alertService: AlertService
    ) { }

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'] || null;
    this.userIdentity = id;
    if (id !== null) {
      this.isEditMode = true;
      this.getDetails(id);
    }
    this.initializeForm();
    this.fetchFeatureList();
    this.allTypes();
  }

  getselectorFlag(value: any) {
    return this.selectorFlag.find(el => el.value === value)?.name;
  }

  initializeForm() {
    this.chargeForm = this.fb.group({
      id:'',
      txnFeatureCode:['', Validators.required] ,
      txnFeatureName:['', Validators.required] ,
      providerIdentificationCode:['', [LeadingWhitespaceValidator()]] ,
      providerIdentificationName:['', [LeadingWhitespaceValidator()]] ,
      minAmount:['', Validators.required] ,
      maxAmount:['', Validators.required] ,
      feePercent:['', Validators.required] ,
      maxAmountInPercent:['', Validators.required] ,
      feeAmountFlat:['', Validators.required] ,
      selectorFlag:['', Validators.required] ,
      isActive:[true, Validators.required] ,
      isDeleted:[false] ,
      vat:['0.00'] ,
      rateCardJson:['', [Validators.required, LeadingWhitespaceValidator()]] ,
    });
  }

  fetchFeatureList() {
      this.cogService.getFeatureList().subscribe({
      next: (res: any) => {
        console.log(...res.body.data.data);
        
        const data = [...res.body.data.data];
        this.transactionFeatures = data.map((item: any) => ({ ...item, name: item.featureName }));
        // console.log(this.transactionFeatures);
      },
      error: (err) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  getDetails(id: any): void {
    this.cogService.detailsById(id)
      .subscribe({
        next: (res: any) => {
          const responseData = res.data;
 
          this.cogDetails = responseData;
 
          this.updateForm(this.cogDetails);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
  }

  allTypes(){
    this.cogService.getAllTypes().subscribe({
      next:(res:any) => {
        this.allType = res.data;
        this.allType = this.allType.map((item: any) => ({ ...item, name: item.description }));
        // console.log(this.allType);
        
      }
    })
  }


  updateForm(cogDetails: any) {
    this.chargeForm?.patchValue({
      id: cogDetails?.id,
      txnFeatureCode: cogDetails?.txnFeatureCode,
      txnFeatureName: cogDetails?.txnFeatureName,
      providerIdentificationCode: cogDetails?.providerIdentificationCode,
      providerIdentificationName: cogDetails?.providerIdentificationName,
      minAmount: cogDetails?.minAmount,
      maxAmount: cogDetails?.maxAmount,
      feePercent: cogDetails?.feePercent,
      maxAmountInPercent: cogDetails?.maxAmountInPercent,
      feeAmountFlat: cogDetails?.feeAmountFlat,
      selectorFlag: cogDetails?.selectorFlag,
      isActive: cogDetails?.isActive,
      // isDeleted: cogDetails?.isDeleted,
      vat: cogDetails?.vat,
      rateCardJson: cogDetails?.rateCardJson,
    });
  }

  setFeatureCode(data: any) {
    this.chargeForm.patchValue({
      txnFeatureCode: data.featureCode,
      txnFeatureName: data.featureName,
      // providerIdentificationCode: data.providerIdentificationCode,
      // providerIdentificationName: data.providerIdentificationName,
      // minAmount: data.minAmount,
      // maxAmount: data.maxAmount,
      // feePercent: data.feePercent,
      // maxAmountInPercent: data.maxAmountInPercent,
      // feeAmountFlat: data.feeAmountFlat,
      // selectorFlag: data.selectorFlag,
      // isActive: data.isActive,
      // isDeleted: data.isDeleted,
      // vat: data.vat,      
      // rateCardJson: data.rateCardJson,
    })
  }

  loadData() {
    this.previousData = {
      id: this.cogDetails?.id,
      txnFeatureCode: this.cogDetails?.txnFeatureCode,
      txnFeatureName: this.cogDetails?.txnFeatureName,
      providerIdentificationCode: this.cogDetails?.providerIdentificationCode,
      providerIdentificationName: this.cogDetails?.providerIdentificationName,
      minAmount: this.cogDetails?.minAmount,
      maxAmount: this.cogDetails?.maxAmount,
      feePercent: this.cogDetails?.feePercent,
      maxAmountInPercent: this.cogDetails?.maxAmountInPercent,
      feeAmountFlat: this.cogDetails?.feeAmountFlat,
      selectorFlag: this.getselectorFlag(this.cogDetails?.selectorFlag),
      isActive: this.cogDetails?.isActive,
      // isDeleted: this.cogDetails?.isDeleted? false : true,
      vat: this.cogDetails?.vat,
      rateCardJson: this.cogDetails?.rateCardJson,
    };

    this.updatedData = {
      id: this.chargeForm?.value.id,
      txnFeatureCode: this.chargeForm?.value.txnFeatureCode,
      txnFeatureName: this.chargeForm?.value.txnFeatureName,
      providerIdentificationCode: this.chargeForm?.value.providerIdentificationCode,
      providerIdentificationName: this.chargeForm?.value.providerIdentificationName,
      minAmount: this.chargeForm?.value.minAmount,
      maxAmount: this.chargeForm?.value.maxAmount,
      feePercent: this.chargeForm?.value.feePercent,
      maxAmountInPercent: this.chargeForm?.value.maxAmountInPercent,
      feeAmountFlat: this.chargeForm?.value.feeAmountFlat,
      selectorFlag: this.getselectorFlag(this.chargeForm?.value.selectorFlag),
      isActive: this.chargeForm?.value.isActive,
      // isDeleted: this.chargeForm?.value.isDeleted,
      vat: this.chargeForm?.value.vat,
      rateCardJson: this.chargeForm?.value.rateCardJson,
    };

    this.displayData = JSON.stringify(this.updatedData);
    
  }

  copyJson() {
    this.alertService.showSuccessMessage('Successfully Copied JSON Data', 'Success')
  }


  create() {
    this.cogService.validation(this.chargeForm?.value).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.makeRequest();
        }else {
          this.router.navigate(['/admin/cog/cog-config', 'create'])
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
      },
      error: (err: any) => {
        this.router.navigate(['/admin/cog/cog-config', 'create'])
        // this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  makeRequest() {
  this.loadData();
  this.remarksDetails = "New COG Config has been created";
  this.cogService.create(this.chargeForm?.value, this.displayData, this.remarksDetails).subscribe({
    next: (res: any) => {  
      if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
        this.alertService.showSuccessMessage();      
        // this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        this.router.navigate(['/admin/cog/cog-config'])
      }else {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
      }
    },
    error: (err: any) => {
      // this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
    }
  })
}

  update() {
    const formData = new ICogConfig();
 
    formData.id = this.chargeForm?.value.id|| this.cogConfigDetails?.id;
    formData.txnFeatureCode = this.chargeForm?.get('txnFeatureCode')?.value || this.cogConfigDetails?.txnFeatureCode;
    formData.txnFeatureName = this.chargeForm?.get('txnFeatureName')?.value || this.cogConfigDetails?.txnFeatureName;
    formData.providerIdentificationCode = this.chargeForm?.get('providerIdentificationCode')?.value || this.cogConfigDetails?.providerIdentificationCode;
    formData.providerIdentificationName = this.chargeForm?.get('providerIdentificationName')?.value || this.cogConfigDetails?.providerIdentificationName;
    formData.minAmount = this.chargeForm?.get('minAmount')?.value || this.cogConfigDetails?.minAmount;
    formData.maxAmount = this.chargeForm?.get('maxAmount')?.value || this.cogConfigDetails?.maxAmount;
    formData.feePercent = this.chargeForm?.get('feePercent')?.value || this.cogConfigDetails?.feePercent;
    formData.maxAmountInPercent = this.chargeForm?.get('maxAmountInPercent')?.value || this.cogConfigDetails?.maxAmountInPercent;
    formData.feeAmountFlat = this.chargeForm?.get('feeAmountFlat')?.value || this.cogConfigDetails?.feeAmountFlat;
    formData.selectorFlag = this.chargeForm?.get('selectorFlag')?.value || this.cogConfigDetails?.selectorFlag;
    formData.isActive = this.chargeForm?.get('isActive')?.value;
    formData.isDeleted = this.chargeForm?.get('isDeleted')?.value || false;
    formData.vat = this.chargeForm?.get('vat')?.value || this.cogConfigDetails?.vat;
    formData.rateCardJson = this.chargeForm?.get('rateCardJson')?.value;
 
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);
    
    if (this.remarksDetails?.startsWith('F')) {
      this.cogService.validation(formData).subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.updateRequest(formData);
          }else {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.router.navigate(['/admin/cog/cog-config/edit', `${this.userIdentity}`])
          }
        },
        error: (err: any) => {
          this.router.navigate(['/admin/cog/cog-config/edit', `${this.userIdentity}`])
        }
      })
  }else {
    this.alertService.showCommonAlertMessage("You haven't made any changes");
  }
  }

  updateRequest(formData: any) {
    this.cogService.update(formData, this.displayData, this.remarksDetails).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        this.router.navigate(['/admin/cog/cog-config']);
      },
      error: (err: any) => {
        // this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  // submit() {
  //   if (this.chargeForm?.valid) {
  //     console.log(this.chargeForm?.value);
      
  //     if (this.isEditMode) {
  //       this.cogService.update(this.chargeForm?.value , this.displayData,this.remarksDetails).subscribe(
  //         (res) => {
  //           console.log(res);
            
  //           if(res?.responseCode?.startsWith('S')) {
  //             this.router.navigate(['/admin', 'cog']);
  //             this.alertService.showSuccessMessage(res.responseMessage, res.responseCode);
  //           }
  //           else{
  //             this.router.navigate(['/admin', 'cog']);
  //             this.alertService.showAlertMessage(res?.responseMessage, res.responseCode);
  //           }

  //         },
  //         (err) => {
  //           // Handle error
  //           // console.error('Error updating money request', err);
  //           this.alertService.showAlertMessage(err.error.responseMessage, err.error.responseCode)
  //         }
  //       );
  //     }
  //     else{
  //       this.cogService.create(this.chargeForm?.value, this.displayData, this.remarksDetails).subscribe(
  //         (res) => {
  //           // Handle success response
  //           console.log('Money request submitted successfully', res);
  //           if(res.responseCode.startsWith('S')) {
  //             this.router.navigate(['/admin', 'cog']);
  //             this.alertService.showSuccessMessage(res.responseMessage);
  //           }
  //           else{
              
  //             this.alertService.showAlertMessage(res.responseMessage, res.responseCode);
  //           }

  //         },
  //         (err) => {
  //           // Handle error
  //           console.error('Error submitting money request', err);
  //           this.alertService.showAlertMessage(err.error.responseMessage, err.error.responseCode)
  //         }
  //       );
  //     }
  //   }
  // }
}
