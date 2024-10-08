import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeatureManagementDetailsComponent } from './feature-management-details.component';

describe('FeatureManagementDetailsComponent', () => {
  let component: FeatureManagementDetailsComponent;
  let fixture: ComponentFixture<FeatureManagementDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FeatureManagementDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FeatureManagementDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
