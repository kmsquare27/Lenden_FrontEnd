import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillerCategoryDetailsComponent } from './biller-category-details.component';

describe('BillerCategoryDetailsComponent', () => {
  let component: BillerCategoryDetailsComponent;
  let fixture: ComponentFixture<BillerCategoryDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillerCategoryDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillerCategoryDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
