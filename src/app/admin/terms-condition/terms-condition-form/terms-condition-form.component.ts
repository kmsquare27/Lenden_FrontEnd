import { TempRequestService } from './../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TermsConditionService } from '../terms-condition.service';
import { Editor, Toolbar } from 'ngx-editor';

@Component({
    selector: 'app-terms-condition-form',
    templateUrl: './terms-condition-form.component.html',
    styleUrls: ['./terms-condition-form.component.scss'],
    standalone: false
})
export class TermsConditionFormComponent {
  termsConditionForm: FormGroup | any;
  termsConditionDetails: any;
  isSaving = false;
  isEditMode = false;
  text: any;
  userTypes = [
    { code: 1, name: 'Customer' },
    { code: 2, name: 'Merchant' }
  ];
  editor: Editor | any;
  toolbar: Toolbar = [
    ['bold', 'italic'],
    ['underline', 'strike'],
    // ['code', 'blockquote'],
    ['ordered_list', 'bullet_list'],
    [{ heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
    ['link', 'image'],
    ['text_color', 'background_color'],
    ['align_left', 'align_center', 'align_right'],
    // ['align_left', 'align_center', 'align_right', 'align_justify'],
  ];
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private termsConditionService: TermsConditionService,
    private tempRequestService: TempRequestService
  ) { }

  ngOnInit(): void {
    this.editor = new Editor();
    const instructionCode = this.activatedRoute.snapshot.params['instructionCode'] || null;
    const userType = this.activatedRoute.snapshot.params['userType'] || null;
    if (instructionCode !== null) {
      this.getDetails(instructionCode, userType);
      this.isEditMode = true;
    }
    this.init();
  }

  init() {
    this.termsConditionForm = this.fb.group({
      instructionCode : ['', Validators.required],
      userType: ['', Validators.required],
      description: ['', Validators.required],
    });
  }

  getDetails(instructionCode: any, userType: any): void {
    this.termsConditionService.find(instructionCode, userType)
      .subscribe({
        next: (res: any) => {
          console.log(res);

          this.termsConditionDetails = res.body.data;
          console.log(this.termsConditionDetails);

          this.updateForm(this.termsConditionDetails);
        },
        error: (err: any) => console.log(err)
      })
  }
  updateForm(termsConditionDetails: any) {
    this.termsConditionForm.patchValue(termsConditionDetails);
    this.termsConditionForm.get('description')?.setValue(this.termsConditionDetails?.description);

  }

  loadData() {
    this.previousData = {
      instructionCode : this.termsConditionDetails?.instructionCode,
      userType: this.termsConditionDetails?.userType === 1 ? "Customer" : "Merchant",
      description: this.termsConditionDetails?.description,
    };

    this.updatedData = {
      instructionCode : this.termsConditionForm?.value.instructionCode,
      userType: this.termsConditionForm?.value.userType === 1 ? "Customer" : "Merchant",
      description: this.termsConditionForm?.value.description,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  submit() {
    this.loadData();
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);
      console.log(this.remarksDetails);
      
      if(this.remarksDetails.startsWith('F')) {
        this.termsConditionService.update(this.termsConditionForm?.value, this.displayData, this.remarksDetails).subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.router.navigate(['/admin', 'terms-and-condition'])
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          }
        })
      } else {
        this.alertService.showCommonAlertMessage("You haven't made any changes");
      }
    } else {
      this.remarksDetails = "New data has been created";
      this.termsConditionService.create(this.termsConditionForm?.value, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin', 'terms-and-condition'])
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
  }

  previousState(): void {
    window.history.back();
  }
}
