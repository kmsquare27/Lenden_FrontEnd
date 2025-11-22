import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MenuItem ,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CampaignService } from '../campaign.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Campaign, CampaignFilter } from '../campaign.model';
import { catchError, of } from 'rxjs';

@Component({
    selector: 'app-campaign-draft',
    templateUrl: './campaign-draft.component.html',
    styleUrls: ['./campaign-draft.component.scss'],
    standalone: false
})

export class CampaignDraftComponent {
  queryModel: CampaignFilter = new CampaignFilter(0, 10);
  totalSize: number = 0;
  currentRequestData!: Campaign;
  items!: MenuItem[];
  comments: string = '';
  statusList: any;
  categoryTypes: any;
  campaignAppliedTypes: any;
  ownerShipTypes: any;
  updateOptions: any;
  campaignCategories: any[] = [];
  actionValue!: number;
  menus: any;
  campaignDrafts: Campaign[] = [];
  dialogIndex!: number;
  showDialog!: boolean;

  constructor(
    private commonService: CommonService,
    private alertService: AlertService,
    private router: Router,
    private campaignService: CampaignService,
    private activatedRoute: ActivatedRoute,
    private confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
    this.getDropDowns();
    this.statusList = [
      { label: 'Active', value: 1 },
      { label: 'Paused', value: 2 },
      { label: 'Ended', value: 3 },
      { label: 'Pending approval', value: 4 },
      { label: 'Rejected', value: 5 }
    ];

    this.ownerShipTypes = [
      { label: 'POCKET Owned', value: 1 },
      { label: 'Merchant Owned', value: 2 },
      { label: 'Partnership', value: 3 }
    ];

    this.updateOptions = [
      { label: 'Clone', value: 6 },
      { label: 'Pause', value: 2 },
      { label: 'End', value: 3 }
    ];

    this.campaignCategories = [
      { name: 'Cashback', key: 1 },
      { name: 'Cash bonus', key: 2 }
    ];
  }

  campaignFetchList() {

    this.campaignService.getDraftsDetails(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body?.data.currentPage;
        this.queryModel.pageSize = res.body?.data.pageSize;
        this.totalSize = res.body?.data.totalItems;
        this.campaignDrafts = [...res.body?.data.data];
        this.queryModel.campaignStatus = null;
        this.queryModel.campaignCategory = null;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.campaignFetchList();
  }

  onFilter(op: OverlayPanel, event: any) {

    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;
    this.campaignFetchList();
    op.toggle(event);
  }

  onReset(op: OverlayPanel, event: any) {
    this.queryModel = new CampaignFilter(0, 10);
    this.campaignFetchList();
    op.toggle(event);
  }

  closeCommentForm(op: OverlayPanel, event: any) {
    op.toggle(event);
  }

  deleteDraft(campaignId: string) {

    this.confirmationService.confirm({
      header: 'Delete',
      message: `Are you sure that you want to delete record?`,
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: 'confirm-dialog__accept',
      acceptButtonStyleClass: 'confirm-dialog__reject',
      accept: () => {
        this.campaignService.deleteDraft(campaignId)
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(res?.body?.responseMessage, res?.body?.responseCode);
              // this.queryModel.pageNumber = 0;
              this.queryModel = new CampaignFilter(0, 10);
              this.campaignFetchList();
            },
            error: (err) => {
              this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
            }
          })
      },
      reject: () => {
        this.alertService.showWarningMessage();
      }
    });
  }

  menuInit(data: any) {
    this.items = [
      {
        items: [
          {
            label: 'Edit',
            command: () => {
              this.router.navigate(['/admin/campaign', 'create', 'step-1', this.currentRequestData.campaignId]);
            }
          },
          {
            label: 'Delete',
            command: () => {
              this.deleteDraft(this.currentRequestData.campaignId);
            }
          }
        ]
      }
    ];
  }

  getDropDowns() {
    this.campaignService.getCategoryList().pipe(catchError(error => of(error)))
      .subscribe({
        next: (res: any) => {
          this.campaignAppliedTypes = res?.data
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
          this.router.navigateByUrl("/admin/campaign");
        }
      });
  }

  getCampaignAppliedLabel(Code: any) {
    return this.campaignAppliedTypes.find((item: any) => item.campaign_category_code === Code)?.campaign_category_name ?? "Unknown";
  }

  formatDate(timestamp: string) {
    return timestamp ? new Date(timestamp).toISOString().substring(0, 10) : '';
  }
}
