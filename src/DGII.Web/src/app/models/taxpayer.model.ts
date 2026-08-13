export interface Taxpayer {
  rncCedula: string;
  nombre: string;
  tipo: 'PERSONA_FISICA' | 'PERSONA_JURIDICA' | string;
  estatus: 'ACTIVO' | 'INACTIVO' | string;
}

export interface TaxpayerItbisSummary {
  rncCedula: string;
  nombre: string;
  tipo: 'PERSONA_FISICA' | 'PERSONA_JURIDICA' | string;
  estatus: 'ACTIVO' | 'INACTIVO' | string;
  totalItbis: number;
}
