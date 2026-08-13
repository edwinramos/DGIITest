using DGII.Application.Dtos;

namespace DGII.Application.Interfaces;

public interface ITaxpayerService
{
    Task<IEnumerable<TaxpayerDto>> GetTaxpayersAsync(CancellationToken cancellationToken = default);
    Task<IEnumerable<TaxpayerItbisSummaryDto>> GetTaxpayerItbisSummaryAsync(CancellationToken cancellationToken = default);
}
