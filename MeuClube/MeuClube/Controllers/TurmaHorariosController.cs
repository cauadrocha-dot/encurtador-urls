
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
    public class TurmaHorariosController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public TurmaHorariosController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR HORARIO
        [HttpPost]
        public async Task<IActionResult> Cadastrar(
            TurmaHorarioCadastroDTO dados)
        {
            if (string.IsNullOrWhiteSpace(dados.DiaSemana))
                return BadRequest("O dia da semana é obrigatório.");

            if (dados.HoraFim <= dados.HoraInicio)
                return BadRequest("O horário final deve ser maior que o inicial.");

            var turma = await _context.Turmas
                .FindAsync(dados.TurmaId);

            if (turma == null || !turma.Ativo)
                return BadRequest("Turma não encontrada ou inativa.");

            bool conflito = await _context.TurmaHorarios
                .AnyAsync(h =>
                    h.TurmaId == dados.TurmaId &&
                    h.DiaSemana == dados.DiaSemana &&
                    h.HoraInicio < dados.HoraFim &&
                    h.HoraFim > dados.HoraInicio);

            if (conflito)
                return BadRequest("Já existe um horário conflitante nessa turma.");

            var horario = new TurmaHorario
            {
                TurmaId = dados.TurmaId,
                DiaSemana = dados.DiaSemana,
                HoraInicio = dados.HoraInicio,
                HoraFim = dados.HoraFim
            };

            _context.TurmaHorarios.Add(horario);
            await _context.SaveChangesAsync();

            return Ok(horario);
        }

        // LISTAR HORARIOS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var horarios = await _context.TurmaHorarios
                .Include(h => h.Turma)
                .ToListAsync();

            return Ok(horarios);
        }

        // BUSCAR HORARIO POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var horario = await _context.TurmaHorarios
                .Include(h => h.Turma)
                .FirstOrDefaultAsync(h => h.Id == id);

            if (horario == null)
                return NotFound("Horário não encontrado.");

            return Ok(horario);
        }

        // ATUALIZAR HORARIO
        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(
            int id, TurmaHorarioAtualizacaoDTO dados)
        {
            var horario = await _context.TurmaHorarios.FindAsync(id);

            if (horario == null)
                return NotFound("Horário não encontrado.");

            if (string.IsNullOrWhiteSpace(dados.DiaSemana))
                return BadRequest("O dia da semana é obrigatório.");

            if (dados.HoraFim <= dados.HoraInicio)
                return BadRequest("O horário final deve ser maior que o inicial.");

            var turma = await _context.Turmas.FindAsync(dados.TurmaId);

            if (turma == null || !turma.Ativo)
                return BadRequest("Turma não encontrada ou inativa.");

            bool conflito = await _context.TurmaHorarios
                .AnyAsync(h =>
                    h.Id != id &&
                    h.TurmaId == dados.TurmaId &&
                    h.DiaSemana == dados.DiaSemana &&
                    h.HoraInicio < dados.HoraFim &&
                    h.HoraFim > dados.HoraInicio);

            if (conflito)
                return BadRequest("Já existe um horário conflitante nessa turma.");

            horario.TurmaId = dados.TurmaId;
            horario.DiaSemana = dados.DiaSemana;
            horario.HoraInicio = dados.HoraInicio;
            horario.HoraFim = dados.HoraFim;

            await _context.SaveChangesAsync();

            return Ok(horario);
        }

        // EXCLUIR HORARIO
        [HttpDelete("{id}")]
        public async Task<IActionResult> Excluir(int id)
        {
            var horario = await _context.TurmaHorarios.FindAsync(id);

            if (horario == null)
                return NotFound("Horário não encontrado.");

            _context.TurmaHorarios.Remove(horario);

            await _context.SaveChangesAsync();

            return Ok("Horário excluído com sucesso.");
        }
    }
}
