
namespace MeuClube.Models
{
    public class Aluno
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public string CPF { get; set; } = "";
        public string Telefone { get; set; } = "";
        public DateTime DataNascimento { get; set; }
        public string Endereco { get; set; } = "";
    }
}
