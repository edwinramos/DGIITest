using DGII.Application.Dtos;
using DGII.Application.FiscalReceipts.Queries;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace DGII.Api.Controllers;

[ApiController]
[Route("api/comprobantes")]
[Produces("application/json")]
public class ComprobantesController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly ILogger<ComprobantesController> _logger;

    public ComprobantesController(IMediator mediator, ILogger<ComprobantesController> logger)
    {
        _mediator = mediator;
        _logger = logger;
    }

    [HttpGet]
    [ProducesResponseType(typeof(IEnumerable<FiscalReceiptDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IEnumerable<FiscalReceiptDto>>> GetFiscalReceipts(CancellationToken cancellationToken)
    {
        _logger.LogInformation("Retrieving all fiscal receipts via CQRS query");
        var receipts = await _mediator.Send(new GetFiscalReceiptsQuery(), cancellationToken);
        return Ok(receipts);
    }
}
