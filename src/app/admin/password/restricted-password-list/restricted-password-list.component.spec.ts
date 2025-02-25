import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RestrictedPasswordListComponent } from './restricted-password-list.component';

describe('RestrictedPasswordListComponent', () => {
  let component: RestrictedPasswordListComponent;
  let fixture: ComponentFixture<RestrictedPasswordListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RestrictedPasswordListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RestrictedPasswordListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
