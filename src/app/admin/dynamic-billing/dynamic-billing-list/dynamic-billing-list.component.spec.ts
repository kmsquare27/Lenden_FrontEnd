import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicBillingListComponent } from './dynamic-billing-list.component';

describe('DynamicBillingListComponent', () => {
  let component: DynamicBillingListComponent;
  let fixture: ComponentFixture<DynamicBillingListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicBillingListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DynamicBillingListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
