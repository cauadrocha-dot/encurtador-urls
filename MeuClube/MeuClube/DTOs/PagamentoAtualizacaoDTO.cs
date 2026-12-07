
namespace MeuClube.DTOs
{
    public class PagamentoAtualizacaoDTO
    {
        public decimal Valor { get; set; }
        public DateTime DataVencimento { get; set; }
        public DateTime? DataPagamento { get; set; }
        public string Status { get; set; } = string.Empty;
        public string FormaPagamento { get; set; } = string.Empty;
        public string? Observacoes { get; set; }
    }
}
