using DGII.Application.Dtos;
using DGII.Application.Interfaces;
using DGII.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace DGII.Infrastructure.Services;

public class FiscalReceiptService : IFiscalReceiptService
{
    private readonly ApplicationDbContext _context;

    public FiscalReceiptService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<FiscalReceiptDto>> GetFiscalReceiptsAsync(CancellationToken cancellationToken = default)
    {
        return await _context.FiscalReceipts
            .AsNoTracking()
            .Select(fr => new FiscalReceiptDto
            {
                RncCedula = fr.Taxpayer.RncCedula,
                Ncf = fr.NCF,
                Monto = fr.Monto,
                Itbis18 = fr.Itbis18
            })
            .ToListAsync(cancellationToken);
    }
}
