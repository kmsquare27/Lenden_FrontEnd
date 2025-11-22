import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ReportService } from '../../report.service';
import { GenderEnum } from 'src/app/shared/Entity/gender.enum';

@Component({
    selector: 'app-customer-report-details',
    templateUrl: './customer-report-details.component.html',
    styleUrls: ['./customer-report-details.component.scss'],
    standalone: false
})
export class CustomerReportDetailsComponent {

  userIdentity: any;
  reportDetails: any;
  genders: any = GenderEnum;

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
    this.reportService.find('customer', this.userIdentity)
      .subscribe({
        next: (res: any) => {
          this.reportDetails = res.body.data;

        },
        error: (err: any) => console.error(err),
      });
  }
}
