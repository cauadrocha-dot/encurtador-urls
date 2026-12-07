
using MeuClube.Data;
using MeuClube.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;

namespace MeuClube.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly MeuClubeContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(
            MeuClubeContext context,
            IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDTO dados)
        {
            var usuario = await _context.Usuarios
                .FirstOrDefaultAsync(u => u.Email == dados.Email);

            if (usuario == null)
            {
                return Unauthorized("E-mail ou senha incorretos.");
            }

            bool senhaCorreta = BCrypt.Net.BCrypt.Verify(
                dados.Senha,
                usuario.SenhaHash
            );

            if (!senhaCorreta)
            {
                return Unauthorized("E-mail ou senha incorretos.");
            }

            if (!usuario.Ativo)
            {
                return Unauthorized("Usuário inativo.");
            }

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
                new Claim(ClaimTypes.Name, usuario.Nome),
                new Claim(ClaimTypes.Email, usuario.Email),
                new Claim(ClaimTypes.Role, usuario.Perfil)
            };

            var chave = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(
                    _configuration["Jwt:Chave"]!
                )
            );

            var credenciais = new SigningCredentials(
                chave,
                SecurityAlgorithms.HmacSha256
            );

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Emissor"],
                audience: _configuration["Jwt:Audiencia"],
                claims: claims,
                expires: DateTime.Now.AddHours(2),
                signingCredentials: credenciais
            );

            return Ok(new LoginRespostaDTO
            {
                Id = usuario.Id,
                Nome = usuario.Nome,
                Email = usuario.Email,
                Perfil = usuario.Perfil,
                Token = new JwtSecurityTokenHandler().WriteToken(token)
            });
        }
    }
}
