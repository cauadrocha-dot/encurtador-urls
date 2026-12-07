
using MeuClube.Models;
using Microsoft.EntityFrameworkCore;

namespace MeuClube.Data
{
    public class MeuClubeContext : DbContext
    {
        public MeuClubeContext(DbContextOptions<MeuClubeContext> options)
            : base(options)
        {
        }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Aluno> Alunos { get; set; }
        public DbSet<Instrutor> Instrutores { get; set; }
        public DbSet<Esporte> Esportes { get; set; }
        public DbSet<Plano> Planos { get; set; }
        public DbSet<Turma> Turmas { get; set; }
        public DbSet<TurmaHorario> TurmaHorarios { get; set; }
        public DbSet<Matricula> Matriculas { get; set; }
        public DbSet<Pagamento> Pagamentos { get; set; }
        public DbSet<Pedido> Pedidos { get; set; }
        public DbSet<PedidoItem> PedidoItens { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // USUARIOS
            modelBuilder.Entity<Usuario>(entity =>
            {
                entity.ToTable("usuarios");
                entity.HasKey(u => u.Id);

                entity.Property(u => u.SenhaHash).HasColumnName("senha_hash");
                entity.Property(u => u.CriadoEm).HasColumnName("criado_em");
            });

            // ALUNOS
            modelBuilder.Entity<Aluno>(entity =>
            {
                entity.ToTable("alunos");
                entity.HasKey(a => a.Id);

                entity.Property(a => a.UsuarioId).HasColumnName("usuario_id");
                entity.Property(a => a.DataNascimento).HasColumnName("data_nascimento");

                entity.HasOne<Usuario>()
                    .WithMany()
                    .HasForeignKey(a => a.UsuarioId);
            });

            // INSTRUTORES
            modelBuilder.Entity<Instrutor>(entity =>
            {
                entity.ToTable("instrutores");
                entity.HasKey(i => i.Id);

                entity.Property(i => i.UsuarioId).HasColumnName("usuario_id");


                entity.HasOne(i => i.Usuario)
                    .WithMany()
                    .HasForeignKey(i => i.UsuarioId)
                    .OnDelete(DeleteBehavior.Restrict);

            });

            // ESPORTES
            modelBuilder.Entity<Esporte>(entity =>
            {
                entity.ToTable("esportes");
                entity.HasKey(e => e.Id);
            });

            // PLANOS
            modelBuilder.Entity<Plano>(entity =>
            {
                entity.ToTable("planos");
                entity.HasKey(p => p.Id);

                entity.Property(p => p.DuracaoMeses).HasColumnName("duracao_meses");
                entity.Property(p => p.Preco).HasPrecision(10, 2);
            });

            // TURMAS

            // TURMAS
            modelBuilder.Entity<Turma>(entity =>
            {
                entity.ToTable("turmas");
                entity.HasKey(t => t.Id);

                entity.Property(t => t.EsporteId)
                    .HasColumnName("esporte_id");

                entity.Property(t => t.InstrutorId)
                    .HasColumnName("instrutor_id");

                entity.Property(t => t.CapacidadeMaxima)
                    .HasColumnName("capacidade_maxima");

                // Relacionamento com Esporte
                entity.HasOne(t => t.Esporte)
                    .WithMany()
                    .HasForeignKey(t => t.EsporteId)
                    .OnDelete(DeleteBehavior.Restrict);

                // Relacionamento com Instrutor
                entity.HasOne(t => t.Instrutor)
                    .WithMany()
                    .HasForeignKey(t => t.InstrutorId)
                    .OnDelete(DeleteBehavior.Restrict);
            });



            // TURMA_HORARIOS
            modelBuilder.Entity<TurmaHorario>(entity =>
            {
                entity.ToTable("turma_horarios");
                entity.HasKey(h => h.Id);

                entity.Property(h => h.TurmaId)
                    .HasColumnName("turma_id");

                entity.Property(h => h.DiaSemana)
                    .HasColumnName("dia_semana");

                entity.Property(h => h.HoraInicio)
                    .HasColumnName("hora_inicio");

                entity.Property(h => h.HoraFim)
                    .HasColumnName("hora_fim");

                entity.HasOne(h => h.Turma)
                    .WithMany()
                    .HasForeignKey(h => h.TurmaId)
                    .OnDelete(DeleteBehavior.Restrict);
            });


            // MATRICULAS
            modelBuilder.Entity<Matricula>(entity =>
            {
                entity.ToTable("matriculas");
                entity.HasKey(m => m.Id);

                entity.Property(m => m.AlunoId).HasColumnName("aluno_id");
                entity.Property(m => m.TurmaId).HasColumnName("turma_id");
                entity.Property(m => m.PlanoId).HasColumnName("plano_id");
                entity.Property(m => m.DataMatricula).HasColumnName("data_matricula");
                entity.Property(m => m.DataInicio).HasColumnName("data_inicio");
                entity.Property(m => m.DataFim).HasColumnName("data_fim");

                entity.HasOne<Aluno>()
                    .WithMany()
                    .HasForeignKey(m => m.AlunoId);

                entity.HasOne<Turma>()
                    .WithMany()
                    .HasForeignKey(m => m.TurmaId);

                entity.HasOne<Plano>()
                    .WithMany()
                    .HasForeignKey(m => m.PlanoId);
            });

            // PAGAMENTOS
            modelBuilder.Entity<Pagamento>(entity =>
            {
                entity.ToTable("pagamentos");
                entity.HasKey(p => p.Id);

                entity.Property(p => p.MatriculaId).HasColumnName("matricula_id");
                entity.Property(p => p.DataVencimento).HasColumnName("data_vencimento");
                entity.Property(p => p.DataPagamento).HasColumnName("data_pagamento");
                entity.Property(p => p.FormaPagamento).HasColumnName("forma_pagamento");
                entity.Property(p => p.Valor).HasPrecision(10, 2);

                entity.HasOne<Matricula>()
                    .WithMany()
                    .HasForeignKey(p => p.MatriculaId);
            });

            // PEDIDOS



            modelBuilder.Entity<Pedido>(entity =>
            {
                entity.ToTable("pedidos");

                entity.HasKey(p => p.Id);

                entity.Property(p => p.InstrutorId)
                    .HasColumnName("instrutor_id");

                entity.Property(p => p.DataSolicitacao)
                    .HasColumnName("data_solicitacao");

                entity.Property(p => p.DataAtualizacao)
                    .HasColumnName("data_atualizacao");

                entity.HasOne(p => p.Instrutor)
                    .WithMany()
                    .HasForeignKey(p => p.InstrutorId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasMany(p => p.PedidoItens)
                    .WithOne(i => i.Pedido)
                    .HasForeignKey(i => i.PedidoId)
                    .OnDelete(DeleteBehavior.Cascade);
            });




            // PEDIDO_ITENS

            modelBuilder.Entity<PedidoItem>(entity =>
            {
                entity.ToTable("pedido_itens");

                entity.HasKey(p => p.Id);

                entity.Property(p => p.PedidoId)
                    .HasColumnName("pedido_id");

                entity.Property(p => p.DescricaoItem)
                    .HasColumnName("descricao_item");
            });

        }
    }
}
