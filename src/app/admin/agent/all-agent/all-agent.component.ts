import { Component } from '@angular/core';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AGENT_LIST_CONFIGS, AgentFilter } from '../agent.model';
import { AgentListBaseComponent } from '../shared/agent-list-base/agent-list-base.component';
import { AgentListBaseService } from '../shared/agent-list-base/agent-list-base.service';

@Component({
    selector: 'app-all-agent',
    templateUrl: '../shared/agent-list-base/agent-list-base.component.html',
    styleUrls: ['../shared/agent-list-base/agent-list-base.component.scss'],
    standalone: false
})
export class AllAgentComponent extends AgentListBaseComponent {
  constructor(
    protected override agentListService: AgentListBaseService,
    protected override alertService: AlertService,
    protected override commonService: CommonService
  ) {
    super(agentListService, alertService, commonService);
    this.config = AGENT_LIST_CONFIGS['all'];
  }

  override getList() {
    // Clean up empty string values to prevent unnecessary API calls
    const cleanedQueryModel = this.cleanQueryModel();

    // Create query params with cleaned data
    const queryParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined, // Don't send null, use undefined
    };

    // Ensure page number is set properly
    if (this.dataTable && queryParams.pageNumber === 0) {
      this.dataTable.first = 0;
    }

    this.agentListService.getAgentList(queryParams).subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.agents = [...res.data.data];
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;

          // Force paginator to first page when filtering
          if (
            this.dataTable &&
            this.dataTable.first !== 0 &&
            this.queryModel.pageNumber === 0
          ) {
            setTimeout(() => {
              this.dataTable.first = 0;
            });
          }
        } else {
          this.alertService.showErrorMessage('Failed to load agents');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load agents');
      },
    });
  }

  /**
   * Clean query model by removing empty strings and null values
   * This prevents unnecessary API calls with empty parameters
   */
  private cleanQueryModel(): AgentFilter {
    const cleaned = { ...this.queryModel };

    // Clean string fields - convert empty strings to undefined
    if (cleaned.userIdentity === '' || cleaned.userIdentity === null) {
      cleaned.userIdentity = undefined;
    }

    if (cleaned.nid === '' || cleaned.nid === null) {
      cleaned.nid = undefined;
    }

    // Clean date fields - ensure they're properly formatted or undefined
    if (!cleaned.dob) {
      cleaned.dob = undefined;
    }

    if (!cleaned.fromDate) {
      cleaned.fromDate = undefined;
    }

    if (!cleaned.toDate) {
      cleaned.toDate = undefined;
    }

    if (!cleaned.distributorIdentity) {
      cleaned.distributorIdentity = undefined;
    }

    if (!cleaned.dsrIdentity) {
      cleaned.dsrIdentity = undefined;
    }

    return cleaned;
  }

  /**
   * Check if any filter criteria is applied
   */
  private hasActiveFilters(): boolean {
    const cleaned = this.cleanQueryModel();
    return !!(
      this.selectedStatus ||
      cleaned.userIdentity ||
      cleaned.nid ||
      cleaned.dob ||
      cleaned.fromDate ||
      cleaned.toDate ||
      cleaned.distributorIdentity ||
      cleaned.dsrIdentity
    );
  }

  // Override onReset to ensure it clears status and reloads all data
  override onReset(op: any, event: Event) {
    event.preventDefault();
    this.selectedStatus = null;
    this.queryModel = new AgentFilter(0, 10);

    // Reset table pagination
    if (this.dataTable) {
      this.dataTable.first = 0;
    }

    // Reload all data without any filters
    this.getList();
    op.hide();
  }

  // Override onFilter to allow filtering with any combination of fields
  override onFilter(op: any, event: Event) {
    event.preventDefault();

    // Check if any filter criteria is provided
    if (this.hasActiveFilters()) {
      // Reset pagination explicitly
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;

      // Reset table pagination
      if (this.dataTable) {
        this.dataTable.first = 0;
      }

      // Apply filters and get data
      this.getList();
    } else {
      // If no filters are applied, show a message or load all data
      this.alertService.showCommonAlertMessage(
        'Please select at least one filter criteria',
        'E100000'
      );
      return;
    }

    op.hide();
  }
  override exportAgentList() {
    if (this.isExporting) return;
    this.isExporting = true;
    const cleanedQueryModel = this.cleanQueryModel();
    const exportParams = {
      ...cleanedQueryModel,
      status: this.selectedStatus || undefined,
    };

    this.agentListService.exportAgentList(exportParams).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
      complete: () => {
        this.isExporting = false;
      },
    });
  }
}
