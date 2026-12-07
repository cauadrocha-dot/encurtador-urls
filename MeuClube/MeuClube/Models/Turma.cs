
namespace MeuClube.Models
{
    public class Turma
    {
        public int Id { get; set; }

        public int EsporteId { get; set; }
        public int InstrutorId { get; set; }

        public string Nome { get; set; } = string.Empty;
        public string? Nivel { get; set; }

        public int CapacidadeMaxima { get; set; }

        public bool Ativo { get; set; } = true;

        // Relacionamentos
        public Esporte? Esporte { get; set; }
        public Instrutor? Instrutor { get; set; }

    }
}
