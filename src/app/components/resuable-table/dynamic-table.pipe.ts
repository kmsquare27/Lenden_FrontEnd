import { Pipe, PipeTransform, Injector } from '@angular/core';
import {
  DatePipe,
  CurrencyPipe,
  PercentPipe,
  DecimalPipe,
  SlicePipe,
} from '@angular/common';

@Pipe({
  name: 'dynamicTable',
})
export class DynamicTablePipe implements PipeTransform {
  constructor(private injector: Injector) {}

  transform(value: any, pipeName?: string, pipeArgs?: any[]): any {
    if (!pipeName || value === null || value === undefined) {
      return value;
    }

    try {
      // Handle join pipe for arrays
      if (pipeName.toLowerCase() === 'join' && Array.isArray(value)) {
        const separator = pipeArgs && pipeArgs[0] ? pipeArgs[0] : ', ';
        const result = value.length > 0 ? value.join(separator) : '-';
        console.log('Join pipe processing:', { input: value, output: result });
        return result;
      }

      const pipe = this.getPipe(pipeName);
      if (!pipe) {
        console.warn(`Pipe '${pipeName}' not found, returning original value`);
        return value;
      }

      if (pipeArgs && pipeArgs.length > 0) {
        return pipe.transform(value, ...pipeArgs);
      }

      return pipe.transform(value);
    } catch (error) {
      console.error(`Error applying pipe '${pipeName}':`, error);
      return value;
    }
  }

  private getPipe(pipeName: string): PipeTransform | null {
    switch (pipeName.toLowerCase()) {
      case 'currency':
        return this.injector.get(CurrencyPipe);
      case 'date':
        return this.injector.get(DatePipe);
      case 'number':
      case 'decimal':
        return this.injector.get(DecimalPipe);
      case 'percent':
        return this.injector.get(PercentPipe);
      case 'slice':
        return this.injector.get(SlicePipe);
      default:
        return null;
    }
  }
}
