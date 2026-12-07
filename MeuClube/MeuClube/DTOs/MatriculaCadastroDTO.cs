
namespace MeuClube.DTOs
{
    public class MatriculaCadastroDTO
    {
        public int AlunoId { get; set; }
        public int TurmaId { get; set; }
        public int PlanoId { get; set; }

        public DateTime DataInicio { get; set; }
        public DateTime DataFim { get; set; }

        public string Status { get; set; } = "Ativa";
    }
}
