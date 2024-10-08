import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantActivityLogComponent } from './merchant-activity-log.component';

describe('MerchantActivityLogComponent', () => {
  let component: MerchantActivityLogComponent;
  let fixture: ComponentFixture<MerchantActivityLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantActivityLogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantActivityLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
