using DGII.Domain.Entities;
using DGII.Domain.Enums;
using DGII.Infrastructure.Persistence;
using DGII.Infrastructure.Services;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace DGII.UnitTests.Services;

public class TaxpayerServiceTests
{
    private ApplicationDbContext GetInMemoryDbContext(string dbName)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: dbName)
            .Options;

        return new ApplicationDbContext(options);
    }

    [Fact]
    public async Task GetTaxpayersAsync_ShouldReturnAllTaxpayers()
    {
        using var context = GetInMemoryDbContext(nameof(GetTaxpayersAsync_ShouldReturnAllTaxpayers));
        context.Taxpayers.AddRange(
            new Taxpayer { Id = 1, RncCedula = "98754321012", Nombre = "JUAN PEREZ", Tipo = TaxpayerType.PERSONA_FISICA, Estatus = TaxpayerStatus.ACTIVO },
            new Taxpayer { Id = 2, RncCedula = "123456789", Nombre = "FARMACIA CENTRAL SRL", Tipo = TaxpayerType.PERSONA_JURIDICA, Estatus = TaxpayerStatus.INACTIVO }
        );
        await context.SaveChangesAsync();

        var service = new TaxpayerService(context);

        var result = await service.GetTaxpayersAsync();

        result.Should().HaveCount(2);
        result.Should().ContainSingle(t => t.RncCedula == "98754321012" && t.Nombre == "JUAN PEREZ");
    }

    [Fact]
    public async Task GetTaxpayerItbisSummaryAsync_ShouldCalculateCorrectItbisSumPerTaxpayer()
    {
        using var context = GetInMemoryDbContext(nameof(GetTaxpayerItbisSummaryAsync_ShouldCalculateCorrectItbisSumPerTaxpayer));
        
        var taxpayer = new Taxpayer
        {
            Id = 1,
            RncCedula = "98754321012",
            Nombre = "JUAN PEREZ",
            Tipo = TaxpayerType.PERSONA_FISICA,
            Estatus = TaxpayerStatus.ACTIVO,
            FiscalReceipts = new List<FiscalReceipt>
            {
                new FiscalReceipt { Id = 101, NCF = "E310000000001", Monto = 200.00m, Itbis18 = 36.00m },
                new FiscalReceipt { Id = 102, NCF = "E310000000002", Monto = 1000.00m, Itbis18 = 180.00m }
            }
        };

        context.Taxpayers.Add(taxpayer);
        await context.SaveChangesAsync();

        var service = new TaxpayerService(context);

        var result = (await service.GetTaxpayerItbisSummaryAsync()).ToList();

        result.Should().HaveCount(1);
        result.First().TotalItbis.Should().Be(216.00m);
    }

    [Fact]
    public async Task GetTaxpayerItbisSummaryAsync_ShouldReturnZeroItbis_ForTaxpayerWithoutReceipts()
    {
        using var context = GetInMemoryDbContext(nameof(GetTaxpayerItbisSummaryAsync_ShouldReturnZeroItbis_ForTaxpayerWithoutReceipts));
        
        var taxpayer = new Taxpayer
        {
            Id = 2,
            RncCedula = "40212345678",
            Nombre = "MARIA RODRIGUEZ",
            Tipo = TaxpayerType.PERSONA_FISICA,
            Estatus = TaxpayerStatus.ACTIVO,
            FiscalReceipts = new List<FiscalReceipt>()
        };

        context.Taxpayers.Add(taxpayer);
        await context.SaveChangesAsync();

        var service = new TaxpayerService(context);

        var result = (await service.GetTaxpayerItbisSummaryAsync()).ToList();

        result.Should().HaveCount(1);
        result.First().RncCedula.Should().Be("40212345678");
        result.First().TotalItbis.Should().Be(0.00m);
    }
}
