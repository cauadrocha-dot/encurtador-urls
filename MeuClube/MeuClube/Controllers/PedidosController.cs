
using MeuClube.Data;
using MeuClube.DTOs;
using MeuClube.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace MeuClube.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin,Instrutor")]
    public class PedidosController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public PedidosController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR PEDIDO
        [HttpPost]
        public async Task<IActionResult> Cadastrar(PedidoCadastroDTO dto)
        {
            if (dto.Itens == null || !dto.Itens.Any())
                return BadRequest("O pedido precisa possuir pelo menos um item.");

            if (dto.Itens.Any(i =>
                string.IsNullOrWhiteSpace(i.DescricaoItem) || i.Quantidade <= 0))
                return BadRequest("Informe uma descrição válida e uma quantidade maior que zero para todos os itens.");

            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var instrutor = await _context.Instrutores
                .FirstOrDefaultAsync(i => i.Id == dto.InstrutorId);

            if (User.IsInRole("Instrutor"))
            {
                instrutor = await _context.Instrutores
                    .FirstOrDefaultAsync(i => i.UsuarioId == usuarioId);
            }

            if (instrutor == null)
                return BadRequest("Instrutor não encontrado.");

            var usuarioInstrutor = await _context.Usuarios
                .FirstOrDefaultAsync(u => u.Id == instrutor.UsuarioId && u.Ativo);

            if (usuarioInstrutor == null)
                return BadRequest("O instrutor não está ativo.");

            var pedido = new Pedido
            {
                InstrutorId = instrutor.Id,
                DataSolicitacao = DateTime.Now,
                Observacoes = dto.Observacoes,
                Status = "Pendente"
            };

            _context.Pedidos.Add(pedido);
            await _context.SaveChangesAsync();

            foreach (var item in dto.Itens)
            {
                var pedidoItem = new PedidoItem
                {
                    PedidoId = pedido.Id,
                    DescricaoItem = item.DescricaoItem,
                    Quantidade = item.Quantidade,
                    Observacoes = item.Observacoes
                };

                _context.PedidoItens.Add(pedidoItem);
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                mensagem = "Pedido cadastrado com sucesso!",
                pedidoId = pedido.Id
            });
        }

        // LISTAR PEDIDOS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var consulta = _context.Pedidos
                .Include(p => p.PedidoItens)
                .Include(p => p.Instrutor)
                .ThenInclude(i => i.Usuario)
                .AsQueryable();

            if (User.IsInRole("Instrutor"))
            {
                consulta = consulta.Where(p =>
                    p.Instrutor.UsuarioId == usuarioId);
            }

            var pedidos = await consulta
                .Select(p => new
                {
                    p.Id,
                    p.InstrutorId,
                    NomeInstrutor = p.Instrutor.Usuario.Nome,
                    p.DataSolicitacao,
                    p.Observacoes,
                    p.Status,
                    p.DataAtualizacao,

                    Itens = p.PedidoItens.Select(i => new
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

        // BUSCAR PEDIDO POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            int usuarioId = int.Parse(
                User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var pedido = await _context.Pedidos
                .Include(p => p.PedidoItens)
                .Include(p => p.Instrutor)
                .ThenInclude(i => i.Usuario)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (pedido == null)
                return NotFound("Pedido não encontrado.");

            if (User.IsInRole("Instrutor") &&
                pedido.Instrutor.UsuarioId != usuarioId)
                return Forbid();

            return Ok(new
            {
                pedido.Id,
                pedido.InstrutorId,
                NomeInstrutor = pedido.Instrutor.Usuario.Nome,
                pedido.DataSolicitacao,
                pedido.Observacoes,
                pedido.Status,
                pedido.DataAtualizacao,

                Itens = pedido.PedidoItens.Select(i => new
                {
                    i.Id,
                    i.DescricaoItem,
                    i.Quantidade,
                    i.Observacoes
                })
            });
        }

        // ATUALIZAR PEDIDO
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Atualizar(
            int id, PedidoAtualizacaoDTO dto)
        {
            var pedido = await _context.Pedidos
                .FirstOrDefaultAsync(p => p.Id == id);

            if (pedido == null)
                return NotFound("Pedido não encontrado.");

            string[] statusPermitidos =
            {
                "Pendente",
                "Em andamento",
                "Atendido",
                "Cancelado"
            };

            if (!statusPermitidos.Contains(dto.Status))
                return BadRequest("Status inválido.");

            pedido.Status = dto.Status;
            pedido.Observacoes = dto.Observacoes;
            pedido.DataAtualizacao = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok("Pedido atualizado com sucesso!");
        }

        // CANCELAR PEDIDO
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Cancelar(int id)
        {
            var pedido = await _context.Pedidos
                .FirstOrDefaultAsync(p => p.Id == id);

            if (pedido == null)
                return NotFound("Pedido não encontrado.");

            pedido.Status = "Cancelado";
            pedido.DataAtualizacao = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok("Pedido cancelado com sucesso!");
        }
    }
}
