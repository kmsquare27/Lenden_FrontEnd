import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillerCategoryFormComponent } from './biller-category-form.component';

describe('BillerCategoryFormComponent', () => {
  let component: BillerCategoryFormComponent;
  let fixture: ComponentFixture<BillerCategoryFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillerCategoryFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillerCategoryFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
