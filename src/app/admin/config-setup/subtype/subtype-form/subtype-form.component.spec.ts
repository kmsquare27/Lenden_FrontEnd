import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubTypeFormComponent } from './subtype-form.component';

describe('SubTypeFormComponent', () => {
  let component: SubTypeFormComponent;
  let fixture: ComponentFixture<SubTypeFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SubTypeFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SubTypeFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
