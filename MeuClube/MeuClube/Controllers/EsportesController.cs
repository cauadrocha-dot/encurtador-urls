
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
    public class EsportesController : ControllerBase
    {
        private readonly MeuClubeContext _context;

        public EsportesController(MeuClubeContext context)
        {
            _context = context;
        }

        // CADASTRAR ESPORTE
        [HttpPost]
        public async Task<IActionResult> Cadastrar(EsporteCadastroDTO dados)
        {
            if (string.IsNullOrWhiteSpace(dados.Nome))
                return BadRequest("O nome do esporte é obrigatório.");

            bool existe = await _context.Esportes
                .AnyAsync(e => e.Nome == dados.Nome);

            if (existe)
                return BadRequest("Este esporte já está cadastrado.");

            var esporte = new Esporte
            {
                Nome = dados.Nome,
                Descricao = dados.Descricao,
                Ativo = true
            };

            _context.Esportes.Add(esporte);
            await _context.SaveChangesAsync();

            return Ok(esporte);
        }

        // LISTAR ESPORTES
        [HttpGet]
        public async Task<IActionResult> Listar()
        {
            var esportes = await _context.Esportes.ToListAsync();

            return Ok(esportes);
        }

        // BUSCAR ESPORTE POR ID
        [HttpGet("{id}")]
        public async Task<IActionResult> BuscarPorId(int id)
        {
            var esporte = await _context.Esportes.FindAsync(id);

            if (esporte == null)
                return NotFound("Esporte não encontrado.");

            return Ok(esporte);
        }

        // ATUALIZAR ESPORTE
        [HttpPut("{id}")]
        public async Task<IActionResult> Atualizar(
            int id, EsporteAtualizacaoDTO dados)
        {
            var esporte = await _context.Esportes.FindAsync(id);

            if (esporte == null)
                return NotFound("Esporte não encontrado.");

            if (string.IsNullOrWhiteSpace(dados.Nome))
                return BadRequest("O nome do esporte é obrigatório.");

            bool existe = await _context.Esportes
                .AnyAsync(e => e.Nome == dados.Nome && e.Id != id);

            if (existe)
                return BadRequest("Já existe outro esporte com esse nome.");

            esporte.Nome = dados.Nome;
            esporte.Descricao = dados.Descricao;
            esporte.Ativo = dados.Ativo;

            await _context.SaveChangesAsync();

            return Ok(esporte);
        }

        // DESATIVAR ESPORTE
        [HttpDelete("{id}")]
        public async Task<IActionResult> Desativar(int id)
        {
            var esporte = await _context.Esportes.FindAsync(id);

            if (esporte == null)
                return NotFound("Esporte não encontrado.");

            esporte.Ativo = false;

            await _context.SaveChangesAsync();

            return Ok("Esporte desativado com sucesso.");
        }
    }
}
