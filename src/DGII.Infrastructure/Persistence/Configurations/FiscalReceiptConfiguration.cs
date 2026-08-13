using DGII.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DGII.Infrastructure.Persistence.Configurations;

public class FiscalReceiptConfiguration : IEntityTypeConfiguration<FiscalReceipt>
{
    public void Configure(EntityTypeBuilder<FiscalReceipt> builder)
    {
        builder.ToTable("FiscalReceipts");

        builder.HasKey(fr => fr.Id);

        builder.Property(fr => fr.NCF)
            .IsRequired()
            .HasMaxLength(20);

        builder.HasIndex(fr => fr.NCF)
            .IsUnique();

        builder.Property(fr => fr.Monto)
            .HasColumnType("decimal(18,2)")
            .IsRequired();

        builder.Property(fr => fr.Itbis18)
            .HasColumnType("decimal(18,2)")
            .IsRequired();
    }
}
