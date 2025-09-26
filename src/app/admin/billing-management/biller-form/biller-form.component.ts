import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { Component, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { FileService } from 'src/app/core/services/file.service';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { IBiller } from '../biller-management.model';
import { BillingManagementService } from '../billing-management.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Component({
    selector: 'app-biller-form',
    templateUrl: './biller-form.component.html',
    styleUrls: ['./biller-form.component.scss'],
    standalone: false
})
export class BillerFormComponent implements OnInit {
  formArray: FormArray | any = new FormArray([]);
  CategoryList: any[] = []
  billerDetails: IBiller | any;
  billerForm: FormGroup | any;
  groupDropDown: any[] = [];
  userTypeDropDown: any[] = [];
  items: FormArray | any;
  image: any;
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
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private fileService: FileService,
    private chargeService: ChargeService,
    private commonService: CommonService,
    private billerService: BillingManagementService,
    private tempRequestService: TempRequestService
  ) { }

  ngOnInit(): void {
    this.getDropDown();
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getBillerDetails(id);
    }
    else {
      this.initiateForm();
    }
  }

  getDropDown() {
    forkJoin({
      CategoryList: this.billerService.getBillerCategoryDropDown().pipe(catchError(error => of(error))),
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

  getBillerDetails(id: any) {
    this.billerService.getBillerDetails(id).subscribe({
      next: (res: any) => {
        this.billerDetails = res.data;
        this.initiateForm();
        this.billerForm.patchValue(this.billerDetails)
        if (this.billerDetails.dynamicBillingInfoResponse.length > 0) {
          // console.log(this.billerDetails.dynamicBillingFields.length);

          this.items = this.billerForm.get('dynamicBillingFields') as FormArray;
          // console.log(this.items);

          this.billerDetails.dynamicBillingInfoResponse.forEach((field: any) => {
            this.items.push(
              this.fb.group({
                id: field.id || null,
                featureCode: field.featureCode || '',
                aggregatorCode: field.aggregatorCode || '',
                formType: field.formType || '',
                fieldType: field.fieldType.toString() || '',
                validationRegex: field.validationRegex || null,
                fieldName: field.fieldName || '',
                fieldLabel: field.fieldLabel || '',
                datasource: field.datasource || null,
                placeholder: field.placeholder == ""? "" : null,
                status: field.status || '',
                displayText: field.displayText || '',
                defaultValue: field.defaultValue == ""? "" : null,
                displayOrder: field.displayOrder || 0,
                required: field.required || false,
                unique: field.unique || false,
                hidden: field.hidden || false,
                savable: field.savable || false,
                readable: field.readable || false,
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
      billerFeatureName: new FormControl(this.billerDetails?.billerFeatureName ?? null, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      billerFeatureIcon: new FormControl(this.billerDetails?.billerFeatureIcon ?? null, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      billerCategoryCode: new FormControl(this.billerDetails?.billerCategoryCode ?? null, [Validators.required]),
      billerFeatureCode: new FormControl(this.billerDetails?.billerFeatureCode ?? null),
      aggregatorCode: new FormControl(this.billerDetails?.dynamicBillingInfoResponse.length > 0 ? this.billerDetails?.dynamicBillingInfoResponse[0]['aggregatorCode'] : '', [Validators.required]),
      isActive: new FormControl(this.billerDetails?.isActive ?? true),
      dynamicBillingFields: new FormArray([]),
      fileSource: new FormControl(null),
    })
  }

  createItem(): FormGroup {
    return this.fb.group({
      featureCode: new FormControl(null),
      aggregatorCode: new FormControl(null),
      formType: new FormControl(null, [Validators.required]),
      fieldType: new FormControl(null, [Validators.required]),
      placeholder: new FormControl(null),
      validationRegex: new FormControl(null),
      fieldName: new FormControl(null, [Validators.required]),
      fieldLabel: new FormControl(null, [Validators.required]),
      datasource: new FormControl(null, [Validators.required]),
      status: new FormControl(null),
      displayText: new FormControl(null),
      defaultValue: new FormControl(null),
      displayOrder: new FormControl(null),
      required: new FormControl(false),
      unique: new FormControl(false),
      hidden: new FormControl(false),
      savable: new FormControl(false),
      readable: new FormControl(false),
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
      this.image = file;
      const formData = new FormData();
      formData.append("file", this.image);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.billerForm?.patchValue({
            billerFeatureIcon: res.body.data
          });
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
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
    return this.aggregators.find((el: any) => el.aggregatorCode === aggregatorCode)?.aggregatorName;
  }

  loadData() {
    this.previousData = {
      billerFeatureName: this.billerDetails?.billerFeatureName,
      billerFeatureIcon: this.billerDetails?.billerFeatureIcon,
      billerCategory: this.getCategoryName(this.billerDetails?.billerCategoryCode),
      aggregator: this.getAggregatorName(this.billerDetails?.dynamicBillingInfoResponse[0]['aggregatorCode']),
      isActive: this.billerDetails?.isActive,
    };

    this.updatedData = {
      billerFeatureName: this.billerForm?.value.billerFeatureName,
      billerFeatureIcon: this.billerForm?.value.billerFeatureIcon,
      billerCategory: this.getCategoryName(this.billerForm?.value.billerCategoryCode),
      aggregator: this.getAggregatorName(this.billerForm?.value.aggregatorCode),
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

      let numberOfNewFields = this.billerForm?.value.dynamicBillingFields.length - this.billerDetails?.dynamicBillingInfoResponse.length;

      if(numberOfNewFields<0) {
        const len = Math.abs(numberOfNewFields);

        this.billerDetails?.dynamicBillingInfoResponse.splice(0, len);
      }

      if(this.remarksDetails.startsWith('F')) {
        haveChangesBefore = true;
        // compareChangesInArray (fieldName: any, keyField: any, previousDataArray: any, updatedDataArray: any, haveChangesBefore: boolean)
        this.remarksDetails += this.tempRequestService.compareChangesInArray("Dynamic Fields", "fieldName", this.billerDetails?.dynamicBillingInfoResponse, this.billerForm?.value.dynamicBillingFields, haveChangesBefore);
      } else {
        this.remarksDetails = this.tempRequestService.compareChangesInArray("Dynamic Fields", "fieldName", this.billerDetails?.dynamicBillingInfoResponse, this.billerForm?.value.dynamicBillingFields, haveChangesBefore);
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
          this.billerService.editBiller(this.billerForm?.value, this.displayData, this.remarksDetails).subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
              this.router.navigate(['/admin', 'biller-management', 'biller-list'])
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
      this.billerService.createBiller(this.billerForm?.value, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin', 'biller-management', 'biller-list'])
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
    
  }

}