
using MeuClube.Data;
using MeuClube.DTOs;
using MeuClube.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace MeuClube.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class UsuariosController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public UsuariosController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR USUARIO
        [HttpPost]
        public async Task<IActionResult> Cadastrar(UsuarioCadastroDTO dados)
        {
            bool emailExiste = await _context.Usuarios
                .AnyAsync(u => u.Email == dados.Email);

            if (emailExiste)
            {
                return BadRequest("Este e-mail já está cadastrado.");
            }

            if (string.IsNullOrWhiteSpace(dados.Nome) ||
                string.IsNullOrWhiteSpace(dados.Email) ||
                string.IsNullOrWhiteSpace(dados.Senha))
            {
                return BadRequest("Preencha todos os campos obrigatórios.");
            }

            if (dados.Perfil != "Admin" &&
                dados.Perfil != "Instrutor" &&
                dados.Perfil != "Aluno")
            {
                return BadRequest("Perfil inválido.");
            }

            var usuario = new Usuario
            {
                Nome = dados.Nome,
                Email = dados.Email,
                SenhaHash = BCrypt.Net.BCrypt.HashPassword(dados.Senha),
                Perfil = dados.Perfil,
                Ativo = true,
                CriadoEm = DateTime.Now
            };

            _context.Usuarios.Add(usuario);
            await _context.SaveChangesAsync();

            return Ok("Usuário cadastrado com sucesso!");
        }

        // LISTAR USUARIOS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var usuarios = await _context.Usuarios
                .Select(u => new
                {
                    u.Id,
                    u.Nome,
                    u.Email,
                    u.Perfil,
                    u.Ativo,
                    u.CriadoEm
                })
                .ToListAsync();

            return Ok(usuarios);
        }

        // BUSCAR USUARIO POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var usuario = await _context.Usuarios
                .Where(u => u.Id == id)
                .Select(u => new
                {
                    u.Id,
                    u.Nome,
                    u.Email,
                    u.Perfil,
                    u.Ativo,
                    u.CriadoEm
                })
                .FirstOrDefaultAsync();

            if (usuario == null)
            {
                return NotFound("Usuário não encontrado.");
            }

            return Ok(usuario);
        }

        // ATUALIZAR USUARIO
        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(
            int id,
            UsuarioAtualizacaoDTO dados)
        {
            var usuario = await _context.Usuarios.FindAsync(id);

            if (usuario == null)
            {
                return NotFound("Usuário não encontrado.");
            }

            bool emailExiste = await _context.Usuarios
                .AnyAsync(u => u.Email == dados.Email && u.Id != id);

            if (emailExiste)
            {
                return BadRequest("Este e-mail já pertence a outro usuário.");
            }

            if (dados.Perfil != "Admin" &&
                dados.Perfil != "Instrutor" &&
                dados.Perfil != "Aluno")
            {
                return BadRequest("Perfil inválido.");
            }

            usuario.Nome = dados.Nome;
            usuario.Email = dados.Email;
            usuario.Perfil = dados.Perfil;
            usuario.Ativo = dados.Ativo;

            await _context.SaveChangesAsync();

            return Ok("Usuário atualizado com sucesso!");
        }

        // DESATIVAR USUARIO
        [HttpDelete("{id}")]
        public async Task<IActionResult> Desativar(int id)
        {
            var usuario = await _context.Usuarios.FindAsync(id);

            if (usuario == null)
            {
                return NotFound("Usuário não encontrado.");
            }

            usuario.Ativo = false;

            await _context.SaveChangesAsync();

            return Ok("Usuário desativado com sucesso!");
        }
    }
}
