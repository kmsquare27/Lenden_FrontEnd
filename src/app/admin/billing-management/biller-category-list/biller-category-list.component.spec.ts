import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillerCategoryListComponent } from './biller-category-list.component';

describe('BillerCategoryListComponent', () => {
  let component: BillerCategoryListComponent;
  let fixture: ComponentFixture<BillerCategoryListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillerCategoryListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BillerCategoryListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
