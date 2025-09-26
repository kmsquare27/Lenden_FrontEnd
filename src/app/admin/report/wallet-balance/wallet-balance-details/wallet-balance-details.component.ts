import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GenderEnum } from 'src/app/shared/Entity/gender.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ReportService } from '../../report.service';

@Component({
    selector: 'app-wallet-balance-details',
    templateUrl: './wallet-balance-details.component.html',
    styleUrls: ['./wallet-balance-details.component.scss'],
    standalone: false
})
export class WalletBalanceDetailsComponent {
  userIdentity: any;
  reportDetails: any;
  genders: any = GenderEnum;

  userType: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private reportService: ReportService
  ) { }

  ngOnInit(): void {
    this.userType = this.activatedRoute.snapshot.params['userType'];
    this.getDetails();
  }

  getDetails() {
    this.userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.reportService.balanceDetails(this.userType, this.userIdentity)
      .subscribe({
        next: (res: any) => {
          if(this.userType ==='merchant') this.reportDetails = res.body.data[0];
          else this.reportDetails = res.body.data;
        },
        error: (err: any) => console.error(err),
      });
  }
}
