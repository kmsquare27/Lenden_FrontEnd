import { Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

@Injectable({
  providedIn: 'root',
})
export class NidlengthvalidationService {
  constructor() {}
  nidLengthValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value;
      if (value && ![10, 13, 17].includes(value.length)) {
        return { invalidLength: true };
      }
      return null;
    };
  }
}
