import { Component, OnInit } from '@angular/core';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators, NgModel } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { FileService } from 'src/app/core/services/file.service';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { IPayment } from '../payment.model';
import { PaymentService } from '../payment-service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantService } from '../../merchant/merchant.service';
import { IMerchantRegisteredFilter } from '../../merchant/merchant-registered/merchant-registered.model';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';


@Component({
    selector: 'app-payment-form',
    templateUrl: './payment-form.component.html',
    styleUrls: ['./payment-form.component.scss'],
    standalone: false
})
export class PaymentFormComponent implements OnInit {
  formArray: FormArray | any = new FormArray([]);
  CategoryList: any[] = []
  billerDetails: IPayment | any;
  billerForm: FormGroup | any;
  billerFeatureCodeValue: string = '';
  billerAggregatorCodeValue: string = '';
  groupDropDown: any[] = [];
  userTypeDropDown: any[] = [];
  isImageUploaded: boolean = false; 
  isEditMode = false;
  image: any;
  items: FormArray | any;
  merchantList: any = [];
  selectedBillerType: any;
  value:any;
  fieldTypes = [
    { fieldName: 'Decimal', fieldCode: 1 },
    { fieldName: 'Text', fieldCode: 2 },
    { fieldName: 'Radio', fieldCode: 3 },
    { fieldName: 'Multi Select', fieldCode: 4 },
    { fieldName: 'Select', fieldCode: 5 },
  ];
  aggregators: any = [
    { aggregatorName: 'Ek Pay', aggregatorCode: '101' },
    { aggregatorName: 'SSL WIRELESS', aggregatorCode: '102' },
  ];
  formTypes: any = [
    { name: 'Initiation Request', value: 1 },
    { name: 'Bill Payment Request', value: 2 },
  ];
  billerType: any = [
    { name: 'Merchant Based', value: 'merchant_based' },
    { name: 'Aggregator Based', value: 'aggregator_based' },
  ];
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  billerCode: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private fileService: FileService,
    private chargeService: ChargeService,
    private commonService: CommonService,
    private paymentService: PaymentService,
    private tempRequestService: TempRequestService,    
    private merchantService: MerchantService,
    private domSanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    this.getDropDown();
    this.billerCode = this.activatedRoute?.snapshot?.params['billerCode'];
    if (this.billerCode) {
      console.log(this.billerCode);
      this.initiateForm();
      this.getBillerDetails(this.billerCode);
    }
    else {
      this.initiateForm();
    }

    this.getRegisteredMerchantList();

    this.billerForm.get('billerCode').valueChanges.subscribe((billerCode:string) => {
      this.billerForm.get('billerFeatureCode').setValue(billerCode);
    });

    // this.billerForm.get('infoCheckRequired').valueChanges.subscribe((value: boolean) => {
    //   const infoCheckEndpointControl = this.billerForm.get('infoCheckEndpoint');
    //   if (value) {
    //     infoCheckEndpointControl.enable();
    //   } else {
    //     infoCheckEndpointControl.disable();
    //   }
    // });
    // this.billerForm.get('billerPaymentRequired').valueChanges.subscribe((value: boolean) => {
    //   const billerPaymentEndpointControl = this.billerForm.get('billerPaymentEndpoint');
    //   if (value) {
    //     billerPaymentEndpointControl.enable();
    //   } else {
    //     billerPaymentEndpointControl.disable();
    //   }
    // });
    // this.billerForm.get('paymentStatusRequired').valueChanges.subscribe((value: boolean) => {
    //   const paymentStatusEndpointControl = this.billerForm.get('paymentStatusEndpoint');
    //   if (value) {
    //     paymentStatusEndpointControl.enable();
    //   } else {
    //     paymentStatusEndpointControl.disable();
    //   }
    // });
    // this.billerForm.get('externalNotificationRequired').valueChanges.subscribe((value: boolean) => {
    //   const externalNotificationEndpointControl = this.billerForm.get('externalNotificationEndpoint');
    //   if (value) {
    //     externalNotificationEndpointControl.enable();
    //   } else {
    //     externalNotificationEndpointControl.disable();
    //   }
    // });

  }

  onBillerTypeChange() {
    this.selectedBillerType = this.billerForm.get('billerType').value;
    console.log('Selected Biller Type:', this.selectedBillerType);
  }

  protected getRegisteredMerchantList() {
    const merchantQueryModel = new IMerchantRegisteredFilter(0, -1);
    this.merchantService.merchantRegQuery(merchantQueryModel)
      .subscribe({
        next: (res: any) => {
          this.merchantList = [...res.data.data];
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      });
  }

  getDropDown() {
    forkJoin({
      CategoryList: this.paymentService.getBillerCategoryDropDown().pipe(catchError(error => of(error))),
      aggregators: this.commonService.aggregatorList().pipe(catchError(error => of(error))),
      fieldTypes: this.commonService.fieldTypeList().pipe(catchError(error => of(error))),
      // userType: this.chargeService.getUserTypeDropDown().pipe(catchError(error => of(error))),
      // groups: this.chargeService.getGroupListDrowpDown().pipe(catchError(error => of(error))),
    }).subscribe({
      next: (res: any) => {
        console.log(res);
        
        this.CategoryList = [...res.CategoryList.data];
        this.aggregators = [...res.aggregators.body.data];
        this.fieldTypes = [...res.fieldTypes.body.data];
        // this.userTypeDropDown = [...res.userType.data];
        // this.groupDropDown = [...res.groups.data];
      },
      error: (err: any) => {

      }
    })
  }

  getBillerDetails(billerCode: any) {
    this.paymentService.getBillerDetails(billerCode).subscribe({
      next: (res: any) => {
        this.billerDetails = res.data;
        console.log(this.billerDetails);
        
        this.billerForm.patchValue(this.billerDetails)
        if (this.billerDetails.dynamicBillingFields.length > 0) {
          // console.log(this.billerDetails.dynamicBillingFields.length);

          this.items = this.billerForm.get('dynamicBillingFields') as FormArray;
          // console.log(this.items);

          this.billerDetails.dynamicBillingFields.forEach((field: any) => {
            this.items.push(
              this.fb.group({
                id: field.id || null,
                featureCode: field.featureCode || '',
                billerType: field.billerType || '',
                aggregatorCode: this.getAggregatorName(field.aggregatorCode )|| null,
                formType: field.formType || '',
                fieldType: field.fieldType.toString() || '',
                validationRegex: field.validationRegex==null?'' : field.validationRegex ,
                fieldName: field.fieldName || '',
                fieldLabel: field.fieldLabel || '',
                datasource: field.datasource || null,
                placeholder: field.placeholder || "",
                status: field.status || '',
                displayText: field.displayText || null,
                defaultValue: field.defaultValue || "",
                displayOrder: field.displayOrder || 0,
                isRequired: field.isRequired || false,
                isUnique: field.isUnique || false,
                isHidden: field.isHidden || false,
                isSavable: field.isSavable || false,
                isReadable: field.isReadable || false,
                fieldValue: field.fieldValue || '',
                
              })
            );
          });
          console.log(this.items);
        }
      },
      error: (err: any) => {
        console.log(err);
      }
    })
  }

  initiateForm() {
    this.billerForm = new FormGroup({
      // id: new FormControl(this.billerDetails?.id ?? null),
      billerCode: new FormControl(this.billerDetails?.billerCode ?? null, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      billerName: new FormControl(this.billerDetails?.billerName ?? null, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      billerIcon: new FormControl(this.billerDetails?.billerIcon, [Validators.required]),
      billerType: new FormControl(this.billerDetails?.billerType ?? null, [Validators.required]),
      // merchantIdentity: new FormControl(this.billerDetails?.merchantIdentity ?? null),
      aggregatorCode: new FormControl(this.billerDetails?.aggregatorCode || null),
      billerFeatureCode: new FormControl(this.billerDetails?.billerFeatureCode ?? null),
      billerCategoryCode: new FormControl(this.billerDetails?.billerCategoryCode ?? null, [Validators.required]),
      billerIdentity: new FormControl(this.billerDetails?.billerIdentity ?? null, [Validators.required]),
      // infoCheckRequired: new FormControl(this.billerDetails?.infoCheckRequired ?? true),
      infoCheckEndpoint: new FormControl(this.billerDetails?.infoCheckEndpoint ?? null),
      // billerPaymentRequired: new FormControl(this.billerDetails?.billerPaymentRequired ?? true),
      makePaymentEndpoint: new FormControl(this.billerDetails?.makePaymentEndpoint ?? null),
      // paymentStatusRequired: new FormControl(this.billerDetails?.paymentStatusRequired ?? true),
      paymentStatusEndpoint: new FormControl(this.billerDetails?.paymentStatusEndpoint ?? null),
      // externalNotificationRequired: new FormControl(this.billerDetails?.externalNotificationRequired ?? true),
      loadInfoEndpoint: new FormControl(this.billerDetails?.loadInfoEndpoint ?? null),
      tutorialLink: new FormControl(this.billerDetails?.tutorialLink ?? null),
      sortingOrder: new FormControl(this.billerDetails?.sortingOrder ?? null),
      isActive: new FormControl(this.billerDetails?.isActive ?? true),
      dynamicBillingFields: new FormArray([]),
      fileSource: new FormControl(null),
    })
  }

  createItem(): FormGroup {
    return this.fb.group({
      featureCode: new FormControl(null),
      aggregatorCode: new FormControl(this.billerForm.value.aggregatorCode || null),
      formType: new FormControl(null, [Validators.required]),
      fieldType: new FormControl(null, [Validators.required]),
      placeholder: new FormControl(null),
      validationRegex: new FormControl(''),
      fieldName: new FormControl(null, [Validators.required]),
      fieldLabel: new FormControl(null, [Validators.required]),
      datasource: new FormControl(null, [Validators.required]),
      status: new FormControl(null),
      displayText: new FormControl(null),
      defaultValue: new FormControl(''),
      displayOrder: new FormControl(null),
      isRequired: new FormControl(false),
      isUnique: new FormControl(false),
      isHidden: new FormControl(false),
      isSavable: new FormControl(false),
      isReadable: new FormControl(false),
      fieldValue: new FormControl(''),
    })
  }
  addItem(): void {
    this.items = this.billerForm.controls['dynamicBillingFields'] as FormArray;
    this.items.push(this.createItem());
  }

  removeItem(i: number): void {
    this.items.removeAt(i);
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.image = e.target.result;
        this.isImageUploaded = true;
      };
      reader.readAsDataURL(file);

      this.image = file;
      const formData = new FormData();
      console.log(this.image);
      formData.append("file", this.image);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.billerForm?.patchValue({
            billerIcon: res.body.data
          });
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      });
    }
  }

  sanitizeImageSource(source: string | undefined): SafeUrl {
  if (source) {
    return this.domSanitizer.bypassSecurityTrustUrl(source);
  }
  
  return 'default-image-url'; 
}

  addExtraFields() {
    this.billerForm?.value.dynamicBillingFields.map(
      (controls: any) => {
        controls.aggregatorCode = this.billerForm.value.aggregatorCode
        controls.featureCode = this.billerForm.value.billerFeatureCode
      }
    );
  }

  getCategoryName(billerCategoryCode: any) {
    return this.CategoryList.find((el: any) => el.billerCategoryCode === billerCategoryCode)?.billerCategoryName;
  }

  getAggregatorName(aggregatorCode: any) {
    return this.aggregators.find((el: any) => el.aggregatorCode === aggregatorCode)?.aggregatorName ||null;
  }

  loadData() {
    this.previousData = {
      billerCode: this.billerDetails?.billerCode,
      billerName: this.billerDetails?.billerName,
      billerIcon: this.billerDetails?.billerIcon,
      billerType: this.billerDetails?.billerType,
      // merchantIdentity: this.billerDetails?.merchantIdentity,
      aggregatorCode: this.getAggregatorName(this.billerDetails?.aggregatorCode),
      billerFeatureCode: this.billerDetails?.billerFeatureCode,
      billerCategoryCode: this.getCategoryName(this.billerDetails?.billerCategoryCode),
      billerIdentity: this.billerDetails?.billerIdentity,
      // infoCheckRequired: this.billerDetails?.infoCheckRequired,
      infoCheckEndpoint: this.billerDetails?.infoCheckEndpoint,
      // billerPaymentRequired: this.billerDetails?.billerPaymentRequired,
      makePaymentEndpoint: this.billerDetails?.makePaymentEndpoint,
      // paymentStatusRequired: this.billerDetails?.paymentStatusRequired,
      paymentStatusEndpoint: this.billerDetails?.paymentStatusEndpoint,
      // externalNotificationRequired: this.billerDetails?.externalNotificationRequired,
      loadInfoEndpoint: this.billerDetails?.loadInfoEndpoint,
      tutorialLink: this.billerDetails?.tutorialLink,
      sortingOrder: this.billerDetails?.sortingOrder,
      isActive: this.billerDetails?.isActive,
    };

    this.updatedData = {
      billerCode: this.billerForm?.value.billerCode,
      billerName: this.billerForm?.value.billerName,
      billerIcon: this.billerForm?.value.billerIcon,
      billerType: this.billerForm?.value.billerType,
      // merchantIdentity: this.billerForm?.merchantIdentity,
      aggregatorCode: this.getAggregatorName(this.billerForm?.value.aggregatorCode) || null,
      billerFeatureCode: this.billerForm?.value.billerFeatureCode,
      billerCategoryCode: this.getCategoryName(this.billerForm?.value.billerCategoryCode),
      billerIdentity: this.billerForm?.value.billerIdentity,
      // infoCheckRequired: this.billerForm?.value.infoCheckRequired,
      infoCheckEndpoint: this.billerForm?.value.infoCheckEndpoint,
      // billerPaymentRequired: this.billerForm?.value.billerPaymentRequired,
      makePaymentEndpoint: this.billerForm?.value.makePaymentEndpoint,
      // paymentStatusRequired: this.billerForm?.value.paymentStatusRequired,
      paymentStatusEndpoint: this.billerForm?.value.paymentStatusEndpoint,
      // externalNotificationRequired: this.billerForm?.value.externalNotificationRequired,
      loadInfoEndpoint: this.billerForm?.value.loadInfoEndpoint,
      tutorialLink: this.billerForm?.value.tutorialLink,
      sortingOrder: this.billerForm?.value.sortingOrder,
      isActive: this.billerForm?.value.isActive,
      dynamicBillingFields: this.billerForm?.value.dynamicBillingFields,
    };

    this.displayData = JSON.stringify(this.updatedData);
    delete this.updatedData.dynamicBillingFields;
  }

  submit() {
    this.loadData();
    
    if (this.billerDetails) {
      let haveChangesBefore = false;
      this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);

      let numberOfNewFields = this.billerForm?.value.dynamicBillingFields.length - this.billerDetails?.dynamicBillingFields.length;

      if(numberOfNewFields<0) {
        const len = Math.abs(numberOfNewFields);

        this.billerDetails?.dynamicBillingFields.splice(0, len);
      }

      if(this.remarksDetails.startsWith('F')) {
        haveChangesBefore = true;
        // compareChangesInArray (fieldName: any, keyField: any, previousDataArray: any, updatedDataArray: any, haveChangesBefore: boolean)
        this.remarksDetails += this.tempRequestService.compareChangesInArray("Dynamic Fields", "fieldName", this.billerDetails?.dynamicBillingFields, this.billerForm?.value.dynamicBillingFields, haveChangesBefore);
      } else {
        this.remarksDetails = this.tempRequestService.compareChangesInArray("Dynamic Fields", "fieldName", this.billerDetails?.dynamicBillingFields, this.billerForm?.value.dynamicBillingFields, haveChangesBefore);
      }

      if(numberOfNewFields>0) {
        if(this.remarksDetails.startsWith('F')) {
          this.remarksDetails += `, New ${numberOfNewFields} field(s) have been added`;
        } else {
          this.remarksDetails = `New ${numberOfNewFields} field(s) have been added`;
        }
      } else if(numberOfNewFields<0) {
        numberOfNewFields = Math.abs(numberOfNewFields);
        if(this.remarksDetails.startsWith('F')) {
          this.remarksDetails += `, ${numberOfNewFields} field(s) have been deleted`;
        } else {
          this.remarksDetails = `${numberOfNewFields} field(s) have been deleted`;
        }
      }

      console.log(this.remarksDetails);
      if(this.billerForm?.value.dynamicBillingFields.length === 0) {
        this.alertService.showWarningMessage("Must have at least 1 dynamic field");
      } else {
        if(this.remarksDetails.startsWith('F') || this.remarksDetails.startsWith('New')) {
          this.addExtraFields();
          delete this.billerForm.value.fileSource;
          delete this.billerForm.value.aggregatorCode;
          this.paymentService.editBiller(this.billerDetails?.billerCode,this.billerForm?.value, this.displayData, this.remarksDetails).subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
              this.router.navigate(['/admin', 'payment', 'payment-list'])
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
            }
          })
        } else {
          this.alertService.showCommonAlertMessage("You haven't made any changes");
        }
      }
      
    } else {
      this.remarksDetails = "New data has been created";
      this.paymentService.createBiller(this.billerForm?.value, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin', 'payment', 'payment-list'])
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
    
  }

}
