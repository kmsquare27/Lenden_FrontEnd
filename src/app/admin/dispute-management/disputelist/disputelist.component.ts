import { Component, OnInit } from '@angular/core';
import { LazyLoadEvent } from 'primeng/api';
import { DisputeService } from '../dispute.service';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ComplainFilter } from '../dispute-management.model';
import { InputTextModule } from 'primeng/inputtext';
import { Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-dispute-list',
  templateUrl: './disputelist.component.html',
  styleUrls: ['./disputelist.component.scss'],
  standalone: true,
  imports: [CommonModule, TableModule, FormsModule, InputTextModule],
})
export class DisputeListComponent implements OnInit {
  disputes: any[] = [];
  totalRecords = 0;
  rows = 10;
  first = 0;
  isLoading = false;
  searchQuery = '';
  sortField = 'createdDate';
  sortOrder = 'desc';
  queryModel: ComplainFilter = new ComplainFilter(0, 10);
  allDisputes: any[] = [];
  filteredDisputes: any[] = [];
  userRoleId: number | null = null;
  showButton = false;

  constructor(
    private disputeService: DisputeService,

    private alertService: AlertService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchAccountAndSetRole();
    this.checkRaiseButtonVisibility();
  }

  private fetchAccountAndSetRole(): void {
    this.disputeService.fetchAccount().subscribe({
      next: (account) => {
        const roleId = account.data?.roleList?.[0]?.roleId;
        this.userRoleId = roleId ?? null;
        this.queryModel.role = roleId ?? null;
        this.loadDisputes();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }
  private checkRaiseButtonVisibility() {
    this.disputeService.fetchAccount().subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          const roles = response.data.roleList || [];
          console.log(
            'Fetched Roles:',
            roles.map((role) => role.roleName)
          );

          const hasCustomerCareRole = roles.some((role) => {
            const name = role.roleName?.toLowerCase().trim();
            console.log('Checking role:', name);
            return name === 'customer-care';
          });

          this.showButton = hasCustomerCareRole;
          console.log('hasCustomerCareRole:', hasCustomerCareRole);
          console.log('showButton:', this.showButton);
        } else {
          console.warn('Unexpected response code:', response.responseCode);
        }
      },
      error: (error) => {
        console.error('Error fetching account:', error);
      },
    });
  }

  loadDisputes(): void {
    this.isLoading = true;

    this.queryModel.pageNumber = 0;
    this.queryModel.pageSize = 10;

    this.disputeService.getDisputes(this.queryModel).subscribe({
      next: (res) => {
        this.allDisputes = res.data.data;
        this.filteredDisputes = [...this.allDisputes];
        this.totalRecords = this.filteredDisputes.length;
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      },
    });
  }

  getStatusText(status: number): string {
    switch (status) {
      case 0:
        return 'Initiated';
      case 1:
        return 'Pending';
      case 2:
        return 'Resolved';
      default:
        return 'Unknown';
    }
  }

  getStatusClass(status: number): string {
    switch (status) {
      case 0:
        return 'status-initiated';
      case 1:
        return 'status-pending';
      case 2:
        return 'status-resolved';
      default:
        return '';
    }
  }
  getElapsedTimeDisplay(createdDate: string | Date): string {
    const created = new Date(createdDate);
    const now = new Date();
    const diffInMs = now.getTime() - created.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays > 0) {
      return `${diffInDays} day${diffInDays !== 1 ? 's' : ''}`;
    } else {
      return `${diffInHours} hour${diffInHours !== 1 ? 's' : ''}`;
    }
  }

  onSearchInput(): void {
    this.applyFilter();
  }

  applyFilter(): void {
    if (!this.searchQuery) {
      this.filteredDisputes = [...this.allDisputes];
    } else {
      const query = this.searchQuery.toLowerCase();
      this.filteredDisputes = this.allDisputes.filter(
        (dispute) =>
          dispute.userIdentity?.toLowerCase().includes(query) ||
          dispute.transactionRefNo?.toLowerCase().includes(query) ||
          dispute.complainRefNo?.toLowerCase().includes(query)
      );
    }
    this.totalRecords = this.filteredDisputes.length;
  }

  toggleSort(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.loadDisputes();
  }
  viewDisputeDetails(dispute: any) {
    this.router.navigate(
      ['admin/complain/dispute-details', dispute.complainRefNo],
      {
        state: { disputeData: dispute },
      }
    );
  }
  navigateToRaiseComplaint() {
    this.router.navigate(['admin/complain/create']);
  }
}
