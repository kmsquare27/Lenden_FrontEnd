import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  IOperatorConfigurationFilter,
  IOperatorConfigurationFilterByOperator,
} from '../operator-configuration.model';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { OperatorConfigurationService } from '../operator-configuration.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { CommonService } from 'src/app/shared/services/common.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { OperatorTypeEnum } from 'src/app/shared/Entity/operator-type.enum';

@Component({
  selector: 'app-operator-configuration-list',
  templateUrl: './operator-configuration-list.component.html',
  styleUrls: ['./operator-configuration-list.component.css'],
})
export class OperatorConfigurationListComponent implements OnInit, OnDestroy {
  queryModel: IOperatorConfigurationFilterByOperator =
    new IOperatorConfigurationFilterByOperator(0, 10);
  operatorConfigurationList: any[] = [];
  operatorTypes: string[] = [];
  isLoading = false;
  isApiCalling = false; // Add flag to prevent recursive calls
  private lastErrorTime = 0; // Add timestamp to prevent duplicate error messages
  private readonly ERROR_DEBOUNCE_TIME = 2000; // 2 seconds debounce for error messages
  predicate = 'id';
  ascending = true;
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  templateName: any;
  totalSize = 0;
  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];

  operators = [
    { name: 'Grameenphone', value: 1 },
    { name: 'Banglalink', value: 2 },
    { name: 'Robi', value: 3 },
    { name: 'Teletalk', value: 5 },
    { name: 'Airtel', value: 6 },
    { name: 'Skitto', value: 13 },
  ];

  gateways = [
    { name: 'GrameenphoneGateway', value: 1 },
    { name: 'BanglalinkGateway', value: 2 },
    { name: 'RobiGateway', value: 3 },
    { name: 'TeletalkGateway', value: 4 },
    { name: 'AirtelGateway', value: 5 },
    { name: 'SkittoGateway', value: 6 },
    { name: 'SslGateway', value: 7 },
  ];

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private operatorConfigurationService: OperatorConfigurationService
  ) {}

  ngOnInit() {
    console.log('=== OperatorConfigurationListComponent - ngOnInit START ===');
    console.log('Component initialized at:', new Date().toISOString());
    console.log('Initial queryModel:', this.queryModel);
    console.log('Router URL:', this.router.url);
    console.log('Route params:', this.activatedRoute.snapshot.params);
    console.log(
      'Route query params:',
      this.activatedRoute.snapshot.queryParams
    );

    // Don't call getAllList() here - let PrimeNG lazy loading handle the initial load
    console.log('Waiting for PrimeNG table to trigger lazy load...');

    console.log('=== OperatorConfigurationListComponent - ngOnInit END ===');
  }

  protected getAllList() {
    // Prevent recursive calls
    if (this.isApiCalling) {
      console.log('API call already in progress, skipping...');
      return;
    }

    console.log('getAllList called');
    console.log('queryModel:', this.queryModel);

    this.isLoading = true;
    this.isApiCalling = true;

    // Add a safety timeout to reset the flag in case something goes wrong
    const timeoutId = setTimeout(() => {
      if (this.isApiCalling) {
        console.warn('API call timeout - resetting isApiCalling flag');
        this.isApiCalling = false;
        this.isLoading = false;
      }
    }, 30000); // 30 second timeout

    this.operatorConfigurationService
      .findAllOperatorConfigurations(this.queryModel)
      .subscribe({
        next: (res: any) => {
          clearTimeout(timeoutId);
          console.log('API Response:', res);
          this.isLoading = false;
          this.isApiCalling = false;
          console.log('Response body:', res);
          // Handle different response structures
          if (res?.body?.data) {
            this.queryModel.pageNumber = res.body.data.currentPage || 0;
            this.queryModel.pageSize = res.body.data.pageSize || 10;
            this.totalSize = res.body.data.totalItems || 0;
            this.operatorConfigurationList = res.body.data || [];
          } else if (res?.body) {
            this.operatorConfigurationList = Array.isArray(res.body)
              ? res.body
              : [];
            this.totalSize = this.operatorConfigurationList.length;
          } else {
            this.operatorConfigurationList = [];
            this.totalSize = 0;
          }

          console.log(
            'operatorConfigurationList:',
            this.operatorConfigurationList
          );
          console.log('totalSize:', this.totalSize);
        },
        error: (err: any) => {
          clearTimeout(timeoutId);
          console.error('API Error:', err);
          console.error('Error status:', err.status);
          console.error('Error message:', err.message);
          this.isLoading = false;
          this.isApiCalling = false;
          this.operatorConfigurationList = [];
          this.totalSize = 0;

          // Prevent duplicate error messages using debounce
          const currentTime = Date.now();
          if (currentTime - this.lastErrorTime > this.ERROR_DEBOUNCE_TIME) {
            this.lastErrorTime = currentTime;

            // Show user-friendly error message only once within debounce period
            const errorMessage =
              err.error?.responseMessage ||
              err.message ||
              'Failed to load operator configurations. Please try again.';

            this.alertService.showCommonAlertMessage(errorMessage, 'ERROR');
          } else {
            console.log('Error message skipped due to debounce protection');
          }
        },
      });
  }

  protected loadData(event: LazyLoadEvent) {
    console.log('=== loadData called by PrimeNG table ===');
    console.log('LazyLoadEvent:', event);

    if (this.isApiCalling) {
      console.log('API call already in progress, skipping loadData...');
      return;
    }

    console.log('Updated queryModel from loadData:', this.queryModel);
    this.getAllList();
  }

  getOperatorName(value: any) {
    return (
      this.operators.find((operator) => operator.value === value)?.name ||
      'Unknown'
    );
  }

  getGatewayName(value: any) {
    return (
      this.gateways.find((gateway) => gateway.value === value)?.name ||
      'Unknown'
    );
  }

  ngOnDestroy() {
    console.log('OperatorConfigurationListComponent destroyed');
    // Reset flags on destroy to prevent any hanging state
    this.isApiCalling = false;
    this.isLoading = false;
  }
}
