import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Taxpayer, TaxpayerItbisSummary } from '../models/taxpayer.model';
import { FiscalReceipt } from '../models/fiscal-receipt.model';

@Injectable({
  providedIn: 'root'
})
export class TaxpayerService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:5000/api';

  getTaxpayers(): Observable<Taxpayer[]> {
    return this.http.get<Taxpayer[]>(`${this.apiUrl}/contribuyentes`);
  }

  getTaxpayerItbisSummary(): Observable<TaxpayerItbisSummary[]> {
    return this.http.get<TaxpayerItbisSummary[]>(`${this.apiUrl}/contribuyentes/resumen-itbis`);
  }

  getFiscalReceipts(): Observable<FiscalReceipt[]> {
    return this.http.get<FiscalReceipt[]>(`${this.apiUrl}/comprobantes`);
  }
}
