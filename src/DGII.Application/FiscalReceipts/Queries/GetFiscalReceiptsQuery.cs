using DGII.Application.Dtos;
using DGII.Application.Interfaces;
using MediatR;

namespace DGII.Application.FiscalReceipts.Queries;

public record GetFiscalReceiptsQuery : IRequest<IEnumerable<FiscalReceiptDto>>;

public class GetFiscalReceiptsQueryHandler : IRequestHandler<GetFiscalReceiptsQuery, IEnumerable<FiscalReceiptDto>>
{
    private readonly IFiscalReceiptService _fiscalReceiptService;

    public GetFiscalReceiptsQueryHandler(IFiscalReceiptService fiscalReceiptService)
    {
        _fiscalReceiptService = fiscalReceiptService;
    }

    public async Task<IEnumerable<FiscalReceiptDto>> Handle(GetFiscalReceiptsQuery request, CancellationToken cancellationToken)
    {
        return await _fiscalReceiptService.GetFiscalReceiptsAsync(cancellationToken);
    }
}
