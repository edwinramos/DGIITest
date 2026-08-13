import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaxpayerItbisSummary } from '../../models/taxpayer.model';
import { FiscalReceipt } from '../../models/fiscal-receipt.model';
import { RdCurrencyPipe } from '../../pipes/rd-currency.pipe';

@Component({
  selector: 'app-taxpayer-table',
  standalone: true,
  imports: [CommonModule, FormsModule, RdCurrencyPipe],
  template: `
    <div class="table-card">
      <!-- Toolbar Section -->
      <div class="table-toolbar">
        <div class="search-box">
          <svg class="search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            [(ngModel)]="searchQuery"
            (ngModelChange)="onSearchChange()"
            placeholder="Buscar por RNC/Cédula, Nombre, Tipo o Estatus..."
            class="search-input"
          />
          <button *ngIf="searchQuery" (click)="clearSearch()" class="btn-clear-search" title="Limpiar búsqueda">&times;</button>
        </div>

        <div class="filter-group">
          <select [(ngModel)]="statusFilter" (change)="applyFilters()" class="filter-select">
            <option value="ALL">Todos los Estatus</option>
            <option value="ACTIVO">ACTIVO</option>
            <option value="INACTIVO">INACTIVO</option>
          </select>

          <select [(ngModel)]="typeFilter" (change)="applyFilters()" class="filter-select">
            <option value="ALL">Todos los Tipos</option>
            <option value="PERSONA_FISICA">PERSONA FISICA</option>
            <option value="PERSONA_JURIDICA">PERSONA JURIDICA</option>
          </select>
        </div>
      </div>

      <!-- Error State -->
      <div *ngIf="error" class="error-container">
        <div class="error-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </div>
        <div class="error-content">
          <h4>Error al cargar los datos</h4>
          <p>{{ errorMessage || 'No se pudo conectar con el servicio backend de la DGII.' }}</p>
        </div>
        <button (click)="retry.emit()" class="btn-retry">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
          Reintentar
        </button>
      </div>

      <!-- Data Table -->
      <div *ngIf="!error" class="table-responsive">
        <table class="dgii-table">
          <thead>
            <tr>
              <th>RNC / Cédula</th>
              <th>Nombre o Razón Social</th>
              <th>Tipo de Contribuyente</th>
              <th>Estatus</th>
              <th class="text-right">Total ITBIS 18%</th>
              <th class="text-center">Acción</th>
            </tr>
          </thead>
          <tbody>
            <!-- Loading Skeletons -->
            <ng-container *ngIf="loading">
              <tr *ngFor="let i of [1,2,3,4,5]">
                <td><div class="skeleton sk-text" style="width: 110px;"></div></td>
                <td><div class="skeleton sk-text" style="width: 220px;"></div></td>
                <td><div class="skeleton sk-pill"></div></td>
                <td><div class="skeleton sk-pill"></div></td>
                <td class="text-right"><div class="skeleton sk-text" style="width: 90px; margin-left: auto;"></div></td>
                <td class="text-center"><div class="skeleton sk-pill" style="width: 80px; margin: 0 auto;"></div></td>
              </tr>
            </ng-container>

            <!-- Data Rows -->
            <ng-container *ngIf="!loading && filteredItems.length > 0">
              <tr *ngFor="let item of filteredItems" class="table-row" (click)="selectTaxpayer(item)" title="Haga clic para ver los comprobantes fiscales y detalle de ITBIS">
                <td class="rnc-cell font-mono">
                  <span>{{ formatRnc(item.rncCedula) }}</span>
                </td>
                <td class="nombre-cell font-semibold">
                  {{ item.nombre }}
                </td>
                <td>
                  <span class="badge" [class.badge-fisica]="item.tipo === 'PERSONA_FISICA'" [class.badge-juridica]="item.tipo === 'PERSONA_JURIDICA'">
                    {{ item.tipo === 'PERSONA_FISICA' ? 'Persona Física' : 'Persona Jurídica' }}
                  </span>
                </td>
                <td>
                  <span class="badge" [class.badge-active]="item.estatus === 'ACTIVO'" [class.badge-inactive]="item.estatus === 'INACTIVO'">
                    <span class="badge-dot"></span>
                    {{ item.estatus }}
                  </span>
                </td>
                <td class="text-right">
                  <span class="itbis-amount" [class.zero-itbis]="item.totalItbis === 0">
                    {{ item.totalItbis | rdCurrency }}
                  </span>
                </td>
                <td class="text-center" (click)="$event.stopPropagation()">
                  <button (click)="selectTaxpayer(item)" class="btn-view-details">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    Ver Comprobantes
                  </button>
                </td>
              </tr>
            </ng-container>

            <!-- Empty State -->
            <tr *ngIf="!loading && filteredItems.length === 0">
              <td colspan="6" class="empty-cell">
                <div class="empty-state">
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="empty-icon"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                  <h3>No se encontraron contribuyentes</h3>
                  <p>No hay resultados que coincidan con la búsqueda o filtros seleccionados.</p>
                  <button *ngIf="searchQuery || statusFilter !== 'ALL' || typeFilter !== 'ALL'" (click)="resetFilters()" class="btn-reset-filters">
                    Restablecer Filtros
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Footer Summary -->
      <div *ngIf="!loading && !error && filteredItems.length > 0" class="table-footer">
        <span class="record-count">Mostrando {{ filteredItems.length }} de {{ items.length }} contribuyentes</span>
        <span class="filtered-total">
          Suma ITBIS Filtrado: <strong>{{ getFilteredTotalItbis() | rdCurrency }}</strong>
        </span>
      </div>
    </div>

    <!-- Modal for Selected Taxpayer Details & Receipts -->
    <div *ngIf="selectedTaxpayer" class="modal-backdrop animate-fade-in" (click)="closeModal()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <div class="header-info">
            <span class="taxpayer-rnc font-mono">{{ formatRnc(selectedTaxpayer.rncCedula) }}</span>
            <h2 class="taxpayer-title">{{ selectedTaxpayer.nombre }}</h2>
            <div class="modal-badges">
              <span class="badge" [class.badge-fisica]="selectedTaxpayer.tipo === 'PERSONA_FISICA'" [class.badge-juridica]="selectedTaxpayer.tipo === 'PERSONA_JURIDICA'">
                {{ selectedTaxpayer.tipo === 'PERSONA_FISICA' ? 'Persona Física' : 'Persona Jurídica' }}
              </span>
              <span class="badge" [class.badge-active]="selectedTaxpayer.estatus === 'ACTIVO'" [class.badge-inactive]="selectedTaxpayer.estatus === 'INACTIVO'">
                {{ selectedTaxpayer.estatus }}
              </span>
            </div>
          </div>
          <button (click)="closeModal()" class="btn-close-modal">&times;</button>
        </div>

        <div class="modal-body">
          <!-- Summary Banner -->
          <div class="modal-summary-banner">
            <div class="banner-stat">
              <span class="stat-label">Comprobantes Fiscales</span>
              <span class="stat-value">{{ selectedTaxpayerReceipts.length }}</span>
            </div>
            <div class="banner-stat highlight-stat">
              <span class="stat-label">Total ITBIS 18% Transacciones</span>
              <span class="stat-value font-mono">{{ selectedTaxpayer.totalItbis | rdCurrency }}</span>
            </div>
          </div>

          <!-- Receipts Table -->
          <h3 class="section-subtitle">Detalle de Comprobantes Fiscales (NCF)</h3>
          
          <div class="table-responsive modal-table-container">
            <table class="dgii-table modal-table">
              <thead>
                <tr>
                  <th>NCF (Comprobante)</th>
                  <th class="text-right">Monto Facturado</th>
                  <th class="text-right">ITBIS 18% Reportado</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let receipt of selectedTaxpayerReceipts" class="modal-row">
                  <td class="font-mono font-bold text-blue">
                    <span class="ncf-pill">{{ receipt.ncf }}</span>
                  </td>
                  <td class="text-right font-mono">{{ receipt.monto | rdCurrency }}</td>
                  <td class="text-right font-mono font-bold text-teal">{{ receipt.itbis18 | rdCurrency }}</td>
                </tr>

                <tr *ngIf="selectedTaxpayerReceipts.length === 0">
                  <td colspan="3" class="empty-receipts-cell">
                    <div class="empty-receipts-state">
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                      <p>Este contribuyente no registra comprobantes fiscales en el sistema.</p>
                      <span class="zero-summary">Suma Total de ITBIS: <strong>RD$0.00</strong></span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="modal-footer">
          <button (click)="closeModal()" class="btn-modal-close">Cerrar</button>
        </div>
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
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .search-box {
      position: relative;
      flex: 1;
      min-width: 280px;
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
      transition: all 0.2s ease;
      background-color: #FFFFFF;
    }

    .search-input:focus {
      border-color: var(--accent-teal);
      box-shadow: 0 0 0 3px var(--accent-teal-glow);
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

    .filter-group {
      display: flex;
      gap: 0.75rem;
    }

    .filter-select {
      padding: 9px 14px;
      border: 1px solid #CBD5E1;
      border-radius: 10px;
      font-size: 0.85rem;
      background-color: #FFFFFF;
      color: var(--text-main);
      outline: none;
      cursor: pointer;
    }

    .filter-select:focus {
      border-color: var(--accent-teal);
    }

    .table-responsive {
      width: 100%;
      overflow-x: auto;
    }

    .dgii-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 0.9rem;
    }

    .dgii-table th {
      background: #F1F5F9;
      color: var(--primary-navy);
      font-family: var(--font-heading);
      font-weight: 700;
      padding: 14px 18px;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      border-bottom: 2px solid #E2E8F0;
    }

    .dgii-table td {
      padding: 16px 18px;
      border-bottom: 1px solid #F1F5F9;
      color: var(--text-main);
    }

    .table-row {
      transition: background-color 0.15s ease;
      cursor: pointer;
    }

    .table-row:hover {
      background-color: #F0FDFA;
    }

    .font-mono {
      font-family: 'Courier New', Courier, monospace;
    }

    .font-semibold { font-weight: 600; }
    .font-bold { font-weight: 700; }

    .text-right { text-align: right; }
    .text-center { text-align: center; }

    .itbis-amount {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 1.05rem;
      color: var(--accent-teal);
    }

    .itbis-amount.zero-itbis {
      color: #94A3B8;
      font-weight: 500;
    }

    .btn-view-details {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #EFF6FF;
      color: #1D4ED8;
      border: 1px solid #BFDBFE;
      padding: 6px 12px;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-view-details:hover {
      background: #1D4ED8;
      color: #FFFFFF;
      border-color: #1D4ED8;
    }

    .badge-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      display: inline-block;
    }

    .badge-active .badge-dot { background-color: #059669; }
    .badge-inactive .badge-dot { background-color: #DC2626; }

    /* Skeleton Styles */
    .sk-text { height: 18px; border-radius: 4px; }
    .sk-pill { height: 24px; width: 100px; border-radius: 9999px; }

    /* Error state */
    .error-container {
      padding: 2.5rem;
      display: flex;
      align-items: center;
      gap: 1.5rem;
      background: #FEF2F2;
      border-bottom: 1px solid #FCA5A5;
      color: #991B1B;
    }

    .error-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: #FEE2E2;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #DC2626;
      flex-shrink: 0;
    }

    .btn-retry {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #DC2626;
      color: #FFFFFF;
      border: none;
      padding: 10px 18px;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
    }

    /* Empty state */
    .empty-cell { padding: 3.5rem 1.5rem !important; }
    .empty-state { display: flex; flex-direction: column; align-items: center; text-align: center; color: var(--text-muted); }
    .empty-icon { color: #CBD5E1; margin-bottom: 1rem; }
    .btn-reset-filters { background: #F1F5F9; color: var(--text-main); border: 1px solid #CBD5E1; padding: 8px 16px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; cursor: pointer; }

    .table-footer { padding: 1rem 1.5rem; background: #FAFAFA; border-top: 1px solid #E2E8F0; display: flex; justify-content: space-between; font-size: 0.85rem; color: var(--text-muted); }

    /* Modal Styles */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.65);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1.5rem;
    }

    .modal-card {
      background: #FFFFFF;
      border-radius: 20px;
      width: 100%;
      max-width: 750px;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
      overflow: hidden;
      border: 1px solid var(--card-border);
    }

    .modal-header {
      padding: 1.5rem 2rem;
      background: var(--bg-gradient);
      color: #FFFFFF;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .taxpayer-rnc {
      font-size: 0.85rem;
      color: var(--accent-teal-light);
      letter-spacing: 0.05em;
    }

    .taxpayer-title {
      font-family: var(--font-heading);
      font-size: 1.35rem;
      font-weight: 700;
      margin: 4px 0 8px 0;
    }

    .modal-badges {
      display: flex;
      gap: 8px;
    }

    .btn-close-modal {
      background: rgba(255, 255, 255, 0.15);
      border: none;
      color: #FFFFFF;
      font-size: 1.5rem;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
    }

    .btn-close-modal:hover { background: rgba(255, 255, 255, 0.25); }

    .modal-body {
      padding: 1.5rem 2rem;
      overflow-y: auto;
      flex: 1;
    }

    .modal-summary-banner {
      display: flex;
      gap: 1rem;
      background: #F8FAFC;
      border: 1px solid #E2E8F0;
      border-radius: 14px;
      padding: 1.25rem;
      margin-bottom: 1.5rem;
    }

    .banner-stat {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .highlight-stat {
      background: #F0FDFA;
      border: 1px solid #CCFBF1;
      padding: 10px 14px;
      border-radius: 10px;
    }

    .stat-label {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .stat-value {
      font-family: var(--font-heading);
      font-size: 1.4rem;
      font-weight: 800;
      color: var(--primary-navy);
    }

    .highlight-stat .stat-value {
      color: var(--accent-teal);
    }

    .section-subtitle {
      font-family: var(--font-heading);
      font-size: 1rem;
      font-weight: 700;
      color: var(--primary-navy);
      margin-bottom: 1rem;
    }

    .modal-table-container {
      border: 1px solid #E2E8F0;
      border-radius: 12px;
    }

    .ncf-pill {
      background: #EFF6FF;
      color: #1D4ED8;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 0.85rem;
    }

    .text-blue { color: #1D4ED8; }
    .text-teal { color: var(--accent-teal); }

    .empty-receipts-cell {
      padding: 2.5rem !important;
      text-align: center;
    }

    .empty-receipts-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      color: var(--text-muted);
      gap: 6px;
    }

    .zero-summary {
      font-size: 0.9rem;
      color: var(--text-main);
    }

    .modal-footer {
      padding: 1rem 2rem;
      background: #FAFAFA;
      border-top: 1px solid #E2E8F0;
      display: flex;
      justify-content: flex-end;
    }

    .btn-modal-close {
      background: var(--primary-navy);
      color: #FFFFFF;
      border: none;
      padding: 10px 24px;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
    }

    .btn-modal-close:hover {
      background: var(--primary-navy-light);
    }
  `]
})
export class TaxpayerTableComponent {
  private _items: TaxpayerItbisSummary[] = [];
  filteredItems: TaxpayerItbisSummary[] = [];

  @Input()
  set items(val: TaxpayerItbisSummary[]) {
    this._items = val || [];
    this.applyFilters();
  }
  get items(): TaxpayerItbisSummary[] {
    return this._items;
  }

  @Input() receipts: FiscalReceipt[] = [];
  @Input() loading: boolean = false;
  @Input() error: boolean = false;
  @Input() errorMessage: string = '';
  @Output() retry = new EventEmitter<void>();

  searchQuery: string = '';
  statusFilter: string = 'ALL';
  typeFilter: string = 'ALL';

  selectedTaxpayer: TaxpayerItbisSummary | null = null;
  selectedTaxpayerReceipts: FiscalReceipt[] = [];

  selectTaxpayer(item: TaxpayerItbisSummary) {
    this.selectedTaxpayer = item;
    this.selectedTaxpayerReceipts = this.receipts.filter(r => r.rncCedula === item.rncCedula);
  }

  closeModal() {
    this.selectedTaxpayer = null;
    this.selectedTaxpayerReceipts = [];
  }

  onSearchChange() {
    this.applyFilters();
  }

  clearSearch() {
    this.searchQuery = '';
    this.applyFilters();
  }

  resetFilters() {
    this.searchQuery = '';
    this.statusFilter = 'ALL';
    this.typeFilter = 'ALL';
    this.applyFilters();
  }

  applyFilters() {
    let result = [...this._items];

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(item =>
        item.rncCedula.toLowerCase().includes(q) ||
        item.nombre.toLowerCase().includes(q) ||
        item.tipo.toLowerCase().includes(q) ||
        item.estatus.toLowerCase().includes(q)
      );
    }

    if (this.statusFilter !== 'ALL') {
      result = result.filter(item => item.estatus === this.statusFilter);
    }

    if (this.typeFilter !== 'ALL') {
      result = result.filter(item => item.tipo === this.typeFilter);
    }

    this.filteredItems = result;
  }

  getFilteredTotalItbis(): number {
    return this.filteredItems.reduce((acc, cur) => acc + (cur.totalItbis || 0), 0);
  }

  formatRnc(rnc: string): string {
    if (!rnc) return '';
    if (rnc.length === 11) {
      return `${rnc.substring(0, 3)}-${rnc.substring(3, 10)}-${rnc.substring(10)}`;
    }
    return rnc;
  }
}
