import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BanglaQrMerchantTransactionListComponent } from './bangla-qr-merchant-transaction-list.component';

describe('BanglaQrMerchantTransactionListComponent', () => {
  let component: BanglaQrMerchantTransactionListComponent;
  let fixture: ComponentFixture<BanglaQrMerchantTransactionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BanglaQrMerchantTransactionListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BanglaQrMerchantTransactionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
