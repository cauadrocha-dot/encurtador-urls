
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
    public class PlanosController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public PlanosController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR PLANO
        [HttpPost]
        public async Task<IActionResult> Cadastrar(PlanoCadastroDTO dados)
        {
            if (string.IsNullOrWhiteSpace(dados.Nome))
                return BadRequest("O nome do plano é obrigatório.");

            if (dados.DuracaoMeses <= 0)
                return BadRequest("A duração deve ser maior que zero.");

            if (dados.Preco <= 0)
                return BadRequest("O preço deve ser maior que zero.");

            bool existe = await _context.Planos
                .AnyAsync(p => p.Nome == dados.Nome);

            if (existe)
                return BadRequest("Este plano já está cadastrado.");

            var plano = new Plano
            {
                Nome = dados.Nome,
                DuracaoMeses = dados.DuracaoMeses,
                Preco = dados.Preco,
                Descricao = dados.Descricao,
                Ativo = true
            };

            _context.Planos.Add(plano);
            await _context.SaveChangesAsync();

            return Ok(plano);
        }

        // LISTAR PLANOS
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var planos = await _context.Planos.ToListAsync();

            return Ok(planos);
        }

        // BUSCAR PLANO POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var plano = await _context.Planos.FindAsync(id);

            if (plano == null)
                return NotFound("Plano não encontrado.");

            return Ok(plano);
        }

        // ATUALIZAR PLANO
        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(
            int id, PlanoAtualizacaoDTO dados)
        {
            var plano = await _context.Planos.FindAsync(id);

            if (plano == null)
                return NotFound("Plano não encontrado.");

            if (string.IsNullOrWhiteSpace(dados.Nome))
                return BadRequest("O nome do plano é obrigatório.");

            if (dados.DuracaoMeses <= 0)
                return BadRequest("A duração deve ser maior que zero.");

            if (dados.Preco <= 0)
                return BadRequest("O preço deve ser maior que zero.");

            bool existe = await _context.Planos
                .AnyAsync(p => p.Nome == dados.Nome && p.Id != id);

            if (existe)
                return BadRequest("Já existe outro plano com esse nome.");

            plano.Nome = dados.Nome;
            plano.DuracaoMeses = dados.DuracaoMeses;
            plano.Preco = dados.Preco;
            plano.Descricao = dados.Descricao;
            plano.Ativo = dados.Ativo;

            await _context.SaveChangesAsync();

            return Ok(plano);
        }

        // DESATIVAR PLANO
        [HttpDelete("{id}")]
        public async Task<IActionResult> Desativar(int id)
        {
            var plano = await _context.Planos.FindAsync(id);

            if (plano == null)
                return NotFound("Plano não encontrado.");

            plano.Ativo = false;

            await _context.SaveChangesAsync();

            return Ok("Plano desativado com sucesso.");
        }
    }
}
