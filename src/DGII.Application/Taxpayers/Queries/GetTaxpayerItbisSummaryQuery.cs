using DGII.Application.Dtos;
using DGII.Application.Interfaces;
using MediatR;

namespace DGII.Application.Taxpayers.Queries;

public record GetTaxpayerItbisSummaryQuery : IRequest<IEnumerable<TaxpayerItbisSummaryDto>>;

public class GetTaxpayerItbisSummaryQueryHandler : IRequestHandler<GetTaxpayerItbisSummaryQuery, IEnumerable<TaxpayerItbisSummaryDto>>
{
    private readonly ITaxpayerService _taxpayerService;

    public GetTaxpayerItbisSummaryQueryHandler(ITaxpayerService taxpayerService)
    {
        _taxpayerService = taxpayerService;
    }

    public async Task<IEnumerable<TaxpayerItbisSummaryDto>> Handle(GetTaxpayerItbisSummaryQuery request, CancellationToken cancellationToken)
    {
        return await _taxpayerService.GetTaxpayerItbisSummaryAsync(cancellationToken);
    }
}
