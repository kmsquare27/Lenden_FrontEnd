import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from 'primeng/dynamicdialog';
import { formatNumberWithFourDecimals, IMAGE_BASE_URL } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AgentDetailsService } from './agent-details.service';
import { AgentEditDialogComponent } from './agent-edit-dialog/agent-edit-dialog.component';

@Component({
    selector: 'app-agent-details',
    templateUrl: './agent-details.component.html',
    styleUrls: ['./agent-details.component.scss'],
    providers: [DialogService],
    standalone: false
})
export class AgentDetailsComponent {
  agent: any;
  imageLoadingStates: { [key: string]: boolean } = {};
  isLoading: boolean = false;
  imageUrls: { [key: string]: string } = {};
  bankInfo: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  constructor(
    private activatedRoute: ActivatedRoute,
    private agentDetailsService: AgentDetailsService,
    private route: Router,
    private alertService: AlertService,
    private location: Location,
    private commonService: CommonService,
    private dialogService: DialogService
  ) {}

  ngOnInit(): void {
    const mobile = this.activatedRoute?.snapshot?.params['mobile'];
    if (mobile) {
      this.getAgentDetails(mobile);
      this.getAgentBankList(mobile);
    }
  }
  getAgentBankList(mobile: any) {
    this.agentDetailsService.getAgentBankList(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.bankInfo = res.body.data?.data[0];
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
      },
    });
  }

  getAgentDetails(mobile: any) {
    this.agentDetailsService.getAgentDetails(mobile).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.agent = res.body.data;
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
        this.route.navigate(['/admin', 'agent/pending-list']);
      },
    });
  }

  preloadImages() {
    const imageKeys = [
      'nidFrontImageData',
      'nidBackImageData',
      'signatureImageData',
      'liveSelfieImageData',
    ];

    imageKeys.forEach((key) => {
      const imageData = this.agent?.ekycData?.[key];
      if (imageData) {
        this.imageLoadingStates[key] = true;
        const url = this.commonService.getImageUrl(imageData);
        this.imageUrls[key] = url;

        const img = new Image();
        img.onload = () => {
          this.imageLoadingStates[key] = false;
        };
        img.onerror = () => {
          this.imageLoadingStates[key] = false;
        };
        img.src = url;
      }
    });
  }

  getImageUrl(path: string): string {
    if (!path) return '';
    return IMAGE_BASE_URL + path;
  }

  isImageLoading(path: string): boolean {
    if (!path) return false;
    return this.imageLoadingStates[path] || false;
  }
  goBack(): void {
    this.location.back();
  }
  navigateToEdit() {
    this.route.navigate(['/admin/agent/details', this.agent.phoneNo, 'edit']);
  }
  openDistributorEditModal() {
    const ref = this.dialogService.open(AgentEditDialogComponent, {
      header: 'Edit Distributor & DSR',
      width: '650px',
      height: '600px',
      data: {
        agentId: this.agent?.phoneNo,
        currentDistributor: this.agent?.userDetails?.distributorWalletNo,
        currentDsr: this.agent?.userDetails?.dsrWalletNo,
      },
    });

    ref.onClose.subscribe((result) => {
      if (result) {
        this.getAgentDetails(this.agent?.phoneNo);
      }
    });
  }
}
