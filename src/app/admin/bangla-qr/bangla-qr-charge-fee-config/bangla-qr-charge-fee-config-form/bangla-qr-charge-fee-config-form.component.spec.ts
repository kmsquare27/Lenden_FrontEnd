import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BanglaQrChargeFeeConfigFormComponent } from './bangla-qr-charge-fee-config-form.component';

describe('BanglaQrChargeFeeConfigFormComponent', () => {
  let component: BanglaQrChargeFeeConfigFormComponent;
  let fixture: ComponentFixture<BanglaQrChargeFeeConfigFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BanglaQrChargeFeeConfigFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BanglaQrChargeFeeConfigFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
