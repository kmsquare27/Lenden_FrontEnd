import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnSanctionFormComponent } from './un-sanction-form.component';

describe('UnSanctionFormComponent', () => {
  let component: UnSanctionFormComponent;
  let fixture: ComponentFixture<UnSanctionFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UnSanctionFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnSanctionFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
