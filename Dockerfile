FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /app

COPY src/DGII.Domain/DGII.Domain.csproj src/DGII.Domain/
COPY src/DGII.Application/DGII.Application.csproj src/DGII.Application/
COPY src/DGII.Infrastructure/DGII.Infrastructure.csproj src/DGII.Infrastructure/
COPY src/DGII.Api/DGII.Api.csproj src/DGII.Api/

RUN dotnet restore src/DGII.Api/DGII.Api.csproj

COPY src/ src/
RUN dotnet publish src/DGII.Api/DGII.Api.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "DGII.Api.dll"]
