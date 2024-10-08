import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiWalletChargeConfigListComponent } from './multi-wallet-charge-config-list.component';

describe('MultiWalletChargeConfigListComponent', () => {
  let component: MultiWalletChargeConfigListComponent;
  let fixture: ComponentFixture<MultiWalletChargeConfigListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiWalletChargeConfigListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiWalletChargeConfigListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
