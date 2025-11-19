import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionCategoryFormComponent } from './transaction-category-form.component';

describe('TransactionCategoryFormComponent', () => {
  let component: TransactionCategoryFormComponent;
  let fixture: ComponentFixture<TransactionCategoryFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionCategoryFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionCategoryFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
