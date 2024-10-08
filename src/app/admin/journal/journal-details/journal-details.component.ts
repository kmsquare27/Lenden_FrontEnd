import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { JournalService } from '../journal.service';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { JournalFilter } from '../journal.model';
import { catchError, forkJoin, of } from 'rxjs';
import { CbsReportService } from '../../cbs-report/cbs-report.service';

@Component({
  selector: 'app-journal-details',
  templateUrl: './journal-details.component.html',
  styleUrls: ['./journal-details.component.scss'],
})
export class JournalDetailsComponent {
  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private journalService: JournalService,
    private cbsReportService: CbsReportService
  ) {}

  journalDetails: any;

  ngOnInit() {
    this.getJounalDetails();
  }

  getJounalDetails() {
    const userIdentity = this.activatedRoute.snapshot.params['transactionId'];
    console.log("Hm", userIdentity);
    this.journalService.findJournalDetails(userIdentity).subscribe({
      next: (res: any) => {
        this.journalDetails = res.body.data;
        console.log('Here', this.journalDetails);
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
}
