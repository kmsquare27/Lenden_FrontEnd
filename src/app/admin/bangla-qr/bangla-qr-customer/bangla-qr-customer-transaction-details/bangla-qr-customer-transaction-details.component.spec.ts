import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BanglaQrCustomerTransactionDetailsComponent } from './bangla-qr-customer-transaction-details.component';

describe('BanglaQrCustomerTransactionDetailsComponent', () => {
  let component: BanglaQrCustomerTransactionDetailsComponent;
  let fixture: ComponentFixture<BanglaQrCustomerTransactionDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BanglaQrCustomerTransactionDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BanglaQrCustomerTransactionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
