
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
    public class PagamentosController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public PagamentosController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR PAGAMENTO
        [HttpPost]
        public async Task<IActionResult> Cadastrar(
            PagamentoCadastroDTO dados)
        {
            if (dados.Valor <= 0)
                return BadRequest("O valor deve ser maior que zero.");

            string[] statusPermitidos =
            {
                "Pendente", "Pago", "Atrasado", "Cancelado"
            };

            string[] formasPermitidas =
            {
                "Dinheiro", "Pix", "Cartao", "Transferencia", "Outro"
            };

            if (!statusPermitidos.Contains(dados.Status))
                return BadRequest("Status de pagamento inválido.");

            if (!formasPermitidas.Contains(dados.FormaPagamento))
                return BadRequest("Forma de pagamento inválida.");

            if (dados.Status == "Pago" && dados.DataPagamento == null)
                return BadRequest("Informe a data do pagamento.");

            var matricula = await _context.Matriculas
                .FindAsync(dados.MatriculaId);

            if (matricula == null)
                return BadRequest("Matrícula não encontrada.");

            var pagamento = new Pagamento
            {
                MatriculaId = dados.MatriculaId,
                Valor = dados.Valor,
                DataVencimento = dados.DataVencimento,
                DataPagamento = dados.DataPagamento,
                Status = dados.Status,
                FormaPagamento = dados.FormaPagamento,
                Observacoes = dados.Observacoes
            };

            _context.Pagamentos.Add(pagamento);

            await _context.SaveChangesAsync();

            return Ok(pagamento);
        }

        // LISTAR PAGAMENTOS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var pagamentos = await (
                from p in _context.Pagamentos
                join m in _context.Matriculas
                    on p.MatriculaId equals m.Id
                join a in _context.Alunos
                    on m.AlunoId equals a.Id
                join u in _context.Usuarios
                    on a.UsuarioId equals u.Id
                select new
                {
                    p.Id,
                    Aluno = u.Nome,
                    p.MatriculaId,
                    p.Valor,
                    p.DataVencimento,
                    p.DataPagamento,
                    p.Status,
                    p.FormaPagamento,
                    p.Observacoes
                }
            ).ToListAsync();

            return Ok(pagamentos);
        }

        // BUSCAR PAGAMENTO POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var pagamento = await (
                from p in _context.Pagamentos
                join m in _context.Matriculas
                    on p.MatriculaId equals m.Id
                join a in _context.Alunos
                    on m.AlunoId equals a.Id
                join u in _context.Usuarios
                    on a.UsuarioId equals u.Id
                where p.Id == id
                select new
                {
                    p.Id,
                    Aluno = u.Nome,
                    p.MatriculaId,
                    p.Valor,
                    p.DataVencimento,
                    p.DataPagamento,
                    p.Status,
                    p.FormaPagamento,
                    p.Observacoes
                }
            ).FirstOrDefaultAsync();

            if (pagamento == null)
                return NotFound("Pagamento não encontrado.");

            return Ok(pagamento);
        }

        // ATUALIZAR PAGAMENTO
        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(
            int id, PagamentoAtualizacaoDTO dados)
        {
            var pagamento = await _context.Pagamentos.FindAsync(id);

            if (pagamento == null)
                return NotFound("Pagamento não encontrado.");

            if (dados.Valor <= 0)
                return BadRequest("O valor deve ser maior que zero.");

            string[] statusPermitidos =
            {
                "Pendente", "Pago", "Atrasado", "Cancelado"
            };

            string[] formasPermitidas =
            {
                "Dinheiro", "Pix", "Cartao", "Transferencia", "Outro"
            };

            if (!statusPermitidos.Contains(dados.Status))
                return BadRequest("Status de pagamento inválido.");

            if (!formasPermitidas.Contains(dados.FormaPagamento))
                return BadRequest("Forma de pagamento inválida.");

            if (dados.Status == "Pago" && dados.DataPagamento == null)
                return BadRequest("Informe a data do pagamento.");

            pagamento.Valor = dados.Valor;
            pagamento.DataVencimento = dados.DataVencimento;
            pagamento.DataPagamento = dados.DataPagamento;
            pagamento.Status = dados.Status;
            pagamento.FormaPagamento = dados.FormaPagamento;
            pagamento.Observacoes = dados.Observacoes;

            await _context.SaveChangesAsync();

            return Ok(pagamento);
        }

        // EXCLUIR PAGAMENTO
        [HttpDelete("{id}")]
        public async Task<IActionResult> Excluir(int id)
        {
            var pagamento = await _context.Pagamentos.FindAsync(id);

            if (pagamento == null)
                return NotFound("Pagamento não encontrado.");

            pagamento.Status = "Cancelado";

            await _context.SaveChangesAsync();

            return Ok("Pagamento cancelado com sucesso.");
        }
    }
}
