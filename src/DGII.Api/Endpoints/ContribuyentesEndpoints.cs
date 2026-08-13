using DGII.Application.Dtos;
using DGII.Application.Taxpayers.Queries;
using MediatR;

namespace DGII.Api.Endpoints;

public static class ContribuyentesEndpoints
{
    public static IEndpointRouteBuilder MapContribuyentesEndpoints(this IEndpointRouteBuilder routes)
    {
        var group = routes.MapGroup("/api/contribuyentes")
            .WithTags("Contribuyentes");

        group.MapGet("/", async (IMediator mediator, CancellationToken cancellationToken) =>
        {
            var taxpayers = await mediator.Send(new GetTaxpayersQuery(), cancellationToken);
            return Results.Ok(taxpayers);
        })
        .WithName("GetTaxpayers")
        .Produces<IEnumerable<TaxpayerDto>>(StatusCodes.Status200OK);

        group.MapGet("/resumen-itbis", async (IMediator mediator, CancellationToken cancellationToken) =>
        {
            var summary = await mediator.Send(new GetTaxpayerItbisSummaryQuery(), cancellationToken);
            return Results.Ok(summary);
        })
        .WithName("GetTaxpayerItbisSummary")
        .Produces<IEnumerable<TaxpayerItbisSummaryDto>>(StatusCodes.Status200OK);

        return routes;
    }
}
