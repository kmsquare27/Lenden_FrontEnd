import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DistributorDetailsService } from './distributor-details.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Component({
  selector: 'app-distributor-details',
  templateUrl: './distributor-details.component.html',
  styleUrls: ['./distributor-details.component.scss'],
})
export class DistributorDetailsComponent {
  distributor: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private distributorDetailsService: DistributorDetailsService,
    private route: Router,
    private alertService: AlertService,
    private location: Location,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    const mobile = this.activatedRoute?.snapshot?.params['mobile'];
    if (mobile) {
      this.getDistributorDetails(mobile);
    }
  }

  getDistributorDetails(mobile: any) {
    this.distributorDetailsService.getDistributorDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.distributor = res.body.data;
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
        this.route.navigate(['/admin', 'distributor/pending-list']);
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
