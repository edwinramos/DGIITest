using System.Net;
using System.Net.Http.Json;
using DGII.Application.Dtos;
using FluentAssertions;
using Xunit;

namespace DGII.IntegrationTests.Controllers;

public class ContribuyentesControllerIntegrationTests : IClassFixture<CustomWebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public ContribuyentesControllerIntegrationTests(CustomWebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetTaxpayers_ShouldReturnOkStatusAndTaxpayersList()
    {
        var response = await _client.GetAsync("/api/contribuyentes");

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var taxpayers = await response.Content.ReadFromJsonAsync<List<TaxpayerDto>>();
        taxpayers.Should().NotBeNull();
        taxpayers.Should().HaveCountGreaterThanOrEqualTo(2);
    }

    [Fact]
    public async Task GetTaxpayerItbisSummary_ShouldReturnCorrectAggregatedItbis()
    {
        var response = await _client.GetAsync("/api/contribuyentes/resumen-itbis");

        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var summary = await response.Content.ReadFromJsonAsync<List<TaxpayerItbisSummaryDto>>();
        summary.Should().NotBeNull();

        var juanPerez = summary!.FirstOrDefault(t => t.RncCedula == "98754321012");
        juanPerez.Should().NotBeNull();
        juanPerez!.TotalItbis.Should().Be(216.00m);

        var mariaRod = summary.FirstOrDefault(t => t.RncCedula == "40212345678");
        mariaRod.Should().NotBeNull();
        mariaRod!.TotalItbis.Should().Be(0.00m);
    }
}
