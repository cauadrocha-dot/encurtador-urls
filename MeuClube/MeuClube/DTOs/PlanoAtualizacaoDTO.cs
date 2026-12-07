
namespace MeuClube.DTOs
{
    public class PlanoAtualizacaoDTO
    {
        public string Nome { get; set; } = string.Empty;
        public int DuracaoMeses { get; set; }
        public decimal Preco { get; set; }
        public string? Descricao { get; set; }
        public bool Ativo { get; set; }
    }
}
