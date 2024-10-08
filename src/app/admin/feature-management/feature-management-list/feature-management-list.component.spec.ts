import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FeatureManagementListComponent } from './feature-management-list.component';

describe('FeatureManagementListComponent', () => {
  let component: FeatureManagementListComponent;
  let fixture: ComponentFixture<FeatureManagementListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FeatureManagementListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FeatureManagementListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
