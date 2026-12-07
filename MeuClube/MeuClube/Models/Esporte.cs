
namespace MeuClube.Models
{
    public class Esporte
    {
        public int Id { get; set; }
        public string Nome { get; set; } = "";
        public string Descricao { get; set; } = "";
        public bool Ativo { get; set; } = true;
    }
}
