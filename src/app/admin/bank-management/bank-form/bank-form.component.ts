import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BANK_OPERATION_TYPE } from 'src/app/shared/common/common.constant';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IBankInfo } from '../bank-management.models';
import { BankManagementService } from '../bank-management.service';

@Component({
    selector: 'app-bank-form',
    templateUrl: './bank-form.component.html',
    styleUrls: ['./bank-form.component.scss'],
    standalone: false
})
export class BankFormComponent implements OnInit {
  bankDetails: IBankInfo | null = null;
  bankForm: FormGroup | null = null;
  operationTypeDropDown = BANK_OPERATION_TYPE;

  constructor(private activatedRoute: ActivatedRoute,
    private route: Router,
    private alertService: AlertService,
    private bankService: BankManagementService) { }

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id']
    if (id) {
      this.getBankDetails(id);
    }
  }

  getBankDetails(id: string) {
    this.bankService.getBankDetails(id).subscribe({
      next: (res: any) => {
        this.bankDetails = res.data;
        this.initiateForm();
      },
      error: (err: any) => {

      }
    })
  }

  initiateForm() {
    this.bankForm = new FormGroup({
      instituteCode: new FormControl(this.bankDetails?.instituteCode, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      swiftCode: new FormControl(this.bankDetails?.swiftCode, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      instituteName: new FormControl(this.bankDetails?.instituteName, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      glAccForAddMoney: new FormControl(this.bankDetails?.glAccForAddMoney, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      glAccForSendMoney: new FormControl(this.bankDetails?.glAccForSendMoney, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]),
      operationType: new FormControl(this.bankDetails?.operationType, [Validators.required])
    })
    
  }

  saveChange() {
    this.bankService.editBankInfo(this.bankForm?.value).subscribe({
      next: (res: any) => {        
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        this.route.navigate(['/admin/bank']);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

}
