import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'replaceDop',
  standalone: true
})
export class ReplaceDopPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return 'RD$0.00';
    return value.replace('DOP', 'RD$').replace('$', 'RD$').replace('RD$RD$', 'RD$');
  }
}

@Pipe({
  name: 'rdCurrency',
  standalone: true
})
export class RdCurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined) return 'RD$0.00';
    const formatted = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
    return `RD$${formatted}`;
  }
}
