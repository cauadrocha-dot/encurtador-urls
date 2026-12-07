
namespace MeuClube.Models
{
    public class TurmaHorario
    {
        public int Id { get; set; }
        public int TurmaId { get; set; }
        public string DiaSemana { get; set; } = string.Empty;
        public TimeSpan HoraInicio { get; set; }
        public TimeSpan HoraFim { get; set; }

        public Turma? Turma { get; set; }
    }
}
