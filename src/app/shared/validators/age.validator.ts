import { AbstractControl, ValidationErrors } from '@angular/forms';
import moment from 'moment';

export class AgeValidatorService {
  static validate(minAge: number = 18, maxAge: number = 100) {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) return null;

      const dob = moment(control.value);
      if (!dob.isValid()) return { invalidDate: true };

      const age = moment().diff(dob, 'years');
      if (age < minAge) {
        return { underage: { requiredAge: minAge } };
      }
      if (age > maxAge) {
        return { overage: { maxAge: maxAge } };
      }
      return null;
    };
  }

  static getErrorMessage(control: AbstractControl | null): string {
    if (!control) return '';

    if (control.errors?.['required'] && control.touched) {
      return 'Date of birth is required';
    }
    if (control.errors?.['invalidDate'] && control.touched) {
      return 'Please enter a valid date';
    }
    if (control.errors?.['underage'] && control.touched) {
      const minAge = control.errors?.['underage']?.requiredAge || 18;
      return `You must be at least ${minAge} years old to register`;
    }
    if (control.errors?.['overage'] && control.touched) {
      const maxAge = control.errors?.['overage']?.maxAge || 100;
      return `You must be younger than ${maxAge} years old to register`;
    }
    return '';
  }
}
