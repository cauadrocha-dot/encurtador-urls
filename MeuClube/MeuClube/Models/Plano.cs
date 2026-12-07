
namespace MeuClube.Models
{
    public class Plano
    {
        public int Id { get; set; }
        public string Nome { get; set; } = "";
        public int DuracaoMeses { get; set; }
        public decimal Preco { get; set; }
        public string Descricao { get; set; } = "";
        public bool Ativo { get; set; } = true;
    }
}
