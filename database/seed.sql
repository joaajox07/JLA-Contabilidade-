-- JLA Serviços — dados iniciais (serviços exibidos no site)
-- Idempotente: pode rodar mais de uma vez sem duplicar.
-- Os slugs são os valores que o formulário envia em `service`.

INSERT INTO services (slug, name, description, icon, sort_order) VALUES
  ('contabilidade', 'Contabilidade',
   'Organização contábil e acompanhamento das obrigações da sua empresa.', '▤', 1),
  ('abertura-de-empresas', 'Abertura de empresas',
   'Orientação e suporte nos processos de formalização de negócios.', '▣', 2),
  ('gestao-fiscal', 'Gestão fiscal e tributária',
   'Apoio na organização fiscal e no cumprimento das obrigações tributárias.', 'R$', 3),
  ('departamento-pessoal', 'Departamento pessoal',
   'Suporte em rotinas trabalhistas, folha de pagamento e admissões.', '♙', 4),
  ('regularizacao', 'Regularização empresarial',
   'Apoio para manter sua empresa regularizada perante os órgãos competentes.', '⌂', 5),
  ('consultoria', 'Consultoria empresarial',
   'Orientação para melhorar a organização e o planejamento do seu negócio.', '▥', 6),
  ('outro', 'Outro assunto',
   'Outro assunto ou dúvida geral sobre os serviços da JLA.', '✉', 7)
ON CONFLICT(slug) DO UPDATE SET
  name = excluded.name,
  description = excluded.description,
  icon = excluded.icon,
  sort_order = excluded.sort_order;
