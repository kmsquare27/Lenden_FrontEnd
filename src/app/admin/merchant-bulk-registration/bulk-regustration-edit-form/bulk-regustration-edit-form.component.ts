  import { Component } from '@angular/core';
  import { FormGroup, FormBuilder, Validators } from '@angular/forms';
  import { Router, ActivatedRoute } from '@angular/router';
  import { AlertService } from 'src/app/shared/services/alert.service';
  import { MerchantBulkRegistrationService } from '../merchant-bulk-registration.service';
  import { DatePipe } from '@angular/common';

  @Component({
    selector: 'app-bulk-regustration-edit-form',
    templateUrl: './bulk-regustration-edit-form.component.html',
    styleUrls: ['./bulk-regustration-edit-form.component.scss'],
  })
  export class BulkRegustrationEditFormComponent {
    bulkEditForm: FormGroup | any;
    id: any;
    batchId: any;
    filename: any;
    isActive: any;
    detailsList: any;

    maxDate = new Date('yyyy-mm-dd');

    accountTypeOptions = [
      { name: 'Reatail', value: 1 },
      { name: 'Merchant', value: 2 },
      { name: 'Invalid Account', value: 3 },
    ];

    constructor(
      private router: Router,
      private fb: FormBuilder,
      private activatedRoute: ActivatedRoute,
      private alertService: AlertService,
      private merchantBulkService: MerchantBulkRegistrationService,
      private datePipe: DatePipe
    ) {}

    ngOnInit(): void {
      this.id = this.activatedRoute.snapshot.params['id'];
      this.batchId = this.activatedRoute.snapshot.params['batchId'];
      this.filename = this.activatedRoute.snapshot.params['fileName'];
      this.isActive = this.activatedRoute.snapshot.params['isActive'];
      this.initializeForm();
      this.getDetails();
    }

    initializeForm() {
      this.bulkEditForm = this.fb.group({
        id: [''],
        walletNo: ['', Validators.required],
        merchantName: ['', Validators.required],
        tradeLicence: ['', Validators.required],
        nidNo: ['', Validators.required],
        dob: ['', Validators.required],
        address: ['', Validators.required],
        bankAccountNo: ['', Validators.required],
        bankAccountName: ['', Validators.required],
        bankName: ['', Validators.required],
        branchName: ['', Validators.required],
        taxIdNo: [''],
        accountType: ['', Validators.required],
      });
    }

    getDetails() {
      this.merchantBulkService.getMerchantBulkDetails(this.id).subscribe({
        next: (res: any) => {
          console.log(res);
          this.detailsList = res.data;
          this.updateForm(this.detailsList);
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    }

    updateForm(details: any) {
      this.bulkEditForm.patchValue(details);
    }

    edit() {
      const dob =
        this.datePipe.transform(
          this.bulkEditForm.get('dob').value,
          'yyyy-MM-dd'
        ) || '';
      this.bulkEditForm.get('dob').setValue(dob);
      this.merchantBulkService.editRequest(this.bulkEditForm.value).subscribe(
        (res: any) => {
          if (res?.responseCode === 'S100000') {
            this.router.navigate([
              `/admin/merchant-bulk-registration/details/${this.batchId}/${this.filename}/${this.isActive}`,
            ]);
            this.alertService.showSuccessMessage(
              res?.responseMessage,
              'Success'
            );
          } else {
            this.router.navigate([
              `/admin/merchant-bulk-registration/details/${this.batchId}/${this.filename}/${this.isActive}`,
            ]);
            this.alertService.showAlertMessage(
              res?.responseMessage,
              res?.responseCode
            );
          }
        },
        (err) => {
          this.alertService.showAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
          this.router.navigate([
            `/admin/merchant-bulk-registration/details/${this.batchId}/${this.filename}/${this.isActive}`,
          ]);
        }
      );
    }

    changeRoute() {
      this.router.navigate([
        `/admin/merchant-bulk-registration/details/${this.batchId}/${this.filename}/${this.isActive}`,
      ]);
    }
  }
