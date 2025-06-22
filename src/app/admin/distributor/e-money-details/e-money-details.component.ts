import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
  selector: 'app-e-money-details',
  templateUrl: './e-money-details.component.html',
  styleUrls: ['./e-money-details.component.scss'],
})
export class EMoneyDetailsComponent {
  selectedRequest: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  constructor(private route: ActivatedRoute, private router: Router) {
    const navigation = this.router.getCurrentNavigation();
    const state = navigation?.extras?.state as { selectedRequest: any };
    if (state?.selectedRequest?.uploadedDocumentList) {
      console.log('Documents:', state.selectedRequest.uploadedDocumentList);
    }
  }

  ngOnInit() {
    this.selectedRequest = history.state.selectedRequest;
    console.log(this.selectedRequest);
  }

  isImage(path: string): boolean {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp'];
    return imageExtensions.some((ext) => path.toLowerCase().endsWith(ext));
  }
}
