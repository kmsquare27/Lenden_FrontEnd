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

  constructor(
    private disputeService: DisputeService,

    private alertService: AlertService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.fetchAccountAndSetRole();
  }

  private fetchAccountAndSetRole(): void {
    this.disputeService.fetchAccount().subscribe({
      next: (account) => {
        const roleId = account.data?.roleList?.[0]?.roleId;
        this.queryModel.role = roleId ?? null;
        // Trigger the table's lazy load manually
        this.loadDisputes({
          first: this.first,
          rows: this.rows,
          sortField: this.sortField,
          sortOrder: this.sortOrder === 'asc' ? 1 : -1,
        });
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(err);
      },
    });
  }

  loadDisputes(event?: LazyLoadEvent): void {
    this.isLoading = true;

    // Always use event parameters if available
    if (event) {
      this.first = event.first ?? 0;
      this.rows = event.rows ?? 10;
      this.queryModel.pageNumber = Math.floor(this.first / this.rows);
      this.queryModel.pageSize = this.rows;

      if (event.sortField) {
        this.sortField = event.sortField;
        this.sortOrder = event.sortOrder === 1 ? 'asc' : 'desc';
        this.queryModel.sortBy = this.sortField;
        this.queryModel.sortOrder = this.sortOrder;
      }
    }

    this.queryModel.search = this.searchQuery;

    this.disputeService.getDisputes(this.queryModel).subscribe({
      next: (res) => {
        this.disputes = res.data.data; // Access nested data array
        this.totalRecords = res.data.totalItems; // Get total items from response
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
    this.loadDisputes();
  }

  applyFilter(): void {
    this.loadDisputes();
  }

  toggleSort(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.loadDisputes();
  }
  viewDisputeDetails(dispute: any) {
    this.router.navigate(
      ['admin/dispute//dispute-details', dispute.complainRefNo],
      {
        state: { disputeData: dispute },
      }
    );
  }
}
