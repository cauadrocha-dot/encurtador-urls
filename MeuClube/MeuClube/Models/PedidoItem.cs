
namespace MeuClube.Models
{
    public class PedidoItem
    {
        public int Id { get; set; }
        public int PedidoId { get; set; }
        public string DescricaoItem { get; set; } = "";
        public int Quantidade { get; set; }
        public string Observacoes { get; set; } = "";

        public Pedido? Pedido { get; set; }

    }
}
