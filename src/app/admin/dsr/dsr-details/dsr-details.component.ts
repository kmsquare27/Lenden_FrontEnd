import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DsrDetailsService } from './dsr-details.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Component({
  selector: 'app-dsr-details',
  templateUrl: './dsr-details.component.html',
  styleUrls: ['./dsr-details.component.scss'],
})
export class DsrDetailsComponent {
  dsr: any;

  constructor(
    private dsrDetailsService: DsrDetailsService,
    private activatedRoute: ActivatedRoute,
    private route: Router,
    private alertService: AlertService,
    private location: Location,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    const mobile = this.activatedRoute?.snapshot?.params['mobile'];
    if (mobile) {
      this.getDsrDetails(mobile);
    }
  }

  getDsrDetails(mobile: any) {
    this.dsrDetailsService.getDsrDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.dsr = res.body.data;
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
        this.route.navigate(['/admin', 'dsr/pending-list']);
      },
    });
  }

  goBack(): void {
    this.location.back();
  }

  getImageUrl(imageUrl: string) {
    return this.commonService.getImageUrl(imageUrl);
  }
}
