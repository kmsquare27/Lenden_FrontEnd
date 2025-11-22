import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IBranchInfo } from '../bank-management.models';
import { BankManagementService } from '../bank-management.service';

@Component({
    selector: 'app-branch-form',
    templateUrl: './branch-form.component.html',
    styleUrls: ['./branch-form.component.scss'],
    standalone: false
})
export class BranchFormComponent implements OnInit {
  branchDetails: IBranchInfo | null = null;
  branchForm: FormGroup | null = null;

  constructor(
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private alertService: AlertService,
    private bankService: BankManagementService
  ) {}

  ngOnInit(): void {
    const bankCode = this.activatedRoute?.snapshot?.params['bankCode'];
    const branchCode = this.activatedRoute?.snapshot?.params['branchCode'];

    if (bankCode && branchCode) {
      this.getBranchDetails(bankCode, branchCode);
    }
  }

  getBranchDetails(bankCode: string, branchCode: string) {
    this.bankService.getBranchDetails(bankCode, branchCode).subscribe({
      next: (res: any) => {
        this.branchDetails = res.data;
        this.initiateForm();
      },
      error: (err: any) => {},
    });
  }

  initiateForm() {
    this.branchForm = new FormGroup({
      branchCode: new FormControl(this.branchDetails?.branchCode, [
        Validators.required,
        WhiteSpaceValidator.cannotContainOnlySpace,
        WhiteSpaceValidator.cannotContainSpaceInBewteenText,
      ]),
      instituteCode: new FormControl(this.branchDetails?.instituteCode, [
        Validators.required,
        WhiteSpaceValidator.cannotContainOnlySpace,
        WhiteSpaceValidator.cannotContainSpaceInBewteenText,
      ]),
      branchName: new FormControl(this.branchDetails?.branchName, [
        Validators.required,
        WhiteSpaceValidator.cannotContainOnlySpace,
      ]),
      branchAddress: new FormControl(this.branchDetails?.branchAddress, [
        Validators.required,
        WhiteSpaceValidator.cannotContainOnlySpace,
      ]),
    });
  }

  saveChange() {
    this.bankService.editBranchInfo(this.branchForm?.value).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(
          res.body.responseMessage,
          res.body.responseCode
        );
        this.route.navigate(['/admin/bank']);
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
