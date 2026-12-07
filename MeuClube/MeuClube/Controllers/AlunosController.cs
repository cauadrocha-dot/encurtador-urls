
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
    public class AlunosController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public AlunosController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR ALUNO
        [HttpPost]
        public async Task<IActionResult> Cadastrar(AlunoCadastroDTO dados)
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

            bool cpfExiste = await _context.Alunos
                .AnyAsync(a => a.CPF == dados.CPF);

            if (cpfExiste)
            {
                return BadRequest("Este CPF já está cadastrado.");
            }

            var usuario = new Usuario
            {
                Nome = dados.Nome,
                Email = dados.Email,
                SenhaHash = BCrypt.Net.BCrypt.HashPassword(dados.Senha),
                Perfil = "Aluno",
                Ativo = true,
                CriadoEm = DateTime.Now
            };

            _context.Usuarios.Add(usuario);

            await _context.SaveChangesAsync();

            var aluno = new Aluno
            {
                UsuarioId = usuario.Id,
                CPF = dados.CPF,
                Telefone = dados.Telefone,
                DataNascimento = dados.DataNascimento,
                Endereco = dados.Endereco
            };

            _context.Alunos.Add(aluno);

            await _context.SaveChangesAsync();

            return Ok("Aluno cadastrado com sucesso!");
        }

        // LISTAR ALUNOS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var alunos = await _context.Alunos
                .Join(
                    _context.Usuarios,
                    aluno => aluno.UsuarioId,
                    usuario => usuario.Id,
                    (aluno, usuario) => new
                    {
                        aluno.Id,
                        usuario.Nome,
                        usuario.Email,
                        aluno.CPF,
                        aluno.Telefone,
                        aluno.DataNascimento,
                        aluno.Endereco,
                        usuario.Ativo
                    })
                .ToListAsync();

            return Ok(alunos);
        }

        // BUSCAR ALUNO POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var aluno = await _context.Alunos
                .Join(
                    _context.Usuarios,
                    a => a.UsuarioId,
                    u => u.Id,
                    (a, u) => new
                    {
                        a.Id,
                        UsuarioId = u.Id,
                        u.Nome,
                        u.Email,
                        a.CPF,
                        a.Telefone,
                        a.DataNascimento,
                        a.Endereco,
                        u.Ativo
                    })
                .FirstOrDefaultAsync(a => a.Id == id);

            if (aluno == null)
            {
                return NotFound("Aluno não encontrado.");
            }

            return Ok(aluno);
        }

        // ATUALIZAR ALUNO
        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(
            int id,
            AlunoAtualizacaoDTO dados)
        {
            var aluno = await _context.Alunos.FindAsync(id);

            if (aluno == null)
            {
                return NotFound("Aluno não encontrado.");
            }

            var usuario = await _context.Usuarios
                .FindAsync(aluno.UsuarioId);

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

            bool cpfExiste = await _context.Alunos
                .AnyAsync(a => a.CPF == dados.CPF &&
                               a.Id != id);

            if (cpfExiste)
            {
                return BadRequest("Este CPF já está cadastrado.");
            }

            usuario.Nome = dados.Nome;
            usuario.Email = dados.Email;

            aluno.CPF = dados.CPF;
            aluno.Telefone = dados.Telefone;
            aluno.DataNascimento = dados.DataNascimento;
            aluno.Endereco = dados.Endereco;

            await _context.SaveChangesAsync();

            return Ok("Aluno atualizado com sucesso!");
        }

        // DESATIVAR ALUNO
        [HttpDelete("{id}")]
        public async Task<IActionResult> Desativar(int id)
        {
            var aluno = await _context.Alunos.FindAsync(id);

            if (aluno == null)
            {
                return NotFound("Aluno não encontrado.");
            }

            var usuario = await _context.Usuarios
                .FindAsync(aluno.UsuarioId);

            if (usuario == null)
            {
                return NotFound("Usuário vinculado não encontrado.");
            }

            usuario.Ativo = false;

            await _context.SaveChangesAsync();

            return Ok("Aluno desativado com sucesso!");
        }
    }
}
