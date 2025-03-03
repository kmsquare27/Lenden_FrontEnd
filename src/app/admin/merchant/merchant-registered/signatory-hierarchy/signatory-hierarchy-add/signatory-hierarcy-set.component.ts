import { Component, ViewChild, ElementRef } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { FileService } from 'src/app/core/services/file.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { environment } from 'src/environments/environment';
import { SignatoryHierarchyService } from '../signatory-hierarchy.service';
import { MessageService } from 'primeng/api';
import {IMerchantRegisteredFilter} from "../../merchant-registered.model";
import {MerchantService} from "../../../merchant.service";
import {ResponseCodeEnum} from "../../../../../shared/Entity/response.enum";
const { v4: uuidv4 } = require('uuid');
interface UploadEvent {
  originalEvent: Event;
  files: File[];
}

@Component({
  selector: 'app-signatory-hierarchy-set',
  templateUrl: './signatory-hierarchy-set.component.html',
  styleUrls: ['./signatory-hierarchy-set.component.scss'],
})
export class SignatoryHierarchySetComponent {
  @ViewChild('fileInput') fileInput: ElementRef | undefined;
  private reqId: any;
  merchantList: any[] = [];
  displayData: any;
  remarksDetails: any;
  ngAfterViewInit() {
    if (this.fileInput) {
      this.fileInput.nativeElement.addEventListener('click', () => {
        if (this.fileInput) this.fileInput.nativeElement.value = '';
      });
    }
  }

  signatoryHierarchySetForm: FormGroup | any;
  emoneyDetails: any;
  isEditMode = false;
  distributorList: any = [];
  maxDate: Date;
  isPurposeDisabled: boolean = true;

  disableSubmitButton: boolean = true;

  baseUrl = environment.baseUrl;


  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private signatoryHierarchyService: SignatoryHierarchyService,
    private messageService: MessageService,
    private merchantService: MerchantService,
    private route: Router,
  ) {
    this.maxDate = new Date();
  }

  ngOnInit(): void {
    this.getRegisteredMerchantList();
    this.initializeForm();
    // this.merchantIdentity = this.authService.getLoggedInuserInfo.merchantIdentity;
  }


  protected getRegisteredMerchantList() {
    const merchantQueryModel = new IMerchantRegisteredFilter(0, -1);
    this.merchantService.merchantRegQuery(merchantQueryModel).subscribe({
      next: (res: any) => {
        this.merchantList = [...res.data.data];
        console.log('Merchant List:', this.merchantList);
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  initializeForm() {
    this.signatoryHierarchySetForm = this.fb.group({
      merchantIdentity: ['', Validators.required], // Ensure this field exists
      hierarchyCount: ['', [Validators.required, Validators.min(2), Validators.max(10)]],
    });
    this.logInvalidFields(this.signatoryHierarchySetForm);
  }

  submit() {
    if (this.signatoryHierarchySetForm.invalid) {
      console.log("Form is invalid. Please check the errors.");
      this.logInvalidFields(this.signatoryHierarchySetForm);
      return;
    }
    const formData = this.signatoryHierarchySetForm.value;
    console.log("Submitting Data:", formData);

    this.remarksDetails = 'New data has been created';
    this.displayData =  JSON.stringify(formData);
    this.signatoryHierarchyService
      .setHierarchyConfig(
        formData, this.displayData, this.remarksDetails
      )
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.route.navigate(['/admin', 'merchant-user-management']);
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.route.navigate(['/admin', 'merchant-user-management']);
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

  logInvalidFields(form: any): void {
    Object.keys(form.controls).forEach((controlName) => {
      const control = form.get(controlName);
      if (control?.invalid) {
        console.log("Field" + controlName + "is invalid. Errors:", control.errors);
      }
    });
  }
}
