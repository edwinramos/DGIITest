using System.Text.Json.Serialization;
using DGII.Api.Endpoints;
using DGII.Api.Middleware;
using DGII.Application.Interfaces;
using DGII.Infrastructure.Persistence;
using DGII.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
});

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(connectionString, b => b.MigrationsAssembly("DGII.Infrastructure")));

builder.Services.AddScoped<ITaxpayerService, TaxpayerService>();
builder.Services.AddScoped<IFiscalReceiptService, FiscalReceiptService>();

builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(DGII.Application.Dtos.TaxpayerDto).Assembly));

builder.Services.AddAuthorization();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngularApp", policy =>
    {
        policy.WithOrigins("http://localhost:4200", "http://localhost:80", "http://localhost")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "DGII Fiscal Receipts & Taxpayers API",
        Version = "v1",
        Description = "Minimal REST API for Dirección General de Impuestos Internos (DGII) - Taxpayer & ITBIS Summary Management System"
    });
});

var app = builder.Build();

app.UseMiddleware<GlobalExceptionHandlerMiddleware>();

if (app.Environment.IsDevelopment() || app.Environment.IsProduction())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "DGII API v1");
        c.RoutePrefix = "swagger";
    });
}

app.UseCors("AllowAngularApp");

app.UseAuthorization();

app.MapContribuyentesEndpoints();
app.MapComprobantesEndpoints();

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    try
    {
        var context = services.GetRequiredService<ApplicationDbContext>();
        await DbInitializer.SeedAsync(context, logger);
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "An error occurred while initializing the database.");
    }
}

app.Run();
