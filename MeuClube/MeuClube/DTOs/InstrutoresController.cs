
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
    public class InstrutoresController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public InstrutoresController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR INSTRUTOR
        [HttpPost]
        public async Task<IActionResult> Cadastrar(
            InstrutorCadastroDTO dados)
        {
            if (string.IsNullOrWhiteSpace(dados.Nome) ||
                string.IsNullOrWhiteSpace(dados.Email) ||
                string.IsNullOrWhiteSpace(dados.Senha) ||
                string.IsNullOrWhiteSpace(dados.CPF))
            {
                return BadRequest("Preencha os campos obrigatórios.");
            }

            bool emailExiste = await _context.Usuarios
                .AnyAsync(u => u.Email == dados.Email);

            if (emailExiste)
            {
                return BadRequest("Este e-mail já está cadastrado.");
            }

            bool cpfExiste = await _context.Instrutores
                .AnyAsync(i => i.CPF == dados.CPF);

            if (cpfExiste)
            {
                return BadRequest("Este CPF já está cadastrado.");
            }

            var usuario = new Usuario
            {
                Nome = dados.Nome,
                Email = dados.Email,
                SenhaHash = BCrypt.Net.BCrypt.HashPassword(dados.Senha),
                Perfil = "Instrutor",
                Ativo = true,
                CriadoEm = DateTime.Now
            };

            _context.Usuarios.Add(usuario);
            await _context.SaveChangesAsync();

            var instrutor = new Instrutor
            {
                UsuarioId = usuario.Id,
                CPF = dados.CPF,
                Telefone = dados.Telefone,
                Especialidade = dados.Especialidade
            };

            _context.Instrutores.Add(instrutor);
            await _context.SaveChangesAsync();

            return Ok("Instrutor cadastrado com sucesso!");
        }

        // LISTAR INSTRUTORES
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var instrutores = await _context.Instrutores
                .Join(
                    _context.Usuarios,
                    instrutor => instrutor.UsuarioId,
                    usuario => usuario.Id,
                    (instrutor, usuario) => new
                    {
                        instrutor.Id,
                        usuario.Nome,
                        usuario.Email,
                        instrutor.CPF,
                        instrutor.Telefone,
                        instrutor.Especialidade,
                        usuario.Ativo
                    })
                .ToListAsync();

            return Ok(instrutores);
        }

        // BUSCAR INSTRUTOR POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var instrutor = await _context.Instrutores
                .Join(
                    _context.Usuarios,
                    i => i.UsuarioId,
                    u => u.Id,
                    (i, u) => new
                    {
                        i.Id,
                        UsuarioId = u.Id,
                        u.Nome,
                        u.Email,
                        i.CPF,
                        i.Telefone,
                        i.Especialidade,
                        u.Ativo
                    })
                .FirstOrDefaultAsync(i => i.Id == id);

            if (instrutor == null)
            {
                return NotFound("Instrutor não encontrado.");
            }

            return Ok(instrutor);
        }

        // ATUALIZAR INSTRUTOR
        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(
            int id,
            InstrutorAtualizacaoDTO dados)
        {
            var instrutor = await _context.Instrutores.FindAsync(id);

            if (instrutor == null)
            {
                return NotFound("Instrutor não encontrado.");
            }

            var usuario = await _context.Usuarios
                .FindAsync(instrutor.UsuarioId);

            if (usuario == null)
            {
                return NotFound("Usuário vinculado não encontrado.");
            }

            bool emailExiste = await _context.Usuarios
                .AnyAsync(u => u.Email == dados.Email &&
                               u.Id != usuario.Id);

            if (emailExiste)
            {
                return BadRequest("Este e-mail já está cadastrado.");
            }

            bool cpfExiste = await _context.Instrutores
                .AnyAsync(i => i.CPF == dados.CPF &&
                               i.Id != id);

            if (cpfExiste)
            {
                return BadRequest("Este CPF já está cadastrado.");
            }

            usuario.Nome = dados.Nome;
            usuario.Email = dados.Email;

            instrutor.CPF = dados.CPF;
            instrutor.Telefone = dados.Telefone;
            instrutor.Especialidade = dados.Especialidade;

            await _context.SaveChangesAsync();

            return Ok("Instrutor atualizado com sucesso!");
        }

        // DESATIVAR INSTRUTOR
        [HttpDelete("{id}")]
        public async Task<IActionResult> Desativar(int id)
        {
            var instrutor = await _context.Instrutores.FindAsync(id);

            if (instrutor == null)
            {
                return NotFound("Instrutor não encontrado.");
            }

            var usuario = await _context.Usuarios
                .FindAsync(instrutor.UsuarioId);

            if (usuario == null)
            {
                return NotFound("Usuário vinculado não encontrado.");
            }

            usuario.Ativo = false;

            await _context.SaveChangesAsync();

            return Ok("Instrutor desativado com sucesso!");
        }
    }
}
