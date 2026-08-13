using DGII.Domain.Entities;
using DGII.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DGII.Infrastructure.Persistence.Configurations;

public class TaxpayerConfiguration : IEntityTypeConfiguration<Taxpayer>
{
    public void Configure(EntityTypeBuilder<Taxpayer> builder)
    {
        builder.ToTable("Taxpayers");

        builder.HasKey(t => t.Id);

        builder.Property(t => t.RncCedula)
            .IsRequired()
            .HasMaxLength(20);

        builder.HasIndex(t => t.RncCedula)
            .IsUnique();

        builder.Property(t => t.Nombre)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(t => t.Tipo)
            .HasConversion<string>()
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(t => t.Estatus)
            .HasConversion<string>()
            .HasMaxLength(50)
            .IsRequired();

        builder.HasMany(t => t.FiscalReceipts)
            .WithOne(fr => fr.Taxpayer)
            .HasForeignKey(fr => fr.TaxpayerId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
