import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WalletBalanceListComponent } from './wallet-balance-list.component';

describe('WalletBalanceListComponent', () => {
  let component: WalletBalanceListComponent;
  let fixture: ComponentFixture<WalletBalanceListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WalletBalanceListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WalletBalanceListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
