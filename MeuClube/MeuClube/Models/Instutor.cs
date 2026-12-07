
namespace MeuClube.Models
{
    public class Instrutor
    {
        public int Id { get; set; }
        public int UsuarioId { get; set; }
        public string CPF { get; set; } = "";
        public string Telefone { get; set; } = "";
        public string Especialidade { get; set; } = "";
        public Usuario? Usuario { get; set; }

    }
}
