import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { FileService } from 'src/app/core/services/file.service';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { IBillerCategory } from '../biller-management.model';
import { BillingManagementService } from '../billing-management.service';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
    selector: 'app-biller-category-form',
    templateUrl: './biller-category-form.component.html',
    styleUrls: ['./biller-category-form.component.scss'],
    standalone: false
})
export class BillerCategoryFormComponent implements OnInit {
  billerCategoryDetails: IBillerCategory | null = null;
  billerCategoryForm: FormGroup | null = null;
  parentCategoryList: IBillerCategory[] = [];
  groupDropDown: any[] = [];
  userTypeDropDown: any[] = [];
  image: any;
  isImageUploaded: boolean = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private chargeService: ChargeService,
    private fileService: FileService,
    private tempRequestService: TempRequestService,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private router: Router,
    private billerService: BillingManagementService,
    private domSanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.getDropDown();
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getBillerCategoryDetails(id);
    } else {
      this.initiateForm();
    }
  }

  getDropDown() {
    forkJoin({
      parenCategoryCode: this.billerService
        .getBillerCategoryDropDown()
        .pipe(catchError((error) => of(error))),
      // userType: this.chargeService.getUserTypeDropDown().pipe(catchError(error => of(error)))
      // groups: this.chargeService.getGroupListDrowpDown().pipe(catchError(error => of(error))),
    }).subscribe({
      next: (res: any) => {
        // console.log(res.userType.data);

        this.parentCategoryList = [...res.parenCategoryCode.data];
        // this.userTypeDropDown = [...res.userType.data];
        // this.groupDropDown = [...res.groups.data] ?? [];
      },
      error: (err: any) => {},
    });

    this.billerService.getBillerCategoryDropDown().subscribe({
      next: (res: any) => {
        this.parentCategoryList = res.data;
      },
      error: (err: any) => {},
    });
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.image = e.target.result; // Assign the base64 data to this.image
        this.isImageUploaded = true;
      };
      reader.readAsDataURL(file);

      this.image = file;
      const formData = new FormData();

      formData.append('file', this.image);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.billerCategoryForm?.patchValue({
            billerCategoryIcon: res.body.data,
          });
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    }
  }

  sanitizeImageSource(source: string | undefined): SafeUrl {
    if (source) {
      return this.domSanitizer.bypassSecurityTrustUrl(source);
    }
    // If source is undefined or empty, return a default safe URL or handle it as needed.
    return 'default-image-url'; // You can replace 'default-image-url' with your desired default image URL.
  }

  getBillerCategoryDetails(id: any) {
    this.billerService.getBillerCategoryDetails(id).subscribe({
      next: (res: any) => {
        this.billerCategoryDetails = res.data;
        this.initiateForm();
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  initiateForm() {
    this.billerCategoryForm = new FormGroup({
      billerCategoryCode: new FormControl(
        this.billerCategoryDetails?.billerCategoryCode ?? null,
        [
          Validators.required,
          WhiteSpaceValidator.cannotContainOnlySpace,
          WhiteSpaceValidator.cannotContainSpaceInBewteenText,
        ]
      ),
      billerCategoryName: new FormControl(
        this.billerCategoryDetails?.billerCategoryName ?? null,
        [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]
      ),
      billerParentCategoryCode: new FormControl(
        this.billerCategoryDetails?.billerParentCategoryCode ?? null
      ),
      billerCategoryType: new FormControl('Bill-Payment'),
      // billPaymentAmountMonthlyMinLimit: new FormControl(this.billerCategoryDetails?.billPaymentAmountMonthlyMinLimit, [Validators.required, Validators.min(0)]),
      // billPaymentAmountMonthlyMaxLimit: new FormControl(this.billerCategoryDetails?.billPaymentAmountMonthlyMaxLimit, [Validators.required, Validators.min(0)]),
      // billPaymentAmountDailyMinLimit: new FormControl(this.billerCategoryDetails?.billPaymentAmountDailyMinLimit, [Validators.required, Validators.min(0)]),
      // billPaymentAmountDailyMaxLimit: new FormControl(this.billerCategoryDetails?.billPaymentAmountDailyMaxLimit, [Validators.required, Validators.min(0)]),
      billerCategoryIcon: new FormControl(
        this.billerCategoryDetails?.billerCategoryIcon,
        [
          Validators.required,
          WhiteSpaceValidator.cannotContainOnlySpace,
          WhiteSpaceValidator.cannotContainSpaceInBewteenText,
        ]
      ),
      // userType: new FormControl(this.billerCategoryDetails?.userType, Validators.required),
      // userGroupId: new FormControl(this.billerCategoryDetails?.userGroupId),
      isActive: new FormControl(
        this.billerCategoryDetails?.isActive ?? true,
        Validators.required
      ),
      fileSource: new FormControl(null),
    });
  }

  getParentCategoryName(billerParentCategoryCode: any) {
    return this.parentCategoryList.find(
      (el: any) => el.billerCategoryCode === billerParentCategoryCode
    )?.billerCategoryName;
  }

  loadData() {
    this.previousData = {
      billerCategoryCode: this.billerCategoryDetails?.billerCategoryCode,
      billerCategoryName: this.billerCategoryDetails?.billerCategoryName,
      billerParentCategory: this.getParentCategoryName(
        this.billerCategoryDetails?.billerParentCategoryCode
      ),
      billerCategoryType: 'Bill-Payment',
      billerCategoryIcon: this.billerCategoryDetails?.billerCategoryIcon,
      isActive: this.billerCategoryDetails?.isActive,
    };

    this.updatedData = {
      billerCategoryCode: this.billerCategoryForm?.value.billerCategoryCode,
      billerCategoryName: this.billerCategoryForm?.value.billerCategoryName,
      billerParentCategory: this.getParentCategoryName(
        this.billerCategoryForm?.value.billerParentCategoryCode
      ),
      billerCategoryType: 'Bill-Payment',
      billerCategoryIcon: this.billerCategoryForm?.value.billerCategoryIcon,
      isActive: this.billerCategoryForm?.value.isActive,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  addBillerCategory() {
    this.loadData();
    this.remarksDetails = 'New data has been created';
    this.billerService
      .createBillerCategory(
        this.billerCategoryForm?.value,
        this.displayData,
        this.remarksDetails
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate(['/admin/biller-management/category-list']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  editBillerCategory() {
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    if (this.remarksDetails.startsWith('F')) {
      this.billerService
        .editBillerCategory(
          this.billerCategoryForm?.value,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin/biller-management/category-list']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }
}
