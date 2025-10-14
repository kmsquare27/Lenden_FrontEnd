import { Component, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { environment } from 'src/environments/environment';
import { MenuItem, LazyLoadEvent } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { Table } from 'primeng/table';
import { CommonService } from 'src/app/shared/services/common.service';
import { QueryModel } from 'src/app/shared/common/query.model';
import {
  EkycData,
  KycRequest,
  KycRequestResponse,
  KycDetailsData,
  KycInfoData,
} from './kyc-info-tab.interfaces';
import { KYC_STATUS_MAP, KycStatus } from '../../../customer/customer.model';

const ITEMS_PER_PAGE = 10;

class KycFilter extends QueryModel {
  constructor(pageNo: number = 0, size: number = ITEMS_PER_PAGE) {
    super(pageNo, size);
  }
}

@Component({
  selector: 'app-kyc-info-tab',
  templateUrl: './kyc-info-tab.component.html',
  styleUrls: ['./kyc-info-tab.component.scss'],
})
export class KycInfoTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;
  @ViewChild('imageMenu') imageMenu!: Menu;
  @ViewChild('dataTable') dataTable!: Table;

  kycData: KycInfoData = {};
  kycRequests: KycRequest[] = [];
  kycDetailsData: KycDetailsData | null = null;
  isDataLoading: boolean = false;
  isDetailsLoading: boolean = false;
  private isResetting = false;

  // Flag to track if we're viewing details from table
  isViewingTableDetails: boolean = false;

  // Cache for default KYC data
  private cachedKycData: KycInfoData = {};
  private cachedKycRequests: KycRequest[] = [];
  hasCachedData: boolean = false;

  // Query model for pagination
  queryModel: KycFilter = new KycFilter();
  totalRecords: number = 0;

  // Menu properties
  imageMenuItems: MenuItem[] = [];
  currentImageUrl: string = '';
  currentImageType: string = '';

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private commonService: CommonService
  ) {}

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadKycInfo();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadKycInfo(): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;

    this.customerCareService
      .getKycInfo(this.userIdentity)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;

          if (response && response.responseCode === 'S100000') {
            this.kycData = response.data || {};
            this.kycRequests = this.kycData.kycRequestResponse?.data || [];
            this.totalRecords =
              this.kycData.kycRequestResponse?.totalItems || 0;

            // Cache the successful data
            this.cachedKycData = { ...this.kycData };
            this.cachedKycRequests = [...this.kycRequests];
            this.hasCachedData = true;
          } else {
            // Show cached data if available, otherwise show empty
            if (this.hasCachedData) {
              this.kycData = { ...this.cachedKycData };
              this.kycRequests = [...this.cachedKycRequests];
              this.totalRecords =
                this.cachedKycData.kycRequestResponse?.totalItems || 0;
            } else {
              // Only show error alert if we have no fallback data
              const errorMessage =
                response?.responseMessage || 'Failed to load KYC information';
              this.alertService.showErrorMessage(errorMessage);
            }
          }
        },
        error: (error) => {
          this.isDataLoading = false;

          // Show cached data if available, otherwise show empty and alert
          if (this.hasCachedData) {
            this.kycData = { ...this.cachedKycData };
            this.kycRequests = [...this.cachedKycRequests];
            this.totalRecords =
              this.cachedKycData.kycRequestResponse?.totalItems || 0;
          } else {
            this.kycData = {};
            this.kycRequests = [];
            // Only show error alert if we have no fallback data
            const errorMessage =
              'An error occurred while loading KYC information';
            this.alertService.showErrorMessage(errorMessage);
          }

          console.error('KYC info error:', error);
        },
      });
  }

  hasKycInfo(): boolean {
    return !!(
      this.kycData &&
      this.kycData.ekycData &&
      Object.keys(this.kycData.ekycData).length > 0
    );
  }

  getKycStatusClass(userLevel: number): string {
    switch (userLevel) {
      case 3: // KYC_APPROVED
        return 'bg-green-100 text-green-800';
      case 2: // KYC_SUBMITTED
        return 'bg-blue-100 text-blue-800';
      case 1: // KYC_NOT_SUBMITTED
        return 'bg-yellow-100 text-yellow-800';
      case 4: // KYC_REJECTED
        return 'bg-red-100 text-red-800';
      case 5: // KYC_REVERTED
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getKycStatusText(userLevel: number): string {
    // Find the corresponding KYC status from the map based on userLevel code
    const kycStatusEntry = Object.values(KYC_STATUS_MAP).find(
      (entry) => entry.code === userLevel
    );

    if (kycStatusEntry) {
      switch (kycStatusEntry.status) {
        case KycStatus.KYC_NOT_SUBMITTED:
          return 'Not Submitted';
        case KycStatus.KYC_SUBMITTED:
          return 'Submitted';
        case KycStatus.KYC_APPROVED:
          return 'Approved';
        case KycStatus.KYC_REJECTED:
          return 'Rejected';
        case KycStatus.KYC_REVERTED:
          return 'Reverted';
        default:
          return kycStatusEntry.level;
      }
    }

    // Fallback for unknown userLevel
    return '--';
  }

  viewImage(imageUrl: string): void {
    if (imageUrl) {
      window.open(imageUrl, '_blank');
    }
  }

  handleImageError(event: any): void {
    event.target.src = this.commonService.getFallbackImageUrl(); // Fallback image
  }

  downloadImage(imageUrl: string, filename: string): void {
    if (imageUrl) {
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = filename;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  // Helper methods to construct proper image URLs
  getImageUrl(imagePath: string): string {
    if (!imagePath) return '';

    // If it's already a full URL (starts with http/https), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }

    // If it's a base64 data URL, return as is
    if (imagePath.startsWith('data:')) {
      return imagePath;
    }

    // Otherwise, construct URL with environment base URL
    return environment.imageBaseUrl + imagePath;
  }

  getNidFrontImageUrl(): string {
    return this.getImageUrl(
      this.kycData.ekycData?.nidFrontImageUrl ||
        this.kycData.ekycData?.nidFrontImageData ||
        this.commonService.getFallbackImageUrl()
    );
  }

  getNidBackImageUrl(): string {
    return this.getImageUrl(
      this.kycData.ekycData?.nidBackImageUrl ||
        this.kycData.ekycData?.nidBackImageData ||
        this.commonService.getFallbackImageUrl()
    );
  }

  getLiveSelfieImageUrl(): string {
    return this.getImageUrl(
      this.kycData.ekycData?.liveSelfieImageUrl ||
        this.kycData.ekycData?.liveSelfieImageData ||
        this.commonService.getFallbackImageUrl()
    );
  }

  getSignatureImageUrl(): string {
    return this.getImageUrl(
      this.kycData.ekycData?.signatureImageUrl ||
        this.kycData.ekycData?.signatureImageData ||
        this.commonService.getFallbackImageUrl()
    );
  }

  protected loadData(event: LazyLoadEvent): void {
    // Skip if we're in the middle of a reset operation
    if (this.isResetting) {
      return;
    }

    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };

    // Only load new data if we're not viewing table details
    if (!this.isViewingTableDetails) {
      this.loadKycInfo();
    }
  }

  getRequestStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'success':
        return 'bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium';
      case 'failed':
        return 'bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium';
      case 'pending':
      case 'submitted':
      case 'in progress':
      case 'ec requested':
        return 'bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium';
      default:
        return 'bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-medium';
    }
  }

  // PrimeNG Image Menu functionality
  showImageMenu(event: Event, imageType: string, imageUrl: string): void {
    if (!imageUrl) return;

    this.currentImageUrl = imageUrl;
    this.currentImageType = imageType;
    this.initializeImageMenu();
    this.imageMenu.toggle(event);
  }

  private initializeImageMenu(): void {
    this.imageMenuItems = [
      {
        label: 'Actions',
        items: [
          {
            label: 'View Full Screen',
            icon: 'pi pi-eye',
            command: () => {
              this.viewImageInNewTab();
            },
          },
          {
            label: 'Download Original',
            icon: 'pi pi-download',
            command: () => {
              this.downloadImageWithFilename();
            },
          },
          {
            label: 'Copy Image URL',
            icon: 'pi pi-copy',
            command: () => {
              this.copyImageUrl();
            },
          },
          {
            separator: true,
          },
          {
            label: 'Image Info',
            icon: 'pi pi-info-circle',
            command: () => {
              this.showImageInfo();
            },
          },
        ],
      },
    ];
  }

  private viewImageInNewTab(): void {
    if (this.currentImageUrl) {
      window.open(this.currentImageUrl, '_blank');
    }
  }

  private downloadImageWithFilename(): void {
    if (this.currentImageUrl) {
      const filename = this.getFilenameForImageType(this.currentImageType);
      this.downloadImage(this.currentImageUrl, filename);
    }
  }

  private copyImageUrl(): void {
    if (this.currentImageUrl) {
      navigator.clipboard
        .writeText(this.currentImageUrl)
        .then(() => {
          this.alertService.showSuccessMessage('Image URL copied to clipboard');
        })
        .catch(() => {
          this.alertService.showErrorMessage('Failed to copy URL to clipboard');
        });
    }
  }

  private showImageInfo(): void {
    if (this.currentImageUrl) {
      const imageType = this.getImageTypeDisplayName(this.currentImageType);
      const urlType = this.getUrlType(this.currentImageUrl);

      this.alertService.showSuccessMessage(
        `Type: ${imageType}\nSource: ${urlType}`,
        'Image Information'
      );
    }
  }
  private getFilenameForImageType(imageType: string): string {
    const timestamp = new Date().toISOString().split('T')[0];
    const fileMap: { [key: string]: string } = {
      'nid-front': `nid-front-${timestamp}.jpg`,
      'nid-back': `nid-back-${timestamp}.jpg`,
      'photo-ec': `photo-from-ec-${timestamp}.jpg`,
      'photo-liveness': `liveness-check-${timestamp}.jpg`,
      signature: `signature-${timestamp}.jpg`,
    };
    return fileMap[imageType] || `kyc-image-${timestamp}.jpg`;
  }

  private getImageTypeDisplayName(imageType: string): string {
    const displayMap: { [key: string]: string } = {
      'nid-front': 'NID Front Image',
      'nid-back': 'NID Back Image',
      'photo-ec': 'Photo from EC',
      'photo-liveness': 'Liveness Check Photo',
      signature: 'Signature Image',
    };
    return displayMap[imageType] || 'KYC Image';
  }

  private getUrlType(url: string): string {
    if (url.startsWith('data:')) return 'Base64 Data';
    if (url.startsWith('http://') || url.startsWith('https://'))
      return 'External URL';
    return 'Relative Path';
  }

  // Method to view KYC details from table record
  viewKycDetails(verificationId: string): void {
    if (!verificationId) {
      this.alertService.showErrorMessage('Verification ID is required');
      return;
    }

    this.isDetailsLoading = true;

    this.customerCareService
      .getKycDetailsInfoById(verificationId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDetailsLoading = false;

          if (
            response &&
            response.responseCode === 'S100000' &&
            response.data
          ) {
            this.kycDetailsData = response.data;
            this.isViewingTableDetails = true;
          } else {
            // Failed to load details - show error alert since there's no fallback for details view
            const errorMessage =
              response?.responseMessage || 'Failed to load KYC details';
            this.alertService.showErrorMessage(errorMessage);
          }
        },
        error: (error) => {
          this.isDetailsLoading = false;
          console.error('KYC details error:', error);
          // Failed to load details - show error alert since there's no fallback for details view
          this.alertService.showErrorMessage(
            'An error occurred while loading KYC details'
          );
        },
      });
  }

  // Method to go back to main KYC view
  backToMainView(): void {
    this.isViewingTableDetails = false;
    this.kycDetailsData = null;
    this.isDetailsLoading = false;
  }

  // Method to show cached default data
  showDefaultData(): void {
    if (this.hasCachedData) {
      this.isViewingTableDetails = false;
      this.kycDetailsData = null;
      this.isDetailsLoading = false;
      this.kycData = { ...this.cachedKycData };
      this.kycRequests = [...this.cachedKycRequests];
      this.totalRecords =
        this.cachedKycData.kycRequestResponse?.totalItems || 0;
    }
  }

  // Helper methods for table details view
  getDetailsKycStatusClass(status: string | undefined): string {
    switch (status?.toLowerCase()) {
      case 'success':
        return 'bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium';
      case 'failed':
        return 'bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium';
      case 'pending':
      case 'submitted':
      case 'in progress':
      case 'ec requested':
        return 'bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium';
      default:
        return 'bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-medium';
    }
  }

  hasKycDetailsInfo(): boolean {
    return !!(
      this.kycDetailsData && Object.keys(this.kycDetailsData).length > 0
    );
  }
}
