import { Component, OnInit } from '@angular/core';
import { TrasactionFeatureMappingService } from '../trasaction-feature-mapping.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { QueryModel } from 'src/app/shared/common/query.model';
import { LazyLoadEvent } from 'primeng/api';
import { Router } from '@angular/router';

@Component({
  selector: 'app-transaction-feature-mapping-list',
  templateUrl: './transaction-feature-mapping-list.component.html',
  styleUrls: ['./transaction-feature-mapping-list.component.scss'],
  standalone: false,
})
export class TransactionFeatureMappingListComponent implements OnInit {
  mappings: any[] = [];
  totalRecords: number = 0;
  loading: boolean = false;
  rows: number = 10;
  currentPage: number = 0;
  searchQuery: string = '';
  isAscendingSort: boolean = true;

  queryParams = {
    fromDate: '',
    toDate: '',
    paymentCode: '',
    paymentName: '',
    categoryName: '',
    featureName: '',
    groupCode: '',
  };

  constructor(
    private mappingService: TrasactionFeatureMappingService,
    private alertService: AlertService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadMappings();
  }

  loadMappings(page: number = 0): void {
    this.loading = true;
    const queryModel = new QueryModel(page, this.rows);

    const payload = {
      ...queryModel,
      ...this.queryParams,
    };

    this.mappingService.getTransactionFeatureMappings(payload).subscribe({
      next: (res) => {
        if (res.responseCode === 'S100000') {
          this.mappings = res.data.data;
          this.totalRecords = res.data.totalItems;
          this.currentPage = res.data.currentPage;
        } else {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
        this.loading = false;
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.responseMessage,
          err.responseCode
        );
        this.loading = false;
      },
    });
  }

  onLazyLoad(event: LazyLoadEvent): void {
    const page = event.first! / event.rows!;
    this.rows = event.rows!;
    this.loadMappings(page);
  }
  onSearchInput(): void {
    if (!this.searchQuery) {
      this.loadMappings();
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.mappings = this.mappings.filter(
      (mapping) =>
        mapping.paymentCode.toLowerCase().includes(query) ||
        mapping.paymentName.toLowerCase().includes(query) ||
        (mapping.transactionRefNo &&
          mapping.transactionRefNo.toLowerCase().includes(query))
    );
  }

  toggleSort(): void {
    this.isAscendingSort = !this.isAscendingSort;
    this.sortMappings();
  }

  sortMappings(): void {
    this.mappings.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      return this.isAscendingSort ? dateA - dateB : dateB - dateA;
    });
  }

  applyFilter(): void {
    this.loadMappings();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  }

  navigateToCreateForm(): void {
    console.log('button clicked');
    this.router.navigate(['admin/transaction-feature-mapping/create']);
  }

  navigateToEditForm(mappingId: string): void {
    this.router.navigate(['admin/transaction-feature-mapping/edit', mappingId]);
  }
}
