import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BanglaQrCustomerTransactionListComponent } from './bangla-qr-customer-transaction-list.component';

describe('BanglaQrCustomerTransactionListComponent', () => {
  let component: BanglaQrCustomerTransactionListComponent;
  let fixture: ComponentFixture<BanglaQrCustomerTransactionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BanglaQrCustomerTransactionListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BanglaQrCustomerTransactionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
