// pipes/status.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';
import { StatusUtils } from './status.constants';

@Pipe({
  name: 'status',
})
export class StatusPipe implements PipeTransform {
  transform(
    value: any,
    statusType: 'emoney' | 'kyc' | 'general' = 'general',
    returnType: 'label' | 'class' = 'label'
  ): string {
    if (value === null || value === undefined) {
      return returnType === 'label' ? '' : 'bg-gray-100 text-gray-800';
    }

    if (returnType === 'class') {
      return StatusUtils.getStatusClass(statusType, value);
    }

    return StatusUtils.getStatusLabel(statusType, value);
  }
}
