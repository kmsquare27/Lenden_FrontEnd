import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiWalletWalletsCreateComponent } from './multi-wallet-wallets-create.component';

describe('MultiWalletWalletsCreateComponent', () => {
  let component: MultiWalletWalletsCreateComponent;
  let fixture: ComponentFixture<MultiWalletWalletsCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiWalletWalletsCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiWalletWalletsCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
