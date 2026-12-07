
namespace MeuClube.DTOs
{
    public class PlanoCadastroDTO
    {
        public string Nome { get; set; } = string.Empty;
        public int DuracaoMeses { get; set; }
        public decimal Preco { get; set; }
        public string? Descricao { get; set; }
    }
}
