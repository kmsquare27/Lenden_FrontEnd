import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicBillingFilterComponent } from './dynamic-billing-filter.component';

describe('DynamicBillingFilterComponent', () => {
  let component: DynamicBillingFilterComponent;
  let fixture: ComponentFixture<DynamicBillingFilterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicBillingFilterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DynamicBillingFilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
