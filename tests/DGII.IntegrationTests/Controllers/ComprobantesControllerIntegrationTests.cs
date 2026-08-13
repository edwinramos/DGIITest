using System.Net;
using System.Net.Http.Json;
using DGII.Application.Dtos;
using FluentAssertions;
using Xunit;

namespace DGII.IntegrationTests.Controllers;

public class ComprobantesControllerIntegrationTests : IClassFixture<CustomWebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public ComprobantesControllerIntegrationTests(CustomWebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetFiscalReceipts_ShouldReturnOkStatusAndReceiptsList()
    {
        var response = await _client.GetAsync("/api/comprobantes");

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var receipts = await response.Content.ReadFromJsonAsync<List<FiscalReceiptDto>>();
        receipts.Should().NotBeNull();
        receipts.Should().HaveCountGreaterThanOrEqualTo(2);
        receipts.Should().ContainSingle(r => r.Ncf == "E310000000001" && r.Itbis18 == 36.00m);
    }
}
