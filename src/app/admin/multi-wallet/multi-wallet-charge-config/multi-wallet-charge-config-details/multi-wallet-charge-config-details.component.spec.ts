import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiWalletChargeConfigDetailsComponent } from './multi-wallet-charge-config-details.component';

describe('MultiWalletChargeConfigDetailsComponent', () => {
  let component: MultiWalletChargeConfigDetailsComponent;
  let fixture: ComponentFixture<MultiWalletChargeConfigDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiWalletChargeConfigDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiWalletChargeConfigDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
