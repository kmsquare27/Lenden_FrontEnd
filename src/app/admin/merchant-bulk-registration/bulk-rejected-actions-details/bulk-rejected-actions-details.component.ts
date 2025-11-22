import { MerchantBulkRegistrationService } from './../merchant-bulk-registration.service';
import { Component, ViewChild } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { Router, ActivatedRoute } from '@angular/router';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { AlertService } from 'src/app/shared/services/alert.service';
import { BulkRegistrationEkycDetailsComponent } from '../bulk-registration-ekyc-details/bulk-registration-ekyc-details.component';

@Component({
    selector: 'app-bulk-rejected-actions-details',
    templateUrl: './bulk-rejected-actions-details.component.html',
    styleUrls: ['./bulk-rejected-actions-details.component.scss'],
    providers: [DialogService],
    standalone: false
})
export class BulkRejectedActionsDetailsComponent {
  details: any[] = [];
  isLoading = false;
  ascending = true;
  batchId: any;
  fileName: string | any;
  userType: any = 'merchant';
  isActive: any;
  remarks: any = '';
  @ViewChild('op', { static: false }) overlayPanel: OverlayPanel | undefined;
  walletNo: any = '';
  filteredMerchant: any[] = [];
  active: any;

  status = [
    { value: 1, name: 'INITIATE' },
    { value: 2, name: 'BATCH CREATION SUCCESS' },
    { value: 3, name: 'PRE VALIDATION SUCCESS' },
    { value: 4, name: 'PRE VALIDATION FAILED' },
    { value: 5, name: 'SYSTEM VALIDATION SUCCESS' },
    { value: 6, name: 'SYSTEM VALIDATION FAILED' },
    { value: 7, name: 'EKYC VALIDATION SUCCESS' },
    { value: 8, name: 'EKYC VALIDATION FAILED' },
    { value: 9, name: 'MAKER APPROVED' },
    { value: 10, name: 'MAKER CANCELLED' },
    { value: 11, name: 'CHECKER APPROVED' },
    { value: 12, name: 'CHECKER REJECTED' },
    { value: 13, name: 'MERCHANT REGISTRATION SUCCEED' },
    { value: 14, name: 'MERCHANT REGISTRATION FAILED' },
  ];
  ref: DynamicDialogRef | any;

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private merchantService: MerchantBulkRegistrationService
  ) {}

  ngOnInit() {
    this.getDetails();
  }

  protected getDetails() {
    this.batchId = this.activatedRoute.snapshot.params['batchId'];
    this.fileName = this.activatedRoute.snapshot.params['fileName'];
    this.isActive = this.activatedRoute.snapshot.params['isActive'];
    this.merchantService
      .getRejectedSingleMerchantBatchFileDetails(this.batchId, this.fileName)
      .subscribe({
        next: (res: any) => {
          this.details = [...res.data];
          this.filteredMerchant = this.details;
        },
        error: (err: any) => {
          this.alertService.showErrorMessage(err);
        },
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.getDetails();
  }

  protected showDetails(data: any) {
    this.ref = this.dialogService.open(BulkRegistrationEkycDetailsComponent, {
      data,
      header: data.featureCode,
      width: '70%',
      maximizable: true,
    });

    this.ref.onClose.subscribe((data: any) => {
      this.getDetails();
    });
  }

  protected onFilter(op: any, event: any) {
    this.filteredMerchant = this.details.filter((merchant: any) =>
      merchant.walletNo.toLowerCase().includes(this.walletNo.toLowerCase())
    );

    op.hide();
  }

  protected onReset(op: any, event: any) {
    this.walletNo = '';
    op.hide();
    this.getDetails();
  }
}
