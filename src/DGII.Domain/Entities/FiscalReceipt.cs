namespace DGII.Domain.Entities;

public class FiscalReceipt
{
    public int Id { get; set; }
    public int TaxpayerId { get; set; }
    public Taxpayer Taxpayer { get; set; } = null!;
    public string NCF { get; set; } = string.Empty;
    public decimal Monto { get; set; }
    public decimal Itbis18 { get; set; }
}
