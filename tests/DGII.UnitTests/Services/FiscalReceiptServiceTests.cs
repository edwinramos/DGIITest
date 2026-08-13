using DGII.Domain.Entities;
using DGII.Domain.Enums;
using DGII.Infrastructure.Persistence;
using DGII.Infrastructure.Services;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace DGII.UnitTests.Services;

public class FiscalReceiptServiceTests
{
    private ApplicationDbContext GetInMemoryDbContext(string dbName)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName: dbName)
            .Options;

        return new ApplicationDbContext(options);
    }

    [Fact]
    public async Task GetFiscalReceiptsAsync_ShouldReturnAllReceiptsWithCorrectFields()
    {
        using var context = GetInMemoryDbContext(nameof(GetFiscalReceiptsAsync_ShouldReturnAllReceiptsWithCorrectFields));
        
        var taxpayer = new Taxpayer
        {
            Id = 1,
            RncCedula = "98754321012",
            Nombre = "JUAN PEREZ",
            Tipo = TaxpayerType.PERSONA_FISICA,
            Estatus = TaxpayerStatus.ACTIVO
        };

        context.Taxpayers.Add(taxpayer);
        context.FiscalReceipts.Add(new FiscalReceipt
        {
            Id = 1,
            TaxpayerId = 1,
            Taxpayer = taxpayer,
            NCF = "E310000000001",
            Monto = 200.00m,
            Itbis18 = 36.00m
        });
        await context.SaveChangesAsync();

        var service = new FiscalReceiptService(context);

        var receipts = (await service.GetFiscalReceiptsAsync()).ToList();

        receipts.Should().HaveCount(1);
        receipts.First().Ncf.Should().Be("E310000000001");
        receipts.First().RncCedula.Should().Be("98754321012");
        receipts.First().Monto.Should().Be(200.00m);
        receipts.First().Itbis18.Should().Be(36.00m);
    }
}
