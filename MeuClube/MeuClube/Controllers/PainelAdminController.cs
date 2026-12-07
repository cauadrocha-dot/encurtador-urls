
using MeuClube.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace MeuClube.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class PainelAdminController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public PainelAdminController(MeuClubeContext context)
        {
            _context = context;
        }

        // CONSULTAR RESUMO DO CLUBE
        [HttpGet("resumo")]
        public IActionResult Resumo()
        {
            var resumo = new
            {
                TotalAlunos = _context.Usuarios
                    .Count(u => u.Perfil == "Aluno" && u.Ativo),

                TotalInstrutores = _context.Usuarios
                    .Count(u => u.Perfil == "Instrutor" && u.Ativo),

                TotalTurmas = _context.Turmas
                    .Count(t => t.Ativo),

                TotalMatriculas = _context.Matriculas
                    .Count(m => m.Status == "Ativa"),

                PagamentosPendentes = _context.Pagamentos
                    .Count(p => p.Status == "Pendente"),

                PedidosPendentes = _context.Pedidos
                    .Count(p => p.Status == "Pendente")
            };

            return Ok(resumo);
        }
    }
}
