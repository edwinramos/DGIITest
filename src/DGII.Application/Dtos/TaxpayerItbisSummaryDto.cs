namespace DGII.Application.Dtos;

public class TaxpayerItbisSummaryDto
{
    public string RncCedula { get; set; } = string.Empty;
    public string Nombre { get; set; } = string.Empty;
    public string Tipo { get; set; } = string.Empty;
    public string Estatus { get; set; } = string.Empty;
    public decimal TotalItbis { get; set; }
}
