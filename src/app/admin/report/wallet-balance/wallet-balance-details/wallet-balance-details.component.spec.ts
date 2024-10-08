import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WalletBalanceDetailsComponent } from './wallet-balance-details.component';

describe('WalletBalanceDetailsComponent', () => {
  let component: WalletBalanceDetailsComponent;
  let fixture: ComponentFixture<WalletBalanceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WalletBalanceDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WalletBalanceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
