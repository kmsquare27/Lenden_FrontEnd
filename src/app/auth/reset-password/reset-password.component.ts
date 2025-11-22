import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { AccountService } from '../account.service';
import { IResetPassword } from './reset-password.model';
import { EncryptionService } from '../encryption.service';

@Component({
    selector: 'app-reset-password',
    templateUrl: './reset-password.component.html',
    styleUrls: ['./reset-password.component.scss'],
    standalone: false
})
export class ResetPasswordComponent implements OnInit {
  newPassword: string | any;
  confirmPassword: string | any;;
  key: string | any;
  isValidKey: boolean = false;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private accountService: AccountService,
    private alertService: AlertService,
    private encryptionService: EncryptionService
  ) {

  }

  ngOnInit(): void {
    this.key = this.activatedRoute.snapshot.queryParams['key'];
    this.checkResetLink();
  }

  checkResetLink() {
    this.accountService.checkResetKey(this.key)
      .subscribe({
        next: (res: any) => {
          this.isValidKey = res.data.isUsed === 0;
        },
        error: (err: any) => {

        }
      })
  }

  submit(): void {
    if (this.newPassword === this.confirmPassword) {
      const payload: IResetPassword = {
        key: this.key,
        newPassword: this.encryptionService.encrypt(this.newPassword)
      }
      this.accountService.resetPassword(payload)
        .subscribe({
          next: (res: any) => {
            if (res) {
              this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
              this.router.navigate(['/auth/login']);
            }
          },
          error: (err) => {
            this.alertService.showErrorMessage();
          }
        });
    }
  }
}
