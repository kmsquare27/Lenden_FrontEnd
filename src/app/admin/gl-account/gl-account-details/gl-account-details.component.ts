import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IGlAccount } from '../gl-account.model';
import { GlAccountService } from '../gl-account.service';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-gl-account-details',
    templateUrl: './gl-account-details.component.html',
    styleUrls: ['./gl-account-details.component.scss'],
    standalone: false
})
export class GlAccountDetailsComponent implements OnInit {
  glAccountDetails: IGlAccount | null = null;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  constructor(
    private activatedRoute: ActivatedRoute,
    private glAccountService: GlAccountService,
    private route: Router,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getGlAccountDetails(id);
    } else {
      this.route.navigate(['/admin', 'gl-account']);
    }
  }

  getGlAccountDetails(code: any) {
    this.glAccountService.getGlAccountDetails(code).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.glAccountDetails = res.body.data;
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
        this.route.navigate(['/admin', 'gl-account']);
      },
    });
  }
}
