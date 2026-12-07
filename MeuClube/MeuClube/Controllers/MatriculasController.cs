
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
    public class MatriculasController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public MatriculasController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR MATRICULA
        [HttpPost]
        public async Task<IActionResult> Cadastrar(
            MatriculaCadastroDTO dados)
        {
            if (dados.DataFim <= dados.DataInicio)
                return BadRequest("A data final deve ser maior que a inicial.");

            string[] statusPermitidos =
            {
                "Ativa", "Pendente", "Encerrada", "Cancelada"
            };

            if (!statusPermitidos.Contains(dados.Status))
                return BadRequest("Status de matrícula inválido.");

            var aluno = await _context.Alunos
                .FirstOrDefaultAsync(a => a.Id == dados.AlunoId);

            if (aluno == null)
                return BadRequest("Aluno não encontrado.");

            var usuario = await _context.Usuarios
                .FindAsync(aluno.UsuarioId);

            if (usuario == null || !usuario.Ativo)
                return BadRequest("O aluno está inativo.");

            var turma = await _context.Turmas
                .FindAsync(dados.TurmaId);

            if (turma == null || !turma.Ativo)
                return BadRequest("Turma não encontrada ou inativa.");

            var plano = await _context.Planos
                .FindAsync(dados.PlanoId);

            if (plano == null || !plano.Ativo)
                return BadRequest("Plano não encontrado ou inativo.");

            bool matriculaExistente = await _context.Matriculas
                .AnyAsync(m =>
                    m.AlunoId == dados.AlunoId &&
                    m.TurmaId == dados.TurmaId &&
                    (m.Status == "Ativa" || m.Status == "Pendente"));

            if (matriculaExistente)
                return BadRequest("Este aluno já possui matrícula ativa ou pendente nesta turma.");

            if (dados.Status == "Ativa" || dados.Status == "Pendente")
            {
                int quantidade = await _context.Matriculas
                    .CountAsync(m =>
                        m.TurmaId == dados.TurmaId &&
                        (m.Status == "Ativa" || m.Status == "Pendente"));

                if (quantidade >= turma.CapacidadeMaxima)
                    return BadRequest("Esta turma não possui vagas disponíveis.");
            }

            var matricula = new Matricula
            {
                AlunoId = dados.AlunoId,
                TurmaId = dados.TurmaId,
                PlanoId = dados.PlanoId,
                DataMatricula = DateTime.Now,
                DataInicio = dados.DataInicio,
                DataFim = dados.DataFim,
                Status = dados.Status
            };

            _context.Matriculas.Add(matricula);

            await _context.SaveChangesAsync();

            return Ok(matricula);
        }

        // LISTAR MATRICULAS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var matriculas = await (
                from m in _context.Matriculas
                join a in _context.Alunos
                    on m.AlunoId equals a.Id
                join u in _context.Usuarios
                    on a.UsuarioId equals u.Id
                join t in _context.Turmas
                    on m.TurmaId equals t.Id
                join p in _context.Planos
                    on m.PlanoId equals p.Id
                select new
                {
                    m.Id,
                    Aluno = u.Nome,
                    Turma = t.Nome,
                    Plano = p.Nome,
                    m.DataMatricula,
                    m.DataInicio,
                    m.DataFim,
                    m.Status
                }
            ).ToListAsync();

            return Ok(matriculas);
        }

        // BUSCAR MATRICULA POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var matricula = await (
                from m in _context.Matriculas
                join a in _context.Alunos
                    on m.AlunoId equals a.Id
                join u in _context.Usuarios
                    on a.UsuarioId equals u.Id
                join t in _context.Turmas
                    on m.TurmaId equals t.Id
                join p in _context.Planos
                    on m.PlanoId equals p.Id
                where m.Id == id
                select new
                {
                    m.Id,
                    Aluno = u.Nome,
                    Turma = t.Nome,
                    Plano = p.Nome,
                    m.DataMatricula,
                    m.DataInicio,
                    m.DataFim,
                    m.Status
                }
            ).FirstOrDefaultAsync();

            if (matricula == null)
                return NotFound("Matrícula não encontrada.");

            return Ok(matricula);
        }

        // ATUALIZAR MATRICULA
        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(
            int id, MatriculaAtualizacaoDTO dados)
        {
            var matricula = await _context.Matriculas.FindAsync(id);

            if (matricula == null)
                return NotFound("Matrícula não encontrada.");

            if (dados.DataFim <= dados.DataInicio)
                return BadRequest("A data final deve ser maior que a inicial.");

            string[] statusPermitidos =
            {
                "Ativa", "Pendente", "Encerrada", "Cancelada"
            };

            if (!statusPermitidos.Contains(dados.Status))
                return BadRequest("Status de matrícula inválido.");

            var aluno = await _context.Alunos
                .FirstOrDefaultAsync(a => a.Id == dados.AlunoId);

            if (aluno == null)
                return BadRequest("Aluno não encontrado.");

            var usuario = await _context.Usuarios
                .FindAsync(aluno.UsuarioId);

            if (usuario == null || !usuario.Ativo)
                return BadRequest("O aluno está inativo.");

            var turma = await _context.Turmas
                .FindAsync(dados.TurmaId);

            if (turma == null || !turma.Ativo)
                return BadRequest("Turma não encontrada ou inativa.");

            var plano = await _context.Planos
                .FindAsync(dados.PlanoId);

            if (plano == null || !plano.Ativo)
                return BadRequest("Plano não encontrado ou inativo.");

            bool matriculaExistente = await _context.Matriculas
                .AnyAsync(m =>
                    m.Id != id &&
                    m.AlunoId == dados.AlunoId &&
                    m.TurmaId == dados.TurmaId &&
                    (m.Status == "Ativa" || m.Status == "Pendente"));

            if (matriculaExistente)
                return BadRequest("Este aluno já possui matrícula ativa ou pendente nesta turma.");

            if (dados.Status == "Ativa" || dados.Status == "Pendente")
            {
                int quantidade = await _context.Matriculas
                    .CountAsync(m =>
                        m.Id != id &&
                        m.TurmaId == dados.TurmaId &&
                        (m.Status == "Ativa" || m.Status == "Pendente"));

                if (quantidade >= turma.CapacidadeMaxima)
                    return BadRequest("Esta turma não possui vagas disponíveis.");
            }

            matricula.AlunoId = dados.AlunoId;
            matricula.TurmaId = dados.TurmaId;
            matricula.PlanoId = dados.PlanoId;
            matricula.DataInicio = dados.DataInicio;
            matricula.DataFim = dados.DataFim;
            matricula.Status = dados.Status;

            await _context.SaveChangesAsync();

            return Ok(matricula);
        }

        // CANCELAR MATRICULA
        [HttpDelete("{id}")]
        public async Task<IActionResult> Cancelar(int id)
        {
            var matricula = await _context.Matriculas.FindAsync(id);

            if (matricula == null)
                return NotFound("Matrícula não encontrada.");

            matricula.Status = "Cancelada";

            await _context.SaveChangesAsync();

            return Ok("Matrícula cancelada com sucesso.");
        }
    }
}
