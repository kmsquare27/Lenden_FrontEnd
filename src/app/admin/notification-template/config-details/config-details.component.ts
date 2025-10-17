import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NotificationTemplateService } from '../notification-template.service';

@Component({
  selector: 'app-config-details',
  templateUrl: './config-details.component.html',
  styleUrls: ['./config-details.component.scss'],
  standalone: false,
})
export class ConfigDetailsComponent implements OnInit {
  configId: number = 0;
  configDetails: any = null;
  loading: boolean = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private notificationService: NotificationTemplateService
  ) {}
  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.configId = +params['id'];
        this.loadConfigDetails();
      }
    });
  }
  loadConfigDetails(): void {
    if (!this.configId) {
      this.error = 'Invalid configuration ID';
      return;
    }

    this.loading = true;
    this.error = null;

    this.notificationService
      .getNotificationConfigById(this.configId)
      .subscribe({
        next: (response) => {
          if (
            response &&
            response.responseCode === 'S100000' &&
            response.data
          ) {
            this.configDetails = response.data;
          } else if (
            response &&
            response.status === 'success' &&
            response.data
          ) {
            // Legacy format support
            this.configDetails = response.data;
          } else {
            this.error =
              response?.responseMessage ||
              response?.message ||
              'Failed to load configuration details';
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading notification config details:', error);
          this.error = 'Failed to load configuration details';
          this.loading = false;
        },
      });
  }

  getConfigurationTypeString(type: number): string {
    switch (type) {
      case 1:
        return 'Transactional';
      case 2:
        return 'Promotional';
      default:
        return 'Unknown';
    }
  }

  getTypeString(type: number): string {
    switch (type) {
      case 1:
        return 'USER';
      case 2:
        return 'GROUP';
      // Add more types as needed
      default:
        return 'Unknown';
    }
  }

  editConfig(): void {
    this.router.navigate([
      '/admin/notification-template/push-notification/config/edit',
      this.configId,
    ]);
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return 'Invalid Date';
    }
  }
}
