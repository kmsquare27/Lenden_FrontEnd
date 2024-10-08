import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicBillingFormComponent } from './dynamic-billing-form.component';

describe('DynamicBillingFormComponent', () => {
  let component: DynamicBillingFormComponent;
  let fixture: ComponentFixture<DynamicBillingFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicBillingFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DynamicBillingFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
