import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BanglaQrMerchantTransactionDetailsComponent } from './bangla-qr-merchant-transaction-details.component';

describe('BanglaQrMerchantTransactionDetailsComponent', () => {
  let component: BanglaQrMerchantTransactionDetailsComponent;
  let fixture: ComponentFixture<BanglaQrMerchantTransactionDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BanglaQrMerchantTransactionDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BanglaQrMerchantTransactionDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
