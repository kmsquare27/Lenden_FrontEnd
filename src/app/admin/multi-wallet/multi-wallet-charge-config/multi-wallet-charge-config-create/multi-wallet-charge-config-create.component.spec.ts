import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiWalletChargeConfigCreateComponent } from './multi-wallet-charge-config-create.component';

describe('MultiWalletChargeConfigCreateComponent', () => {
  let component: MultiWalletChargeConfigCreateComponent;
  let fixture: ComponentFixture<MultiWalletChargeConfigCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiWalletChargeConfigCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiWalletChargeConfigCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
