import { ComponentFixture, TestBed } from '@angular/core/testing';

import {SignatoryHierarchySetComponent} from "./signatory-hierarcy-set.component";

describe('SignatoryHierarchySetComponent', () => {
  let component: SignatoryHierarchySetComponent;
  let fixture: ComponentFixture<SignatoryHierarchySetComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SignatoryHierarchySetComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SignatoryHierarchySetComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
