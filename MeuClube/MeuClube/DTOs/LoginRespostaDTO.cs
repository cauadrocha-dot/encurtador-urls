
namespace MeuClube.DTOs
{
    public class LoginRespostaDTO
    {
        public int Id { get; set; }
        public string Nome { get; set; } = "";
        public string Email { get; set; } = "";
        public string Perfil { get; set; } = "";
        public string Token { get; set; } = "";
    }
}
