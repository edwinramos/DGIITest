using DGII.Domain.Enums;

namespace DGII.Domain.Entities;

public class Taxpayer
{
    public int Id { get; set; }
    public string RncCedula { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public TaxpayerType Tipo { get; set; }
    public TaxpayerStatus Estatus { get; set; }

    public ICollection<FiscalReceipt> FiscalReceipts { get; set; } = new List<FiscalReceipt>();
}
