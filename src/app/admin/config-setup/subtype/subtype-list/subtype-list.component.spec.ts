import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubTypeListComponent } from './subtype-list.component';

describe('SubTypeListComponent', () => {
  let component: SubTypeListComponent;
  let fixture: ComponentFixture<SubTypeListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SubTypeListComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SubTypeListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
