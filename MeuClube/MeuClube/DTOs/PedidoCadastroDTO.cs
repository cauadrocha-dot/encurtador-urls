
namespace MeuClube.DTOs
{
    public class PedidoCadastroDTO
    {
        public int InstrutorId { get; set; }

        public string? Observacoes { get; set; }

        public List<PedidoItemCadastroDTO> Itens { get; set; } = new();
    }

    public class PedidoItemCadastroDTO
    {
        public string DescricaoItem { get; set; } = string.Empty;

        public int Quantidade { get; set; }

        public string? Observacoes { get; set; }
    }

    public class PedidoAtualizacaoDTO
    {
        public string Status { get; set; } = string.Empty;

        public string? Observacoes { get; set; }
    }
}
