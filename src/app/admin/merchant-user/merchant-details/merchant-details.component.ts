import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IMerchant } from '../merchant-user.models';
import { MerchantUserService } from '../merchant-user.service';

@Component({
    selector: 'app-merchant-details',
    templateUrl: './merchant-details.component.html',
    styleUrls: ['./merchant-details.component.scss'],
    standalone: false
})
export class MerchantDetailsComponent implements OnInit{

  merchantUserDetails : IMerchant | null = null;

  constructor(private activatedRoute: ActivatedRoute, private merchangService: MerchantUserService,
    private route: Router, private alertService: AlertService) { }

    ngOnInit(): void {
      const id = this.activatedRoute?.snapshot?.params['id']
      if (id) {
        this.getMerchantDetails(id);
      }
      else {
        this.route.navigate(['/admin', 'merchant-user-management'])
      }
    }

    getMerchantDetails(code: any) {
      this.merchangService.getMerchantDetails(code).subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.merchantUserDetails = res.data;
          }
          else {
            this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          }
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
          this.route.navigate(['/admin', 'merchant-user-management'])
        }
      })
    }

}
