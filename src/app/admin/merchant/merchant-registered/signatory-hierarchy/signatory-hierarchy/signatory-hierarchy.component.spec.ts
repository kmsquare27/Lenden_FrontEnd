import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SignatoryHierarchyComponent } from './signatory-hierarchy.component';

describe('SignatoryHierarchyComponent', () => {
  let component: SignatoryHierarchyComponent;
  let fixture: ComponentFixture<SignatoryHierarchyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SignatoryHierarchyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SignatoryHierarchyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
