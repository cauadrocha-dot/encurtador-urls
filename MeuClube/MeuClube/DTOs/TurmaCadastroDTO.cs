
namespace MeuClube.DTOs
{
    public class TurmaCadastroDTO
    {
        public int EsporteId { get; set; }
        public int InstrutorId { get; set; }
        public string Nome { get; set; } = string.Empty;
        public string? Nivel { get; set; }
        public int CapacidadeMaxima { get; set; }
    }
}
