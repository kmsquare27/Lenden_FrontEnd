import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ReportService } from '../../report.service';
import { GenderEnum } from 'src/app/shared/Entity/gender.enum';

@Component({
    selector: 'app-merchant-report-details',
    templateUrl: './merchant-report-details.component.html',
    styleUrls: ['./merchant-report-details.component.scss'],
    standalone: false
})
export class MerchantReportDetailsComponent {
  userIdentity: any;
  reportDetails: any;
  genders: any = GenderEnum;
  status = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Password Need To Reset' },
    { value: 3, name: 'Account Restricted' },
    { value: 4, name: 'Account Temporary Blocked' },
    { value: 5, name: 'Account Closed' },
    { value: 6, name: 'Password Expired' },
    { value: 7, name: 'Basic User' },
    { value: 8, name: 'Unauthorized User' },
    { value: 9, name: 'User Pin Not Set' },
    { value: 10, name: 'Unauthorized User Force Password Change' },
    { value: 11, name: 'Device Binding Needed' },
    { value: 12, name: 'User Pin Reset' },
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private reportService: ReportService
  ) { }

  ngOnInit(): void {
    this.getDetails();
  }

  getDetails() {
    this.userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.reportService.find('merchant', this.userIdentity)
      .subscribe({
        next: (res: any) => {
          this.reportDetails = res.body.data;

        },
        error: (err: any) => console.error(err),
      });
  }

  getStatusLabel(value: any) {
    return this.status.find(el => el.value === value)?.name;
  }
}
