
namespace MeuClube.Models
{
    public class Pedido
    {
        public int Id { get; set; }
        public int InstrutorId { get; set; }
        public DateTime DataSolicitacao { get; set; }
        public string Observacoes { get; set; } = "";
        public string Status { get; set; } = "";
        public DateTime? DataAtualizacao { get; set; }

        public Instrutor? Instrutor { get; set; }

        public ICollection<PedidoItem> PedidoItens { get; set; }
            = new List<PedidoItem>();

    }
}
