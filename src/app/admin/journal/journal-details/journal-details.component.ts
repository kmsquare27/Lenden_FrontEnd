import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { DataTableConfig } from 'src/app/shared/models/data-table-config.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';

import { JournalService } from '../journal.service';

@Component({
  selector: 'app-journal-details',
  templateUrl: './journal-details.component.html',
  styleUrls: ['./journal-details.component.scss'],
  standalone: false,
})
export class JournalDetailsComponent implements OnInit {
  // Table configuration
  tableConfig!: DataTableConfig;

  // Data
  journalDetails: any[] = [];
  loading = false;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private journalService: JournalService
  ) {}

  ngOnInit(): void {
    this.initializeTableConfig();
    this.getJournalDetails();
  }

  private initializeTableConfig(): void {
    this.tableConfig = {
      tableId: 'journal-details-table',

      // Column definitions
      columns: [
        {
          field: 'rowIndex',
          header: 'SL',
          width: '80px',
          filterable: false,
        },
        {
          field: 'glAccountName',
          header: 'GL Account Name',
          minWidth: '200px',
        },
        {
          field: 'glAccountId',
          header: 'GL Account ID (System Generated)',
          minWidth: '200px',
        },
        {
          field: 'debit',
          header: 'Debit',
          width: '150px',
          // dataType: 'currency',
          // currencyCode: 'BDT',
        },
        {
          field: 'credit',
          header: 'Credit',
          width: '150px',
          // dataType: 'currency',
          // currencyCode: 'BDT',
        },
      ],

      // Features
      features: {
        pagination: false,
        export: false,
        filter: false,
        create: false,
        rowHover: true,
        clickableRows: false,
      },

      // Card wrapper
      card: {
        enabled: true,
        title: 'Journal Entry Details',
        subtitle: 'View detailed breakdown of journal transaction entries',
      },

      // Data key for tracking
      dataKey: 'glAccountId',

      // Empty state message
      emptyMessage: 'No journal entries found.',
    };
  }

  getJournalDetails(): void {
    const userIdentity = this.activatedRoute.snapshot.params['transactionId'];
    this.loading = true;

    this.journalService.findJournalDetails(userIdentity).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          // Transform data for table display
          this.journalDetails = (res.body.data || []).map((item: any, index: number) => ({
            ...item,
            rowIndex: index + 1,
            // Split debit/credit into separate fields
            debit: item.debitCreditValue?.toLowerCase() === 'debit' ? item.amount : null,
            credit: item.debitCreditValue?.toLowerCase() === 'credit' ? item.amount : null,
          }));
        } else {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }
}
