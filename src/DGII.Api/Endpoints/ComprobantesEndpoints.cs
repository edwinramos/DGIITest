using DGII.Application.Dtos;
using DGII.Application.FiscalReceipts.Queries;
using MediatR;

namespace DGII.Api.Endpoints;

public static class ComprobantesEndpoints
{
    public static IEndpointRouteBuilder MapComprobantesEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/api/comprobantes")
            .WithTags("Comprobantes");

        group.MapGet("/", async (IMediator mediator, CancellationToken cancellationToken) =>
        {
            var receipts = await mediator.Send(new GetFiscalReceiptsQuery(), cancellationToken);
            return Results.Ok(receipts);
        })
        .WithName("GetFiscalReceipts")
        .Produces<IEnumerable<FiscalReceiptDto>>(StatusCodes.Status200OK);

        return routes;
    }
}
