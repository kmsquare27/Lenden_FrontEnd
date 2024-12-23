import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiWalletWalletsListComponent } from './multi-wallet-wallets-list.component';

describe('MultiWalletWalletsListComponent', () => {
  let component: MultiWalletWalletsListComponent;
  let fixture: ComponentFixture<MultiWalletWalletsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiWalletWalletsListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiWalletWalletsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
