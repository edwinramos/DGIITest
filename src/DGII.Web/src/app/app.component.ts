import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './components/header/header.component';
import { SummaryCardsComponent } from './components/summary-cards/summary-cards.component';
import { TaxpayerTableComponent } from './components/taxpayer-table/taxpayer-table.component';
import { ReceiptsTableComponent } from './components/receipts-table/receipts-table.component';
import { TaxpayerService } from './services/taxpayer.service';
import { TaxpayerItbisSummary } from './models/taxpayer.model';
import { FiscalReceipt } from './models/fiscal-receipt.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    SummaryCardsComponent,
    TaxpayerTableComponent,
    ReceiptsTableComponent
  ],
  template: `
    <div class="app-wrapper">
      <app-header></app-header>

      <main class="main-container">
        <!-- Executive Statistics Cards -->
        <app-summary-cards
          [totalTaxpayers]="summaryItems.length"
          [activeTaxpayers]="getActiveCount()"
          [totalItbisCollected]="getTotalItbisCollected()"
          [totalReceiptsCount]="receiptsItems.length"
          [loading]="loading"
        ></app-summary-cards>

        <!-- Navigation Tabs & Actions -->
        <div class="navigation-bar">
          <div class="tab-group">
            <button
              [class.active]="activeTab === 'resumen'"
              (click)="activeTab = 'resumen'"
              class="tab-btn"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
              Resumen ITBIS (Vista Director)
            </button>

            <button
              [class.active]="activeTab === 'comprobantes'"
              (click)="activeTab = 'comprobantes'"
              class="tab-btn"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              Comprobantes Fiscales (NCF)
            </button>
          </div>

          <button (click)="loadAllData()" [disabled]="loading" class="btn-refresh" title="Actualizar datos desde el backend">
            <svg [class.spinning]="loading" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
            <span>Actualizar</span>
          </button>
        </div>

        <!-- Main Content Views -->
        <ng-container [ngSwitch]="activeTab">
          <app-taxpayer-table
            *ngSwitchCase="'resumen'"
            [items]="summaryItems"
            [receipts]="receiptsItems"
            [loading]="loading"
            [error]="error"
            [errorMessage]="errorMessage"
            (retry)="loadAllData()"
          ></app-taxpayer-table>

          <app-receipts-table
            *ngSwitchCase="'comprobantes'"
            [items]="receiptsItems"
            [loading]="loading"
          ></app-receipts-table>
        </ng-container>
      </main>

      <footer class="dgii-footer">
        <div class="footer-content">
          <p>&copy; 2026 Dirección General de Impuestos Internos (DGII) &bull; Todos los derechos reservados.</p>
          <p class="footer-meta">Prueba Técnica .NET 10 / Angular &bull; Clean Architecture Solution</p>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-wrapper {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .main-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 2rem 1.5rem;
      width: 100%;
      flex: 1;
    }

    .navigation-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .tab-group {
      display: flex;
      background: #E2E8F0;
      padding: 4px;
      border-radius: 12px;
      gap: 4px;
    }

    .tab-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      border-radius: 99px;
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .tab-btn.active {
      background: #FFFFFF;
      color: var(--primary-navy);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }

    .btn-refresh {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #FFFFFF;
      color: var(--primary-navy);
      border: 1px solid #CBD5E1;
      padding: 9px 18px;
      border-radius: 10px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      transition: all 0.2s ease;
    }

    .btn-refresh:hover:not(:disabled) {
      background: #F8FAFC;
      border-color: var(--accent-teal);
      color: var(--accent-teal);
    }

    .spinning {
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      100% { transform: rotate(360deg); }
    }

    .dgii-footer {
      background: #0F172A;
      color: #94A3B8;
      padding: 1.5rem 2rem;
      text-align: center;
      font-size: 0.85rem;
      border-top: 1px solid #1E293B;
      margin-top: auto;
    }

    .footer-content {
      max-width: 1400px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .footer-meta {
      font-size: 0.8rem;
      color: #64748B;
    }
  `]
})
export class AppComponent implements OnInit {
  private readonly taxpayerService = inject(TaxpayerService);

  activeTab: 'resumen' | 'comprobantes' = 'resumen';
  summaryItems: TaxpayerItbisSummary[] = [];
  receiptsItems: FiscalReceipt[] = [];

  loading: boolean = true;
  error: boolean = false;
  errorMessage: string = '';

  ngOnInit() {
    this.loadAllData();
  }

  loadAllData() {
    this.loading = true;
    this.error = false;
    this.errorMessage = '';

    this.taxpayerService.getTaxpayerItbisSummary().subscribe({
      next: (summary) => {
        this.summaryItems = summary || [];
        this.loadReceipts();
      },
      error: (err) => {
        this.loading = false;
        this.error = true;
        this.errorMessage = err?.message || 'Error al conectar con la API de la DGII.';
      }
    });
  }

  private loadReceipts() {
    this.taxpayerService.getFiscalReceipts().subscribe({
      next: (receipts) => {
        this.receiptsItems = receipts || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getActiveCount(): number {
    return this.summaryItems.filter(item => item.estatus === 'ACTIVO').length;
  }

  getTotalItbisCollected(): number {
    return this.summaryItems.reduce((acc, cur) => acc + (cur.totalItbis || 0), 0);
  }
}
