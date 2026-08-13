using DGII.Application.Dtos;
using DGII.Application.Interfaces;
using MediatR;

namespace DGII.Application.Taxpayers.Queries;

public record GetTaxpayersQuery : IRequest<IEnumerable<TaxpayerDto>>;

public class GetTaxpayersQueryHandler : IRequestHandler<GetTaxpayersQuery, IEnumerable<TaxpayerDto>>
{
    private readonly ITaxpayerService _taxpayerService;

    public GetTaxpayersQueryHandler(ITaxpayerService taxpayerService)
    {
        _taxpayerService = taxpayerService;
    }

    public async Task<IEnumerable<TaxpayerDto>> Handle(GetTaxpayersQuery request, CancellationToken cancellationToken)
    {
        return await _taxpayerService.GetTaxpayersAsync(cancellationToken);
    }
}
