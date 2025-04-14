import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-dispute-details',
  templateUrl: './dispute-details.component.html',
  styleUrls: ['./dispute-details.component.scss'],
})
export class DisputeDetailsComponent implements OnInit {
  dispute: any;
  imageUrl: string | null = null;

  constructor(private route: ActivatedRoute) {}

  ngOnInit() {
    this.dispute = history.state.disputeData;
    if (this.dispute.uploadedDocumentList) {
      this.imageUrl = this.dispute.uploadedDocumentList;
    }
  }
  getStatusClass(status: number): string {
    switch (status) {
      case 0:
        return 'bg-yellow-100 text-yellow-800';
      case 1:
        return 'bg-blue-100 text-blue-800';
      case 2:
        return 'bg-green-100 text-green-800';
      case 3:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusText(status: number): string {
    switch (status) {
      case 0:
        return 'Complain Initiated';
      case 1:
        return 'In Progress';
      case 2:
        return 'Resolved';
      case 3:
        return 'Rejected';
      default:
        return 'Unknown';
    }
  }

  getElapsedTimeDisplay(createdDate: string): string {
    if (!createdDate) return '';
    const created = new Date(createdDate);
    const now = new Date();
    const diff = now.getTime() - created.getTime();

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    return `${days}d ${hours}h`;
  }

  goBack() {
    window.history.back();
  }
}
