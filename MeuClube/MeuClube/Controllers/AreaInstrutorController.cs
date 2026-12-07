
using MeuClube.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace MeuClube.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Instrutor")]
    public class AreaInstrutorController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public AreaInstrutorController(MeuClubeContext context)
        {
            _context = context;
        }

        // CONSULTAR MEUS DADOS
        [HttpGet("meus-dados")]
        public async Task<IActionResult> MeusDados()
        {
            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var instrutor = await (
                from i in _context.Instrutores
                join u in _context.Usuarios
                    on i.UsuarioId equals u.Id
                where i.UsuarioId == usuarioId && u.Ativo
                select new
                {
                    i.Id,
                    u.Nome,
                    u.Email,
                    i.CPF,
                    i.Telefone,
                    i.Especialidade
                }
            ).FirstOrDefaultAsync();

            if (instrutor == null)
                return NotFound("Dados do instrutor não encontrados.");

            return Ok(instrutor);
        }

        // CONSULTAR MINHAS TURMAS
        [HttpGet("minhas-turmas")]
        public async Task<IActionResult> MinhasTurmas()
        {
            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var turmas = await (
                from t in _context.Turmas
                join i in _context.Instrutores
                    on t.InstrutorId equals i.Id
                join e in _context.Esportes
                    on t.EsporteId equals e.Id
                where i.UsuarioId == usuarioId
                select new
                {
                    t.Id,
                    Turma = t.Nome,
                    Esporte = e.Nome,
                    t.Nivel,
                    t.CapacidadeMaxima,
                    t.Ativo
                }
            ).ToListAsync();

            return Ok(turmas);
        }

        // CONSULTAR MEUS HORÁRIOS
        [HttpGet("meus-horarios")]
        public async Task<IActionResult> MeusHorarios()
        {
            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var horarios = await (
                from h in _context.TurmaHorarios
                join t in _context.Turmas
                    on h.TurmaId equals t.Id
                join i in _context.Instrutores
                    on t.InstrutorId equals i.Id
                join e in _context.Esportes
                    on t.EsporteId equals e.Id
                where i.UsuarioId == usuarioId
                select new
                {
                    h.Id,
                    Turma = t.Nome,
                    Esporte = e.Nome,
                    h.DiaSemana,
                    h.HoraInicio,
                    h.HoraFim
                }
            ).ToListAsync();

            return Ok(horarios);
        }

        // CONSULTAR MEUS PEDIDOS
        [HttpGet("meus-pedidos")]
        public async Task<IActionResult> MeusPedidos()
        {
            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var instrutor = await _context.Instrutores
                .FirstOrDefaultAsync(i => i.UsuarioId == usuarioId);

            if (instrutor == null)
                return NotFound("Instrutor não encontrado.");

            var pedidos = await _context.Pedidos
                .Where(p => p.InstrutorId == instrutor.Id)
                .Select(p => new
                {
                    p.Id,
                    p.DataSolicitacao,
                    p.Observacoes,
                    p.Status,
                    p.DataAtualizacao,

                    Itens = _context.PedidoItens
                        .Where(i => i.PedidoId == p.Id)
                        .Select(i => new
                        {
                            i.Id,
                            i.DescricaoItem,
                            i.Quantidade,
                            i.Observacoes
                        }).ToList()
                })
                .ToListAsync();

            return Ok(pedidos);
        }
    }
}
