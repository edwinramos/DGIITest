using DGII.Application.Dtos;
using DGII.Application.Interfaces;
using DGII.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace DGII.Infrastructure.Services;

public class TaxpayerService : ITaxpayerService
{
    private readonly ApplicationDbContext _context;

    public TaxpayerService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<TaxpayerDto>> GetTaxpayersAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Taxpayers
            .AsNoTracking()
            .Select(t => new TaxpayerDto
            {
                RncCedula = t.RncCedula,
                Nombre = t.Nombre,
                Tipo = t.Tipo.ToString(),
                Estatus = t.Estatus.ToString()
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<IEnumerable<TaxpayerItbisSummaryDto>> GetTaxpayerItbisSummaryAsync(CancellationToken cancellationToken = default)
    {
        return await _context.Taxpayers
            .AsNoTracking()
            .Select(t => new TaxpayerItbisSummaryDto
            {
                RncCedula = t.RncCedula,
                Nombre = t.Nombre,
                Tipo = t.Tipo.ToString(),
                Estatus = t.Estatus.ToString(),
                TotalItbis = t.FiscalReceipts.Sum(fr => (decimal?)fr.Itbis18) ?? 0m
            })
            .ToListAsync(cancellationToken);
    }
}
