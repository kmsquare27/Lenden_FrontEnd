import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiWalletWalletsDetailsComponent } from './multi-wallet-wallets-details.component';

describe('MultiWalletWalletsDetailsComponent', () => {
  let component: MultiWalletWalletsDetailsComponent;
  let fixture: ComponentFixture<MultiWalletWalletsDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiWalletWalletsDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiWalletWalletsDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
