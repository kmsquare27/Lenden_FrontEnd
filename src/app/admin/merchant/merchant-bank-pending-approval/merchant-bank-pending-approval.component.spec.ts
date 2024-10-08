import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantBankPendingApprovalComponent } from './merchant-bank-pending-approval.component';

describe('MerchantBankPendingApprovalComponent', () => {
  let component: MerchantBankPendingApprovalComponent;
  let fixture: ComponentFixture<MerchantBankPendingApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantBankPendingApprovalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantBankPendingApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
