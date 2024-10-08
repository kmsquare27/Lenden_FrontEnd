import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicDetailsPopupComponent } from './transaction-details-popup.component';

describe('DynamicDetailsPopupComponent', () => {
  let component: DynamicDetailsPopupComponent;
  let fixture: ComponentFixture<DynamicDetailsPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DynamicDetailsPopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DynamicDetailsPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
