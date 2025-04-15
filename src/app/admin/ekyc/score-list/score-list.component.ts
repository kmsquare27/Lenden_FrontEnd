import { data } from './../../cbs-report/trail-balance/trail-balance-form/trail-balance-form.component';
import { Component } from '@angular/core';
import { ConfiguredScore } from '../ekyc.model';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ConfirmationService } from 'primeng/api';
import { CommonService } from 'src/app/shared/services/common.service';
import { EkycService } from '../ekyc.service';

@Component({
  selector: 'app-score-list',
  templateUrl: './score-list.component.html',
  styleUrls: ['./score-list.component.scss'],
})
export class ScoreListComponent {
  queryModel: any = [];
  loadData($event: any) {
    throw new Error('Method not implemented.');
  }
  configuredScoreList: ConfiguredScore[] = [];
  totalSize: number = 0;
  isLoading: boolean = false;
  selectedScoreConfig: any;
  showDialog: boolean = false;
  cancelHover: boolean = false;

  displayData: any;
  Remarks: any;

  constructor(
    public router: Router,
    protected activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    protected confirmationService: ConfirmationService,
    protected commonService: CommonService,
    protected ekycService: EkycService
  ) {
    this.totalSize = this.configuredScoreList.length;
  }

  ngOnInit(): void {
    this.getConfiguredScoreList();
  }

  protected getConfiguredScoreList() {
    this.ekycService.getKycScores().subscribe({
      next: (res: any) => {
        console.log('Full API response (staging):', res);
        this.configuredScoreList = res.data;
        console.log('Configured Score List:', this.configuredScoreList);
        this.totalSize = this.configuredScoreList.length;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  onEditClick(row: any) {
    // Clone the row to prevent changes from being visible before saving
    this.selectedScoreConfig = { ...row };
    this.showDialog = true;
  }

  onSaveToggle() {
    this.ekycService
      .updateScoreConfig(
        this.selectedScoreConfig,
        this.displayData,
        this.Remarks
      )
      .subscribe({
        next: (response) => {
          this.showDialog = false;
          this.loadData({});
        },
        error: (err) => {
          console.error(err);
        },
      });
  }
}
