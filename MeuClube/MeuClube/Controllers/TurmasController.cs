
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MeuClube.Data;
using MeuClube.DTOs;
using MeuClube.Models;

namespace MeuClube.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class TurmasController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public TurmasController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR TURMA
        [HttpPost]
        public async Task<IActionResult> Cadastrar(TurmaCadastroDTO dados)
        {
            if (string.IsNullOrWhiteSpace(dados.Nome))
                return BadRequest("O nome da turma é obrigatório.");

            if (dados.CapacidadeMaxima <= 0)
                return BadRequest("A capacidade deve ser maior que zero.");

            var esporte = await _context.Esportes.FindAsync(dados.EsporteId);

            if (esporte == null || !esporte.Ativo)
                return BadRequest("Esporte não encontrado ou inativo.");

            var instrutor = await _context.Instrutores
                .FindAsync(dados.InstrutorId);

            if (instrutor == null)
                return BadRequest("Instrutor não encontrado.");

            var usuarioInstrutor = await _context.Usuarios
                .FindAsync(instrutor.UsuarioId);

            if (usuarioInstrutor == null || !usuarioInstrutor.Ativo)
                return BadRequest("O instrutor está inativo.");

            var turma = new Turma
            {
                EsporteId = dados.EsporteId,
                InstrutorId = dados.InstrutorId,
                Nome = dados.Nome,
                Nivel = dados.Nivel,
                CapacidadeMaxima = dados.CapacidadeMaxima,
                Ativo = true
            };

            _context.Turmas.Add(turma);
            await _context.SaveChangesAsync();

            return Ok(turma);
        }

        // LISTAR TURMAS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var turmas = await _context.Turmas
                .Include(t => t.Esporte)
                .Include(t => t.Instrutor)
                .ToListAsync();

            return Ok(turmas);
        }

        // BUSCAR TURMA POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var turma = await _context.Turmas
                .Include(t => t.Esporte)
                .Include(t => t.Instrutor)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (turma == null)
                return NotFound("Turma não encontrada.");

            return Ok(turma);
        }

        // ATUALIZAR TURMA
        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(
            int id, TurmaAtualizacaoDTO dados)
        {
            var turma = await _context.Turmas.FindAsync(id);

            if (turma == null)
                return NotFound("Turma não encontrada.");

            if (string.IsNullOrWhiteSpace(dados.Nome))
                return BadRequest("O nome da turma é obrigatório.");

            if (dados.CapacidadeMaxima <= 0)
                return BadRequest("A capacidade deve ser maior que zero.");

            var esporte = await _context.Esportes.FindAsync(dados.EsporteId);

            if (esporte == null || !esporte.Ativo)
                return BadRequest("Esporte não encontrado ou inativo.");

            var instrutor = await _context.Instrutores
                .FindAsync(dados.InstrutorId);

            if (instrutor == null)
                return BadRequest("Instrutor não encontrado.");

            var usuarioInstrutor = await _context.Usuarios
                .FindAsync(instrutor.UsuarioId);

            if (usuarioInstrutor == null || !usuarioInstrutor.Ativo)
                return BadRequest("O instrutor está inativo.");

            turma.EsporteId = dados.EsporteId;
            turma.InstrutorId = dados.InstrutorId;
            turma.Nome = dados.Nome;
            turma.Nivel = dados.Nivel;
            turma.CapacidadeMaxima = dados.CapacidadeMaxima;
            turma.Ativo = dados.Ativo;

            await _context.SaveChangesAsync();

            return Ok(turma);
        }

        // DESATIVAR TURMA
        [HttpDelete("{id}")]
        public async Task<IActionResult> Desativar(int id)
        {
            var turma = await _context.Turmas.FindAsync(id);

            if (turma == null)
                return NotFound("Turma não encontrada.");

            turma.Ativo = false;

            await _context.SaveChangesAsync();

            return Ok("Turma desativada com sucesso.");
        }
    }
}
