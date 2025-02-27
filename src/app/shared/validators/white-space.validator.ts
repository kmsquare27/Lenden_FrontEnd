import { AbstractControl, ValidationErrors } from '@angular/forms';

export class WhiteSpaceValidator {
  static cannotContainOnlySpace(
    control: AbstractControl
  ): ValidationErrors | null {
    if (control.value && control.value.trim().length === 0) {
      return { cannotContainOnlySpace: true };
    }
    return null;
  }
}
