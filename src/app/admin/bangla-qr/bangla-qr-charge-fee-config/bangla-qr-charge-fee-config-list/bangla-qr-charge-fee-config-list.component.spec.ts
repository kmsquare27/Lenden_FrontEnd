import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BanglaQrChargeFeeConfigListComponent } from './bangla-qr-charge-fee-config-list.component';

describe('BanglaQrChargeFeeConfigListComponent', () => {
  let component: BanglaQrChargeFeeConfigListComponent;
  let fixture: ComponentFixture<BanglaQrChargeFeeConfigListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BanglaQrChargeFeeConfigListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BanglaQrChargeFeeConfigListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
