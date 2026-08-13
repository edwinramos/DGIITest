using DGII.Domain.Entities;
using DGII.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace DGII.Infrastructure.Persistence;

public static class DbInitializer
{
    public static async Task SeedAsync(ApplicationDbContext context, ILogger logger)
    {
        try
        {
            if (context.Database.IsRelational())
            {
                await context.Database.MigrateAsync();
            }
            else
            {
                await context.Database.EnsureCreatedAsync();
            }

            if (await context.Taxpayers.AnyAsync())
            {
                logger.LogInformation("Database already seeded.");
                return;
            }

            logger.LogInformation("Seeding initial data...");

            var taxpayers = new List<Taxpayer>
            {
                new Taxpayer
                {
                    RncCedula = "98754321012",
                    Nombre = "JUAN PEREZ",
                    Tipo = TaxpayerType.PERSONA_FISICA,
                    Estatus = TaxpayerStatus.ACTIVO,
                    FiscalReceipts = new List<FiscalReceipt>
                    {
                        new FiscalReceipt { NCF = "E310000000001", Monto = 200.00m, Itbis18 = 36.00m },
                        new FiscalReceipt { NCF = "E310000000002", Monto = 1000.00m, Itbis18 = 180.00m }
                    }
                },
                new Taxpayer
                {
                    RncCedula = "123456789",
                    Nombre = "FARMACIA CENTRAL SRL",
                    Tipo = TaxpayerType.PERSONA_JURIDICA,
                    Estatus = TaxpayerStatus.INACTIVO,
                    FiscalReceipts = new List<FiscalReceipt>
                    {
                        new FiscalReceipt { NCF = "E310000000003", Monto = 3000.00m, Itbis18 = 540.00m }
                    }
                },
                new Taxpayer
                {
                    RncCedula = "101001111",
                    Nombre = "CONSTRUCTORA DOMINICANA SA",
                    Tipo = TaxpayerType.PERSONA_JURIDICA,
                    Estatus = TaxpayerStatus.ACTIVO,
                    FiscalReceipts = new List<FiscalReceipt>
                    {
                        new FiscalReceipt { NCF = "E310000000004", Monto = 50000.00m, Itbis18 = 9000.00m },
                        new FiscalReceipt { NCF = "E310000000005", Monto = 15000.00m, Itbis18 = 2700.00m }
                    }
                },
                new Taxpayer
                {
                    RncCedula = "40212345678",
                    Nombre = "MARIA RODRIGUEZ",
                    Tipo = TaxpayerType.PERSONA_FISICA,
                    Estatus = TaxpayerStatus.ACTIVO,
                    FiscalReceipts = new List<FiscalReceipt>()
                },
                new Taxpayer
                {
                    RncCedula = "130998877",
                    Nombre = "SUPERMERCADO TROPICAL SRL",
                    Tipo = TaxpayerType.PERSONA_JURIDICA,
                    Estatus = TaxpayerStatus.ACTIVO,
                    FiscalReceipts = new List<FiscalReceipt>
                    {
                        new FiscalReceipt { NCF = "E310000000006", Monto = 7500.00m, Itbis18 = 1350.00m }
                    }
                }
            };

            await context.Taxpayers.AddRangeAsync(taxpayers);
            await context.SaveChangesAsync();
            logger.LogInformation("Database successfully seeded with {Count} taxpayers.", taxpayers.Count);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while seeding the database.");
            throw;
        }
    }
}
