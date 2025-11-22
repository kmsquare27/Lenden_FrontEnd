import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { AlertService } from 'src/app/shared/services/alert.service';
import { AgentRegistrationService } from '../../agent-registration.service';
import { AgentDetailsService } from '../agent-details.service';

@Component({
    selector: 'app-agent-edit-dialog',
    template: `
    <form
      [formGroup]="editForm"
      (ngSubmit)="onSubmit()"
      class="flex flex-col h-full"
    >
      <!-- Main Content -->
      <div class="p-4 flex-grow">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Distributor Field -->
          <div class="field">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Distributor Wallet No <span class="text-red-500">*</span>
            </label>
            <p-dropdown
              [options]="distributorList"
              formControlName="DistributorWalletNo"
              optionLabel="label"
              optionValue="value"
              [filter]="true"
              filterBy="label"
              placeholder="Select Distributor"
              (onChange)="onDistributorChange($event)"
              [showClear]="true"
              class="w-full"
              [style]="{ width: '100%' }"
            ></p-dropdown>
          </div>

          <!-- DSR Field -->
          <div class="field">
            <label class="block text-sm font-medium text-gray-700 mb-2">
              DSR Wallet No <span class="text-red-500">*</span>
            </label>
            <p-dropdown
              [options]="dsrList"
              formControlName="DSRWalletNo"
              optionLabel="label"
              optionValue="value"
              [filter]="true"
              filterBy="label"
              placeholder="Select DSR"
              [showClear]="true"
              [disabled]="!editForm.get('DistributorWalletNo')?.value"
              class="w-full"
              [style]="{ width: '100%' }"
            ></p-dropdown>
          </div>
        </div>
      </div>

      <!-- Footer with Update Button -->
      <div class="px-6 py-4 flex justify-end">
        <button
          [disabled]="editForm.invalid"
          class="btn btn-primary"
          type="button"
          (click)="onSubmit()"
        >
          Update
        </button>
      </div>
    </form>
  `,
    styles: [
        `
      :host ::ng-deep {
        .p-dropdown {
          width: 100%;
        }
        .p-dropdown-panel {
          width: 100%;
          max-width: 100%;
        }
        .p-dropdown-filter {
          width: 100%;
        }
      }
    `,
    ],
    standalone: false
})
export class AgentEditDialogComponent implements OnInit {
  editForm!: FormGroup;
  data: any;
  distributorList: any[] = [];
  dsrList: any[] = [];
  loadingDistributors: boolean = false;
  loadingDSR: boolean = false;

  constructor(
    private fb: FormBuilder,
    private config: DynamicDialogConfig,
    private ref: DynamicDialogRef,
    private agentRegistrationService: AgentRegistrationService,
    private alertService: AlertService,
    private agentDetailsService: AgentDetailsService
  ) {
    this.data = this.config.data;
  }

  ngOnInit() {
    this.editForm = this.fb.group({
      DistributorWalletNo: ['', Validators.required],
      DSRWalletNo: ['', Validators.required],
    });

    this.getDistributorList();

    // If we have current values, set them
    if (this.data.currentDistributor) {
      this.editForm.patchValue({
        DistributorWalletNo: this.data.currentDistributor,
      });
      this.getDSRList(this.data.currentDistributor);
    }
    if (this.data.currentDsr) {
      this.editForm.patchValue({
        DSRWalletNo: this.data.currentDsr,
      });
    }
  }

  getDistributorList() {
    this.loadingDistributors = true;
    this.agentRegistrationService.getDistributorList().subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          this.distributorList = response.data.map((distributor: any) => ({
            label: `${distributor.walletNo} | ${distributor.fullName}`,
            value: distributor.walletNo,
          }));
        }
        this.loadingDistributors = false;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage);
        this.loadingDistributors = false;
      },
    });
  }

  getDSRList(distributorWalletNo: string) {
    this.loadingDSR = true;
    this.agentRegistrationService.getDSRList(distributorWalletNo).subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          this.dsrList = response.data.map((dsr: any) => ({
            label: `${dsr.walletNo} - ${dsr.fullName}`,
            value: dsr.walletNo,
          }));
        }
        this.loadingDSR = false;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage);
        this.loadingDSR = false;
      },
    });
  }

  onDistributorChange(event: any) {
    const selectedWalletNo = event.value;
    if (selectedWalletNo) {
      this.getDSRList(selectedWalletNo);
      // Clear DSR selection when distributor changes
      this.editForm.patchValue({ DSRWalletNo: null });
    } else {
      this.dsrList = [];
      this.editForm.patchValue({ DSRWalletNo: null });
    }
  }

  onSubmit() {
    if (this.editForm.valid) {
      const payload = {
        agentWalletNo: this.data.agentId,
        distributorWalletNo: this.editForm.value.DistributorWalletNo,
        dsrWalletNo: this.editForm.value.DSRWalletNo,
      };
      this.agentDetailsService.updateDsrDistributor({
        data:payload,
        displayData: JSON.stringify(payload, null, 2),
        remarksDetails: `Distributor changed from ${this.data.currentDistributor || 'N/A'} to ${this.editForm.value.DistributorWalletNo || 'N/A'}, DSR changed from ${this.data.currentDsr || 'N/A'} to ${this.editForm.value.DSRWalletNo || 'N/A'}`,
      }).subscribe({
        next: (response: any) => {
          if (response.body.responseCode.startsWith('S')) {
            this.alertService.showCommonAlertMessage(
              response.body.responseMessage,
              response.body.responseCode
            );
            this.ref.close(true);
          } else {
            this.alertService.showCommonAlertMessage(
              response.body.responseMessage,
              response.body.responseCode
            );
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
    }
  }

  onCancel() {
    this.ref.close();
  }
}
