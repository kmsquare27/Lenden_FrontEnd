import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { UserListItem } from './user-list.interface';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
  @Input() userList: UserListItem[] = [];
  @Input() totalSize: number = 0;
  @Input() pageSize: number = 0;
  @Output() onLoadData = new EventEmitter<any>();

  @Output() viewDetails = new EventEmitter<any>();

  ngOnInit() {
  }

  loadData(event: any) {
    this.onLoadData.emit(event);
  }

  onViewDetails(event: any, user: UserListItem) {
    this.viewDetails.emit({ event, user });
  }

  getKycStatusClasses(userLevel: string): string {
    switch (userLevel) {
      case 'KYC_APPROVED':
        return 'bg-green-100 text-green-800';
      case 'KYC_NOT_SUBMITTED':
        return 'bg-yellow-100 text-yellow-800';
      case 'KYC_SUBMITTED':
        return 'bg-blue-100 text-blue-800';
      case 'KYC_REJECTED':
        return 'bg-red-100 text-red-800';
      case 'KYC_REVERTED':
        return 'bg-orange-100 text-orange-800';
      case 'KYC_PENDING':
        return 'bg-purple-100 text-purple-800';
      case 'KYC_IN_REVIEW':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

}
