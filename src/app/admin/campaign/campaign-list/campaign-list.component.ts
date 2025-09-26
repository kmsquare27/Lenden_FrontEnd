import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MenuItem ,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CampaignService } from '../campaign.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Campaign, CampaignFilter, Status } from '../campaign.model';
import { catchError, of } from 'rxjs';
import { CbsReportService } from '../../cbs-report/cbs-report.service';

@Component({
    selector: 'app-campaign-list',
    templateUrl: './campaign-list.component.html',
    styleUrls: ['./campaign-list.component.scss'],
    standalone: false
})

export class CampaignListComponent {
  queryModel: CampaignFilter = new CampaignFilter(0, 10);
  totalSize: number = 0;
  currentRequestData!: Campaign;
  items!: MenuItem[];
  comments: string = '';
  statusList!: Status[];
  categoryTypes: any;
  campaignAppliedTypes: any;
  ownerShipTypes!: Status[];
  updateOptions!: Status[];
  campaignCategories: any[] = [];
  actionValue!: number;
  menus: any;
  campaignList!: Campaign[];
  dialogIndex!: number;
  showDialog!: boolean;
  dialogData: any;
  display: boolean = false;
  userIdentityList: any;
  targetUserList: any;
  showUsersList!: boolean;
  glTypes: any;

  constructor(
    private commonService: CommonService,
    private alertService: AlertService,
    private router: Router,
    private campaignService: CampaignService,
    private activatedRoute: ActivatedRoute,
    private confirmationService: ConfirmationService,
    private cbsReportService: CbsReportService
  ) { }

  ngOnInit(): void {
    this.getDropDowns();
    this.statusList = [
      { label: 'Active', value: 1 },
      { label: 'Paused', value: 2 },
      { label: 'Ended', value: 3 },
      { label: 'Pending Approval', value: 4 },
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

    this.campaignService.queryAll(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body?.data.currentPage;
        this.queryModel.pageSize = res.body?.data.pageSize;
        this.totalSize = res.body?.data.totalItems;
        this.campaignList = [...res.body?.data.data ?? [] ];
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

  updateStatus(campaignId: any, actionValue: number) {

    this.confirmationService.confirm({
      // header: 'Update Status',
      message: `Are you sure that you want to change status?`,
      icon: 'pi pi-exclamation-triangle',
      // rejectButtonStyleClass: status === 2 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      // acceptButtonStyleClass: 'confirm-dialog__accept',
      accept: () => {
        const payload = {
          campaignId: campaignId,
          status: actionValue,
          remarks: this.comments
        }
        this.campaignService.updateStatus(payload)
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(res?.body?.responseMessage, res?.body?.responseCode);
              this.queryModel.pageNumber = 0;
              this.comments = '';
              this.campaignFetchList();
            },
            error: (err) => {
              this.comments = '';
              this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
            }
          })
      },
      reject: () => {
        this.comments = '';
        this.alertService.showWarningMessage();
      }
    });
  }

  menuInit(data: any) {
    this.items = [
      {
        items: [
          {
            label: 'Active',
            disabled: data === 1 || data === 5,
            command: () => {
              this.updateStatus(this.currentRequestData.campaignId, 1);
            }
          },
          {
            label: 'Clone',
            disabled: data === 6,
            command: () => {
              this.updateStatus(this.currentRequestData.campaignId, 6);
            }
          },
          {
            label: 'Pause',
            disabled: data === 2 || data === 5,
            command: () => {
              this.updateStatus(this.currentRequestData.campaignId, 2);
            }
          },
          {
            label: 'End',
            disabled: data === 3 || data === 5,
            command: () => {
              this.updateStatus(this.currentRequestData.campaignId, 3);
            }
          },
          // {
          //   label: 'Pending Approval',
          //   disabled: data === 4,
          //   command: () => {
          //     this.updateStatus(this.currentRequestData.campaignId, 4);
          //   }
          // }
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
  
  showDialogBox(campaignId: string) {
    this.getGlList();

    this.campaignService.getCampaignDetails(campaignId)
      .subscribe({
        next: (res: any) => {
          this.dialogData = res?.body?.data;
          this.display = true;
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
        }
      });
  }

  closeDialogBox() {
    this.display = false;
  }

  getCampaignAppliedLabel(Code: any) {
    return this.campaignAppliedTypes.find((item: any) => item.campaign_category_code === Code)?.campaign_category_name ?? "Unknown";
  }

  formatDate(timestamp: string) {
    return timestamp ? new Date(timestamp).toISOString().substring(0, 10) : '';
  }

  getBillerLabel(appliedCategoryCode: string, billerType: string): string {
    const category = this.campaignAppliedTypes.find((item: any) => item.campaign_category_code === appliedCategoryCode);
    return category?.options?.find((item: any) => item.identifier_code === billerType)?.identifier_name ?? '';
  }

  getStatusLabel(value: number): string | undefined {
    const status = this.statusList.find(status => status.value === value);
    return status ? status.label : 'Unknown';
  }

  userIdList(list: any) {
    this.userIdentityList = list;
    this.showUsersList = true;
  }

  targetUsers(list: any) {
    this.targetUserList = list;
  }

  getGlList() {
    this.campaignService.getAllGlAccounts().pipe(catchError(error => of(error)))
      .subscribe({
        next: (res: any) => {
          this.glTypes = res?.data
        },
        error: (err: any) => {
          this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
        }
      });
  }

  getGlLabel(code: any, sign: number) {
    if (code && sign == 1)
      code = 1060;
    else if (code && sign == 2)
      code = 1030;

    const status = this.glTypes.find((status: any) => status.code === code);
    return status ? status.name : '';
  }
}
