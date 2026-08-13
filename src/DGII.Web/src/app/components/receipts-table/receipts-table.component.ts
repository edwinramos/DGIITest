import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FiscalReceipt } from '../../models/fiscal-receipt.model';
import { RdCurrencyPipe } from '../../pipes/rd-currency.pipe';

@Component({
  selector: 'app-receipts-table',
  standalone: true,
  imports: [CommonModule, FormsModule, RdCurrencyPipe],
  template: `
    <div class="table-card">
      <div class="table-toolbar">
        <div class="search-box">
          <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            [(ngModel)]="searchQuery"
            (ngModelChange)="applyFilters()"
            placeholder="Buscar por NCF o RNC/Cédula..."
            class="search-input"
          />
          <button *ngIf="searchQuery" (click)="clearSearch()" class="btn-clear-search">&times;</button>
        </div>
      </div>

      <div class="table-responsive">
        <table class="dgii-table">
          <thead>
            <tr>
              <th>NCF (Comprobante Fiscal)</th>
              <th>RNC / Cédula del Contribuyente</th>
              <th class="text-right">Monto Total</th>
              <th class="text-right">ITBIS 18% Reportado</th>
            </tr>
          </thead>
          <tbody>
            <ng-container *ngIf="loading">
              <tr *for="let i of [1,2,3]">
                <td><div class="skeleton sk-text" style="width: 140px;"></div></td>
                <td><div class="skeleton sk-text" style="width: 110px;"></div></td>
                <td class="text-right"><div class="skeleton sk-text" style="width: 80px; margin-left: auto;"></div></td>
                <td class="text-right"><div class="skeleton sk-text" style="width: 80px; margin-left: auto;"></div></td>
              </tr>
            </ng-container>

            <ng-container *ngIf="!loading && filteredItems.length > 0">
              <tr *ngFor="let receipt of filteredItems" class="table-row">
                <td class="ncf-cell font-mono font-bold">
                  <span class="ncf-badge">{{ receipt.ncf }}</span>
                </td>
                <td class="rnc-cell font-mono">{{ receipt.rncCedula }}</td>
                <td class="text-right font-semibold">{{ receipt.monto | rdCurrency }}</td>
                <td class="text-right font-bold highlight-itbis">{{ receipt.itbis18 | rdCurrency }}</td>
              </tr>
            </ng-container>

            <tr *ngIf="!loading && filteredItems.length === 0">
              <td colspan="4" class="empty-cell">
                <div class="empty-state">
                  <p>No se encontraron comprobantes fiscales registrados.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div *ngIf="!loading && filteredItems.length > 0" class="table-footer">
        <span>Mostrando {{ filteredItems.length }} comprobantes</span>
        <span>Total ITBIS Comprobantes: <strong>{{ getTotalItbis() | rdCurrency }}</strong></span>
      </div>
    </div>
  `,
  styles: [`
    .table-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 16px;
      box-shadow: var(--card-shadow);
      overflow: hidden;
      margin-bottom: 2rem;
    }

    .table-toolbar {
      padding: 1.25rem 1.5rem;
      background: #FAFAFA;
      border-bottom: 1px solid #E2E8F0;
    }

    .search-box {
      position: relative;
      max-width: 400px;
    }

    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
    }

    .search-input {
      width: 100%;
      padding: 10px 36px 10px 40px;
      border: 1px solid #CBD5E1;
      border-radius: 10px;
      font-size: 0.9rem;
      outline: none;
      background: #FFFFFF;
    }

    .btn-clear-search {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      font-size: 1.2rem;
      color: var(--text-muted);
      cursor: pointer;
    }

    .table-responsive { width: 100%; overflow-x: auto; }
    .dgii-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
    .dgii-table th { background: #F1F5F9; color: var(--primary-navy); padding: 14px 18px; font-weight: 700; font-size: 0.8rem; text-transform: uppercase; border-bottom: 2px solid #E2E8F0; }
    .dgii-table td { padding: 16px 18px; border-bottom: 1px solid #F1F5F9; }
    .table-row:hover { background-color: #F8FAFC; }
    
    .ncf-badge {
      background: #EFF6FF;
      color: #1D4ED8;
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid #BFDBFE;
    }

    .font-mono { font-family: 'Courier New', Courier, monospace; }
    .font-bold { font-weight: 700; }
    .font-semibold { font-weight: 600; }
    .text-right { text-align: right; }
    .highlight-itbis { color: var(--accent-teal); }

    .sk-text { height: 18px; border-radius: 4px; }
    .empty-cell { padding: 3rem !important; text-align: center; color: var(--text-muted); }
    .table-footer { padding: 1rem 1.5rem; background: #FAFAFA; border-top: 1px solid #E2E8F0; display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-muted); }
  `]
})
export class ReceiptsTableComponent {
  private _items: FiscalReceipt[] = [];
  filteredItems: FiscalReceipt[] = [];

  @Input()
  set items(val: FiscalReceipt[]) {
    this._items = val || [];
    this.applyFilters();
  }
  get items(): FiscalReceipt[] {
    return this._items;
  }

  @Input() loading: boolean = false;

  searchQuery: string = '';

  clearSearch() {
    this.searchQuery = '';
    this.applyFilters();
  }

  applyFilters() {
    if (!this.searchQuery.trim()) {
      this.filteredItems = [...this._items];
      return;
    }

    const q = this.searchQuery.toLowerCase().trim();
    this.filteredItems = this._items.filter(item =>
      item.ncf.toLowerCase().includes(q) ||
      item.rncCedula.toLowerCase().includes(q)
    );
  }

  getTotalItbis(): number {
    return this.filteredItems.reduce((acc, cur) => acc + (cur.itbis18 || 0), 0);
  }
}
