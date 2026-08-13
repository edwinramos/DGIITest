using DGII.Application.Dtos;
using DGII.Application.Taxpayers.Queries;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace DGII.Api.Controllers;

[ApiController]
[Route("api/contribuyentes")]
[Produces("application/json")]
public class ContribuyentesController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILogger<ContribuyentesController> _logger;

    public ContribuyentesController(IMediator mediator, ILogger<ContribuyentesController> logger)
    {
        _mediator = mediator;
        _logger = logger;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<TaxpayerDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<TaxpayerDto>>> GetTaxpayers(CancellationToken cancellationToken)
    {
        _logger.LogInformation("Retrieving all taxpayers via CQRS query");
        var taxpayers = await _mediator.Send(new GetTaxpayersQuery(), cancellationToken);
        return Ok(taxpayers);
    }

    [HttpGet("resumen-itbis")]
    [ProducesResponseType(typeof(IEnumerable<TaxpayerItbisSummaryDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<TaxpayerItbisSummaryDto>>> GetTaxpayerItbisSummary(CancellationToken cancellationToken)
    {
        _logger.LogInformation("Retrieving taxpayer ITBIS summary aggregation via CQRS query");
        var summary = await _mediator.Send(new GetTaxpayerItbisSummaryQuery(), cancellationToken);
        return Ok(summary);
    }
}
