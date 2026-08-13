using DGII.Application.Dtos;

namespace DGII.Application.Interfaces;

public interface IFiscalReceiptService
{
    Task<IEnumerable<FiscalReceiptDto>> GetFiscalReceiptsAsync(CancellationToken cancellationToken = default);
}
