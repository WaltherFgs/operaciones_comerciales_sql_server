# Stage 1: Build - Compila la aplicación
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copia los archivos .csproj y .sln para restaurar las dependencias de forma eficiente
COPY ["ComercioExterior.sln", "."]
COPY ["src/ComercioExterior.API/ComercioExterior.API.csproj", "src/ComercioExterior.API/"]
COPY ["src/ComercioExterior.Business/ComercioExterior.Business.csproj", "src/ComercioExterior.Business/"]
COPY ["src/ComercioExterior.Data/ComercioExterior.Data.csproj", "src/ComercioExterior.Data/"]
COPY ["src/ComercioExterior.Models/ComercioExterior.Models.csproj", "src/ComercioExterior.Models/"]

# Restaura las dependencias
RUN dotnet restore "ComercioExterior.sln"

# Copia el resto del código fuente de la aplicación
COPY . .

# Navega a la carpeta del proyecto API y compila
WORKDIR "/src/src/ComercioExterior.API"
RUN dotnet build "ComercioExterior.API.csproj" -c Release -o /app/build

# Stage 2: Publish - Publica la aplicación
FROM build AS publish
RUN dotnet publish "ComercioExterior.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Stage 3: Final - Crea la imagen final de ejecución
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=publish /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "ComercioExterior.API.dll"]
