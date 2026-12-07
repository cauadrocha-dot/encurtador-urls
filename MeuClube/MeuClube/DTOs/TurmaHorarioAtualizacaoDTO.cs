
namespace MeuClube.DTOs
{
    public class TurmaHorarioAtualizacaoDTO
    {
        public int TurmaId { get; set; }
        public string DiaSemana { get; set; } = string.Empty;
        public TimeSpan HoraInicio { get; set; }
        public TimeSpan HoraFim { get; set; }
    }
}
