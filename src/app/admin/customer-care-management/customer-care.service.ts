import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CustomerCareService {

  constructor() { }

  // Mock method to get user list
  getUserList(queryParams?: any): Observable<any> {
    const mockUsers = [
      {
        id: '1',
        fullName: 'Arif Rahman',
        phoneNumber: '01823456789',
        businessName: 'Rahman Enterprise',
        nid: '456789123456',
        dob: new Date('1995-05-15'),
        userLevel: 'Approved',
        userType: 'Customer',
        requstedAt: new Date('2025-12-12')
      },
      {
        id: '2',
        fullName: 'Nusrat Jahan',
        phoneNumber: '01834567890',
        businessName: 'Jahan Trading',
        nid: '321654987012',
        dob: new Date('1997-11-22'),
        userLevel: 'Rejected',
        userType: 'Merchant',
        requstedAt: new Date('2025-12-12')
      },
      {
        id: '3',
        fullName: 'Tania Sultana',
        phoneNumber: '01845678901',
        businessName: 'Sultana Services',
        nid: '987654321098',
        dob: new Date('1996-08-03'),
        userLevel: 'Approved',
        userType: 'Agent',
        requstedAt: new Date('2025-12-12')
      }
    ];

    return of({
      status: 200,
      body: {
        content: mockUsers,
        totalElements: mockUsers.length,
        size: 10,
        number: 0
      }
    });
  }

  // Mock method to get user details
  getUserDetails(userId: string): Observable<any> {
    const mockUserDetails = {
      customerId: 'CU-01896723511',
      fullName: 'Mr. Amin Hossain S. Ali',
      phoneNumber: '01896723511',
      status: 'Active',
      balance: '৳ 3000.00',
      userType: 'Customer',
      avatar: 'MR',
      fatherNameBangla: 'মোঃ আমির হোসেন',
      motherNameBangla: 'মেহেরুন্নেসা খাতুন',
      fullNameBangla: 'জনাব আমিন হোসেন এস. আলী',
      dob: 'July 2, 1992',
      pinSetDateTime: 'March 12, 2026 12:23:56',
      mobileNumber: '01896723511',
      nidNumber: '23218967235l1',
      incomeSource: 'Family Business',
      email: 'sazzad223533@gmail.com',
      address: 'House 02, Road no 02, Mirpur 10, Dhaka',
      registrationDate: 'March 12, 2026 12:23:56',
      lastLogin: 'March 12, 2026 12:23:56',
      linkedAccounts: 'Wallet Savings',
      linkedApps: 'Hoichoi Chorki Toffee'
    };

    return of({
      status: 200,
      body: mockUserDetails
    });
  }
}
