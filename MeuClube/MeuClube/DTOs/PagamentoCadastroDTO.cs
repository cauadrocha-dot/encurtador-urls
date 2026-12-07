
namespace MeuClube.DTOs
{
    public class PagamentoCadastroDTO
    {
        public int MatriculaId { get; set; }
        public decimal Valor { get; set; }
        public DateTime DataVencimento { get; set; }
        public DateTime? DataPagamento { get; set; }
        public string Status { get; set; } = "Pendente";
        public string FormaPagamento { get; set; } = "Outro";
        public string? Observacoes { get; set; }
    }
}
