import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobileRechargeTransactionHistoryListComponent } from './mobile-recharge-transaction-history-list.component';

describe('MobileRechargeTransactionHistoryListComponent', () => {
  let component: MobileRechargeTransactionHistoryListComponent;
  let fixture: ComponentFixture<MobileRechargeTransactionHistoryListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MobileRechargeTransactionHistoryListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobileRechargeTransactionHistoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
