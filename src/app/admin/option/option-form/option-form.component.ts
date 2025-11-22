import {Component, OnInit} from '@angular/core';
import {OptionService} from "../option.service";
import {OptionInfo, OptionInfoEdit} from "../option.model";
import {ActivatedRoute, Router} from "@angular/router";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {AlertService} from "../../../shared/services/alert.service";
import {ResponseCodeEnum} from "../../../shared/Entity/response.enum";
import {TempRequestService} from "../../../core/services/temp-request.service";
import {FeatureCodeEnum} from "../../../shared/Entity/feature-code.enum";
import {catchError, forkJoin, of} from "rxjs";

@Component({
    selector: 'app-option-form',
    templateUrl: './option-form.component.html',
    styleUrls: ['./option-form.component.scss'],
    standalone: false
})
export class OptionFormComponent implements OnInit {
  optionInfo: OptionInfo = new OptionInfo();
  isEditMode = false;
  optionForm: FormGroup | any;
  remarksDetails: any;
  previousData: any;
  updatedData: any;
  displayData: any;
  optionList: any[]=[];
  originalChildOptionList: any[]=[];
  optionInfoDetails: OptionInfo | null = null;
  accountTypeList: any[] = [];
  usageList: any[] = [];
  parentsList: any[] = [];
  res2: any;

  constructor(
    private optionService: OptionService,
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private tempRequestService: TempRequestService,) {
  }

  ngOnInit() {
    this.initiateForm();

    const id = this.activatedRoute.snapshot.params['id'] || null;
    if (id !== null) {
      this.isEditMode = true;
      this.getDetails(id);
    }
    this.getDropDowns();

  }
  initiateForm() {
    this.optionForm = this.fb.group({
      title: ['', Validators.required],
      key: ['', Validators.required],
    });
  }

  getDetails(id: any): void {
    this.optionService.getOption(id)
      .subscribe({
        next: (res: any) => {
          console.log("get option");
          console.log({res});
          const responseData = res.body;

          this.optionInfoDetails = responseData;

          this.updateForm(this.optionInfoDetails);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
  }

  updateForm(optionInfoDetails: any) {
    console.log("hello update form");
    console.log(optionInfoDetails);
    this.optionForm.patchValue({
      id: optionInfoDetails.id,
      title: optionInfoDetails.title,
      key: optionInfoDetails.key,
    });
  }
  private getDropDowns() {
    console.log("get dropdowns");
    forkJoin({
      childOptionResponse: this.optionService.getOptions().pipe(catchError(error => of(error))),

    }).subscribe({
      next: (res: any) => {

        console.log("child option list:",res.childOPtionResponse);
        this.originalChildOptionList = res.childOptionResponse;
        this.optionList = this.originalChildOptionList.map(item => {
          return {
            id: item.id,
            value: `${item.key}`
          };
        });

        this.res2 = res;
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })

    this.initiateForm();
  }
  create() {
    this.loadData();
    this.remarksDetails = "New Option has been created";
    this.optionService.create(this.optionForm.value,this.displayData, this.remarksDetails).subscribe({
      next: (res: any) => {
        console.log(res);
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showSuccessMessage();
        }
        else {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
        this.router.navigate(['/admin', 'ussd-option']);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  edit() {

    const formData = new OptionInfoEdit();

    formData.id = this.optionInfoDetails?.id;
    formData.title = this.optionForm?.get('title')?.value || this.optionInfoDetails?.title;
    formData.key = this.optionForm?.get('key')?.value || this.optionInfoDetails?.key;

    console.log("Check1", this.optionInfoDetails);
    console.log("Check", formData);
    this.loadData();
    console.log("previous Data",this.previousData),
      console.log("updated Data",this.updatedData),
    this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);

    if (this.remarksDetails.startsWith('F')) {
      console.log("update Option");
      this.optionService.updateOption(formData, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {
          console.log({res});
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin', 'ussd-option']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }
  loadData() {
    this.previousData = {
      title: this.optionInfoDetails?.title,
      key: this.optionInfoDetails?.key,
    };
    this.updatedData = {
      title: this.optionForm?.value.title,
      key: this.optionForm?.value.key,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }
  previousState(): void {
    window.history.back();
  }

}
