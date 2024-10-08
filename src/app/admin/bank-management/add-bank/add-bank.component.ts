import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { BankManagementService } from '../bank-management.service';

@Component({
  selector: 'app-add-bank',
  templateUrl: './add-bank.component.html',
  styleUrls: ['./add-bank.component.scss']
})
export class AddBankComponent implements OnInit {

  addBankForm: FormGroup | null = null;

  constructor(private bankService: BankManagementService, private router: Router, private alertService: AlertService) { }

  ngOnInit(): void {
    this.initiateForm();
  }

  initiateForm() {
    this.addBankForm = new FormGroup({
      file: new FormControl(null, [Validators.required]),
      fileSource: new FormControl(null, [Validators.required])
    })
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      this.addBankForm?.patchValue({
        file: file
      });
    }
  }

  AddBank() {
    console.log(this.addBankForm?.value);
    console.log(this.addBankForm?.value.file);
    if (this.addBankForm?.valid) {
      const formData = new FormData();
      formData.append("file", this.addBankForm?.value.file);
      this.bankService.addBank(formData).subscribe({
        next: (res: any) => {
          console.log(res);
          this.router.navigate(['/admin/bank']);
          this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
  }
}
