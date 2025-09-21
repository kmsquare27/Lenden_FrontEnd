import { Component, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CustomerCareService } from '../../customer-care.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { environment } from 'src/environments/environment';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';

interface EkycData {
  id: number;
  userIdentity: string;
  nidFrontImageData: string;
  nidBackImageData: string;
  nidFrontImageUrl: string;
  nidBackImageUrl: string;
  liveSelfieImageUrl: string;
  signatureImageUrl: string;
  fullName: string;
  fatherName: string | null;
  motherName: string | null;
  dob: string;
  nid: string;
  bloodGroup: string | null;
  nidPermanentAddress: string | null;
  parmanentAddress: string;
  permanentDivision: string | null;
  permanentDistrict: string;
  permanentThana: string;
  permanentPostalCode: string;
  presentAddress: string;
  presentDivision: string | null;
  presentDistrict: string;
  presentThana: string;
  presentPostalCode: string;
  gender: string;
  liveSelfieImageData: string;
  signatureImageData: string;
  userLevel: number;
}

interface KycRequest {
  // Define based on actual kycRequestResponse data structure
  id?: number;
  serialNo?: string;
  registrationDate?: string;
  status?: string;
}

interface KycRequestResponse {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  data: KycRequest[];
}

interface KycInfoData {
  ekycData?: EkycData;
  kycRequestResponse?: KycRequestResponse;
}

@Component({
  selector: 'app-kyc-info-tab',
  templateUrl: './kyc-info-tab.component.html',
  styleUrls: ['./kyc-info-tab.component.scss']
})
export class KycInfoTabComponent implements OnInit, OnDestroy {
  @Input() userIdentity: string = '';
  @Input() isLoading: boolean = false;
  @ViewChild('imageMenu') imageMenu!: Menu;

  kycData: KycInfoData = {};
  kycRequests: KycRequest[] = [];
  isDataLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Table properties
  totalRecords: number = 0;
  rows: number = 10;
  first: number = 0;
  currentPage: number = 1;

  // Menu properties
  imageMenuItems: MenuItem[] = [];
  currentImageUrl: string = '';
  currentImageType: string = '';

  private unsubscribe$ = new Subject<boolean>();

  constructor(
    private customerCareService: CustomerCareService,
    private alertService: AlertService
  ) { }

  ngOnInit(): void {
    if (this.userIdentity) {
      this.loadKycInfo();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadKycInfo(page: number = 1, pageSize: number = 10): void {
    if (!this.userIdentity) {
      return;
    }

    this.isDataLoading = true;
    this.hasError = false;
    this.errorMessage = '';

    this.customerCareService
      .getKycInfo(this.userIdentity)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          this.isDataLoading = false;

          if (response.body && response.body.responseCode === 'S100000') {
            this.kycData = response.body.data || {};
            this.kycRequests = this.kycData.kycRequestResponse?.data || [];
            this.totalRecords = this.kycData.kycRequestResponse?.totalItems || 0;
            this.currentPage = this.kycData.kycRequestResponse?.currentPage || 1;
          } else {
            this.hasError = true;
            this.errorMessage = response.body?.responseMessage || 'Failed to load KYC information';
            this.alertService.showErrorMessage(this.errorMessage);
          }
        },
        error: (error) => {
          this.isDataLoading = false;
          this.hasError = true;
          this.errorMessage = 'An error occurred while loading KYC information';
          this.kycData = {};
          this.kycRequests = [];
          console.error('KYC info error:', error);
          this.alertService.showErrorMessage(this.errorMessage);
        }
      });
  }

  retryLoad(): void {
    this.loadKycInfo();
  }

  hasKycInfo(): boolean {
    return !!(this.kycData && this.kycData.ekycData && Object.keys(this.kycData.ekycData).length > 0);
  }

  getKycStatusClass(userLevel: number): string {
    switch (userLevel) {
      case 3:
        return 'bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium';
      case 2:
        return 'bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium';
      case 1:
        return 'bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium';
      default:
        return 'bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs font-medium';
    }
  }

  getKycStatusText(userLevel: number): string {
    switch (userLevel) {
      case 3:
        return 'Verified';
      case 2:
        return 'Partial';
      case 1:
        return 'Pending';
      default:
        return 'Unknown';
    }
  }

  viewImage(imageUrl: string): void {
    if (imageUrl) {
      window.open(imageUrl, '_blank');
    }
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
    return this.getImageUrl(this.kycData.ekycData?.nidFrontImageUrl || this.kycData.ekycData?.nidFrontImageData || '');
  }

  getNidBackImageUrl(): string {
    return this.getImageUrl(this.kycData.ekycData?.nidBackImageUrl || this.kycData.ekycData?.nidBackImageData || '');
  }

  getLiveSelfieImageUrl(): string {
    return this.getImageUrl(this.kycData.ekycData?.liveSelfieImageUrl || this.kycData.ekycData?.liveSelfieImageData || '');
  }

  getSignatureImageUrl(): string {
    return this.getImageUrl(this.kycData.ekycData?.signatureImageUrl || this.kycData.ekycData?.signatureImageData || '');
  }

  onPageChange(event: any): void {
    this.first = event.first;
    this.rows = event.rows;
    const page = Math.floor(event.first / event.rows) + 1;
    this.loadKycInfo(page, event.rows);
  }

  getRequestStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium';
      case 'rejected':
        return 'bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium';
      case 'pending':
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
            }
          },
          {
            label: 'Download Original',
            icon: 'pi pi-download',
            command: () => {
              this.downloadImageWithFilename();
            }
          },
          {
            label: 'Copy Image URL',
            icon: 'pi pi-copy',
            command: () => {
              this.copyImageUrl();
            }
          },
          {
            separator: true
          },
          {
            label: 'Image Info',
            icon: 'pi pi-info-circle',
            command: () => {
              this.showImageInfo();
            }
          }
        ]
      }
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
      navigator.clipboard.writeText(this.currentImageUrl).then(() => {
        this.alertService.showSuccessMessage('Image URL copied to clipboard');
      }).catch(() => {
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
  }  private getFilenameForImageType(imageType: string): string {
    const timestamp = new Date().toISOString().split('T')[0];
    const fileMap: { [key: string]: string } = {
      'nid-front': `nid-front-${timestamp}.jpg`,
      'nid-back': `nid-back-${timestamp}.jpg`,
      'photo-ec': `photo-from-ec-${timestamp}.jpg`,
      'photo-liveness': `liveness-check-${timestamp}.jpg`,
      'signature': `signature-${timestamp}.jpg`
    };
    return fileMap[imageType] || `kyc-image-${timestamp}.jpg`;
  }

  private getImageTypeDisplayName(imageType: string): string {
    const displayMap: { [key: string]: string } = {
      'nid-front': 'NID Front Image',
      'nid-back': 'NID Back Image',
      'photo-ec': 'Photo from EC',
      'photo-liveness': 'Liveness Check Photo',
      'signature': 'Signature Image'
    };
    return displayMap[imageType] || 'KYC Image';
  }

  private getUrlType(url: string): string {
    if (url.startsWith('data:')) return 'Base64 Data';
    if (url.startsWith('http://') || url.startsWith('https://')) return 'External URL';
    return 'Relative Path';
  }
}
