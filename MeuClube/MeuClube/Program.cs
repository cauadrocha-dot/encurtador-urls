using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using MeuClube.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

// Adiciona os Controllers
builder.Services.AddControllers();


var chaveJwt = builder.Configuration["Jwt:Chave"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme =
        JwtBearerDefaults.AuthenticationScheme;

    options.DefaultChallengeScheme =
        JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,

        ValidIssuer = builder.Configuration["Jwt:Emissor"],
        ValidAudience = builder.Configuration["Jwt:Audiencia"],

        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(chaveJwt!))
    };
});


// Configura o banco MySQL
var conexao = builder.Configuration.GetConnectionString("ConexaoMySQL");

builder.Services.AddDbContext<MeuClubeContext>(options =>
    options.UseMySQL(conexao!));

// Configura o Swagger
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Digite Bearer seguido do seu token JWT."
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            new string[] { }
        }
    });
});


// Configura a autorizacao
builder.Services.AddAuthorization();

string senha = "Admin@123456";
string hash = BCrypt.Net.BCrypt.HashPassword(senha);

Console.WriteLine("HASH: " + hash);

var app = builder.Build();

// Configuracao do ambiente
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Teste de conexao com MySQL
app.MapGet("/teste-conexao", async (MeuClubeContext db) =>
{
    bool conectado = await db.Database.CanConnectAsync();

    if (conectado)
    {
        return Results.Ok("Conexao com o MySQL realizada com sucesso!");
    }

    return Results.Problem("Nao foi possivel conectar ao MySQL.");
});

app.Run();

