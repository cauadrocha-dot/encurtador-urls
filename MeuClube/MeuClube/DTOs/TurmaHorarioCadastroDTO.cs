
namespace MeuClube.DTOs
{
    public class TurmaHorarioCadastroDTO
    {
        public int TurmaId { get; set; }
        public string DiaSemana { get; set; } = string.Empty;
        public TimeSpan HoraInicio { get; set; }
        public TimeSpan HoraFim { get; set; }
    }
}
