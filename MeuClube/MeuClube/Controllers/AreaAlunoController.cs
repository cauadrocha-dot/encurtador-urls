
using MeuClube.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace MeuClube.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Aluno")]
    public class AreaAlunoController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public AreaAlunoController(MeuClubeContext context)
        {
            _context = context;
        }

        // CONSULTAR MEUS DADOS
        [HttpGet("meus-dados")]
        public async Task<IActionResult> MeusDados()
        {
            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var aluno = await (
                from a in _context.Alunos
                join u in _context.Usuarios
                    on a.UsuarioId equals u.Id
                where a.UsuarioId == usuarioId && u.Ativo
                select new
                {
                    a.Id,
                    u.Nome,
                    u.Email,
                    a.CPF,
                    a.Telefone,
                    a.DataNascimento,
                    a.Endereco
                }
            ).FirstOrDefaultAsync();

            if (aluno == null)
                return NotFound("Dados do aluno não encontrados.");

            return Ok(aluno);
        }

        // CONSULTAR MINHAS MATRÍCULAS
        [HttpGet("minhas-matriculas")]
        public async Task<IActionResult> MinhasMatriculas()
        {
            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var matriculas = await (
                from m in _context.Matriculas
                join a in _context.Alunos
                    on m.AlunoId equals a.Id
                join t in _context.Turmas
                    on m.TurmaId equals t.Id
                join p in _context.Planos
                    on m.PlanoId equals p.Id
                join e in _context.Esportes
                    on t.EsporteId equals e.Id
                where a.UsuarioId == usuarioId
                select new
                {
                    m.Id,
                    Esporte = e.Nome,
                    Turma = t.Nome,
                    Plano = p.Nome,
                    p.Preco,
                    m.DataMatricula,
                    m.DataInicio,
                    m.DataFim,
                    m.Status
                }
            ).ToListAsync();

            return Ok(matriculas);
        }

        // CONSULTAR MEUS PAGAMENTOS
        [HttpGet("meus-pagamentos")]
        public async Task<IActionResult> MeusPagamentos()
        {
            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var pagamentos = await (
                from pg in _context.Pagamentos
                join m in _context.Matriculas
                    on pg.MatriculaId equals m.Id
                join a in _context.Alunos
                    on m.AlunoId equals a.Id
                where a.UsuarioId == usuarioId
                select new
                {
                    pg.Id,
                    pg.MatriculaId,
                    pg.Valor,
                    pg.DataVencimento,
                    pg.DataPagamento,
                    pg.Status,
                    pg.FormaPagamento,
                    pg.Observacoes
                }
            ).ToListAsync();

            return Ok(pagamentos);
        }


        // CONSULTAR OS HORÁRIOS DAS PRÓPRIAS TURMAS
        [HttpGet("meus-horarios")]
        public IActionResult MeusHorarios()
        {
            var usuarioId = User.FindFirst(
                System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

            if (usuarioId == null)
                return Unauthorized();

            int idUsuario = int.Parse(usuarioId);

            var aluno = _context.Alunos
                .FirstOrDefault(a => a.UsuarioId == idUsuario);

            if (aluno == null)
                return NotFound("Aluno não encontrado.");


            var horarios = _context.TurmaHorarios
                .Where(h => _context.Matriculas.Any(m =>
                    m.TurmaId == h.TurmaId &&
                    m.AlunoId == aluno.Id &&
                    m.Status == "Ativa"))
                .Select(h => new
                {
                    Turma = h.Turma!.Nome,
                    Esporte = h.Turma.Esporte!.Nome,
                    h.DiaSemana,
                    h.HoraInicio,
                    h.HoraFim
                })
                .ToList();

            return Ok(horarios);

        }

    }
}
