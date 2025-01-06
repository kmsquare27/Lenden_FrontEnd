import { Component } from '@angular/core';
import { ConfirmationService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DsrListService } from './dsr-list.service';

@Component({
  selector: 'app-dsr-list',
  templateUrl: './dsr-list.component.html',
  styleUrls: ['./dsr-list.component.scss'],
})
export class DsrListComponent {
  dsrList: any[] = [];
  totalSize: number = 0;
  queryModel: any = {
    pageSize: 10,
  };

  constructor(
    private dsrListService: DsrListService,
    private confirmationService: ConfirmationService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.dsrListService.getDsrList().subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.dsrList = res.data.data;
          this.totalSize = res.data.totalItems;
        } else {
          this.alertService.showErrorMessage('Failed to load DSRs');
        }
      },
      error: (error) => {
        this.alertService.showErrorMessage('Failed to load DSRs');
      },
    });
  }

  confirmApproval(dsr: any) {
    this.confirmationService.confirm({
      message: 'Do you want to approve?',
      accept: () => {
        this.dsrListService.approveDsr(dsr.phoneNumber).subscribe({
          next: (res) => {
            if (res.responseCode === 'S100000') {
              this.loadData();
              this.alertService.showSuccessMessage('DSR approved successfully');
            } else {
              this.alertService.showErrorMessage('Failed to approve DSR');
            }
          },
          error: (error) => {
            this.alertService.showErrorMessage('Failed to approve DSR');
          },
        });
      },
    });
  }
}
