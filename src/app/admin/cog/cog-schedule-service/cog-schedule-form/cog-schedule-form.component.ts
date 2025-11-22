import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, min, of } from 'rxjs';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ICogConfig, CogFormEditPayload} from '../../cog.model';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LimitConfigService } from '../../../limit-configuration/limit-config.service';
import { CogService } from '../../cog.service';
import { TransactionFeatureService } from '../../../transaction/transaction-feature/transaction-feature.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Component({
    selector: 'app-cog-schedule-form',
    templateUrl: './cog-schedule-form.component.html',
    styleUrls: ['./cog-schedule-form.component.scss'],
    standalone: false
})
export class CogScheduleFormComponent {

  cogScheduleDetails: any;
  chargeForm: FormGroup |any;

  selectorCodes: any[] = [];
  transactionFeatureName: any[] = [];
  transactionFeatureCode: any[] = [];
  userTypeDropDown: any[] = [];
  groupDropDown:any[] = [];
  transactionFeatures: any[]=[];
  data: any;
  isEditMode = false;
  allType : any;
  isActive:boolean = true;
  isDeleted:boolean = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  cogFactory:any = [];
  runningStatus=[
    { value: 0, name: 'Stopped' },
    { value: 1, name: 'Running' }
  ];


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
    console.log(id);
    
    this.getCogFactory();
    this.initializeForm();
    this.fetchFeatureList();
    if (id !== null) {
      this.isEditMode = true;
      this.getDetails(id);
    }
  }


  initializeForm() {
    this.chargeForm = this.fb.group({
      id: [''],
      transactionFeatureCode:['', Validators.required] ,
      transactionFeatureName:['', Validators.required] ,
      serviceName:['', [Validators.required,WhiteSpaceValidator.cannotContainOnlySpace]] ,
      runningStatus:['' , Validators.required] ,
      isActive:[false, Validators.required] ,
      cogFactory:['', Validators.required] ,
    });
    this.chargeForm.get('serviceName')?.valueChanges.subscribe((value:any) => {
      if (typeof value === 'string') {
        this.chargeForm.get('serviceName')?.setValue(value.trim(), { emitEvent: false });
      }
    });
  }
  getRunningStatus(value: any) {
    return this.runningStatus.find(el => el.value === value)?.name;
  }

  getDetails(id: any): void {
    this.cogService.schedulerDetailsById(id)
      .subscribe({
        next: (res: any) => {
          const responseData = res.data;
 
          this.cogScheduleDetails = responseData;
          console.log(this.cogScheduleDetails);
              
 
          this.updateForm(this.cogScheduleDetails);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
  }

  getCogFactory(){
    this.cogService.cogSchedulerFactory().subscribe({
      next:(res:any) => {
        res.data?.forEach((data:any)=> this.cogFactory.push(data?.cogFactory));
        console.log(this.cogFactory);
        
      }
    })
  }

  updateForm(cogScheduleDetails: any) {
    this.chargeForm?.patchValue({
      id: cogScheduleDetails?.id,
      transactionFeatureCode: cogScheduleDetails?.featureCode,
      transactionFeatureName: cogScheduleDetails?.featureName,
      serviceName: cogScheduleDetails?.serviceName,
      runningStatus: cogScheduleDetails?.runningStatus,
      isActive: cogScheduleDetails?.isActive,
      cogFactory: cogScheduleDetails?.cogFactory,
    });
  }

  loadData() {
    this.previousData = {
      transactionFeatureCode: this.cogScheduleDetails?.txnFeatureCode,
      transactionFeatureName: this.cogScheduleDetails?.txnFeatureName,
      serviceName: this.cogScheduleDetails?.serviceName,
      isActive: this.cogScheduleDetails?.isActive,
      runningStatus: this.getRunningStatus(this.cogScheduleDetails?.runningStatus),
      cogFactory: this.cogScheduleDetails?.cogFactory,
    };

 
    this.updatedData = {
      transactionFeatureCode: this.chargeForm?.value.transactionFeatureCode,
      transactionFeatureName: this.chargeForm?.value.transactionFeatureName,
      serviceName: this.chargeForm?.value.serviceName,
      isActive: this.chargeForm?.value.isActive,
      runningStatus: this.getRunningStatus(this.chargeForm?.value.runningStatus),
      cogFactory: this.chargeForm?.value.cogFactory,
    };
    console.log("dfgdsg");
    
    console.log(this.previousData,this.updatedData);
    console.log("dfgdsg");

    this.displayData = JSON.stringify(this.updatedData);
  }

  fetchFeatureList() {
      this.cogService.getFeatureList().subscribe({
      next: (res: any) => {
        const data = [...res.body.data.data];
        this.transactionFeatures = data.map((item: any) => ({ ...item, name: item.transactionFeatureName }));
        console.log(this.transactionFeatures);
      },
      error: (err) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  allTypes(){
    this.cogService.getAllTypes().subscribe({
      next:(res:any) => {
        this.allType = res.data;
        this.allType = this.allType.map((item: any) => ({ ...item, name: item.description }));
        console.log(this.allType);
        
      }
    })
  }

  setFeatureCode(data: any) {
    console.log(data);
    this.chargeForm?.patchValue({
      transactionFeatureCode: data.featureCode,
      transactionFeatureName: data.featureName,
    })
  }

  create() {
    this.loadData();
    this.remarksDetails = "New Scheduler has been created";
    console.log(this.chargeForm?.value);
    this.cogService.createSchedule(this.chargeForm.value, this.displayData, this.remarksDetails).subscribe({
      next: (res: any) => {        
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showSuccessMessage();
        }
        else {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
        this.router.navigate(['/admin/cog/cog-schedule']);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }
  updateSchedule() {
    const formData = new CogFormEditPayload();
 
    formData.id = this.cogScheduleDetails?.id;
    formData.featureCode = this.chargeForm?.get('featureCode')?.value || this.cogScheduleDetails?.txnFeatureCode;
    formData.featureName = this.chargeForm?.get('featureName')?.value || this.cogScheduleDetails?.txnFeatureName;
    formData.serviceName = this.chargeForm?.get('serviceName')?.value || this.cogScheduleDetails?.serviceName;
    formData.isActive = this.chargeForm?.get('isActive')?.value || true;
    formData.runningStatus = this.chargeForm?.get('runningStatus')?.value || this.cogScheduleDetails?.runningStatus;
    formData.cogFactory = this.chargeForm?.get('cogFactory')?.value;
 
    console.log("Check1", this.cogScheduleDetails);
    console.log("Check", formData);
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);
    
    if (this.remarksDetails.startsWith('F')) {
    this.cogService.updateSchedule(formData, this.displayData, this.remarksDetails).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        this.router.navigate(['/admin/cog/cog-schedule']);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }else {
    // this.router.navigate(['/admin/cog/cog-schedule/update']);
    this.alertService.showCommonAlertMessage("You haven't made any changes");
  }
  }

  // delete(id:any) {
  //   this.loadData();
  //   console.log(id);
    
  //   this.remarksDetails = "Scheduler has been Deleted";
  //   console.log(this.chargeForm?.value);
  //   this.cogService.deleteConfig( id , this.chargeForm.value, this.displayData, this.remarksDetails).subscribe({
  //     next: (res: any) => {        
  //       if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
  //         this.alertService.showSuccessMessage();
  //         this.router.navigate(['/admin', 'cog/cog-schedule']);
  //       }
  //       else {
  //         this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
  //       }
  //     },
  //     error: (err: any) => {
  //       this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
  //     }
  //   })
  // }

  // submit() {
  //   if (this.chargeForm?.valid) {
  //     console.log(this.chargeForm?.value);
      
  //     if (this.isEditMode) {
  //       this.cogService.updateSchedule(this.chargeForm?.value, this.displayData,this.remarksDetails).subscribe(
  //         (res) => {
  //           console.log(res);
            
  //           if(res?.responseCode.startsWith('S')) {
  //             this.router.navigate(['/admin', '/cog/cog-schedule']);
  //             this.alertService.showSuccessMessage(res.responseMessage, res.responseCode);
  //           }
  //           else{
  //             this.router.navigate(['/admin', '/cog/cog-schedule']);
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
  //       this.cogService.createSchedule(this.chargeForm?.value, this.displayData, this.remarksDetails).subscribe(
  //         (res) => {
  //           // Handle success response
  //           console.log('Money request submitted successfully', res);
  //           if(res.responseCode.startsWith('S')) {
  //             this.router.navigate(['/admin', '/cog/cog-schedule']);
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
