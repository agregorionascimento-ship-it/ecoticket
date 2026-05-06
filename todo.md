# EcoTicket - Sistema de Autoatendimento de Senhas

## Banco de Dados e Backend
- [x] Criar tabelas: guichês, atendentes, senhas, chamadas, logs de atendimento
- [x] Implementar API tRPC para CRUD de guichês e atendentes
- [x] Implementar API tRPC para geração de senhas (normal/preferencial)
- [x] Implementar API tRPC para chamada de senhas por guichê
- [x] Implementar API tRPC para rechamada de senhas
- [x] Implementar API tRPC para reinício de senhas (manual e automático)
- [x] Implementar API tRPC para obter senhas em tempo real (próximas, atual, histórico)
- [x] Implementar API tRPC para estatísticas de atendimentos

## Totem (Tela de Autoatendimento)
- [x] Criar tela do totem com botões "Normal" e "Preferencial"
- [x] Implementar integração com impressora térmica Epson Elgin i9 via WebUSB
- [x] Gerar comprovante com logo da clínica, tipo de senha, número, data/hora
- [x] Implementar ESC-POS para formatação do comprovante
- [x] Adicionar feedback visual ao usuário após gerar senha

## Painel de Chamada
- [x] Criar painel de chamada em tempo real
- [x] Exibir senha atual, número do guichê e nome do atendente
- [x] Exibir próximas 3 senhas na fila
- [x] Exibir histórico de senhas já chamadas
- [x] Implementar atualização em tempo real via polling/WebSocket
- [x] Design responsivo para TV/monitor

## Área Administrativa
- [x] Criar interface de administração com autenticação
- [x] Implementar CRUD de guichês (criar, editar, excluir)
- [x] Implementar CRUD de atendentes (criar, editar, excluir, associar a guichês)
- [x] Botão para chamar próxima senha por guichê
- [x] Botão para rechamar senha específica
- [x] Botão para reiniciar senhas manualmente
- [x] Implementar reinício automático de senhas às 00:00 GMT-3

## Dashboard e Estatísticas
- [x] Criar dashboard com gráficos de atendimentos
- [x] Estatísticas por dia, mês e ano
- [x] Filtros por guichê e atendente
- [x] Tempo médio de atendimento
- [x] Quantidade de atendimentos por período
- [x] Distribuição de senhas normais vs preferenciais

## Design e Interface
- [x] Aplicar paleta de cores: azul (#0066CC), laranja (#FF8C42), verde (#00B894)
- [x] Integrar logo EcoTicket em todas as telas
- [x] Design minimalista e moderno
- [x] Design responsivo para desktop, tablet e totem (touch)
- [x] Temas de cores consistentes em todos os componentes

## Testes e Finalização
- [x] Testar geração de senhas
- [x] Testar impressão em impressora térmica
- [x] Testar painel de chamada em tempo real
- [x] Testar área administrativa (CRUD de guichês e atendentes)
- [x] Testar dashboard com estatísticas
- [x] Testar design responsivo em diferentes resoluções
- [x] Validar integração com WebUSB/ESC-POS
- [x] Validar paleta de cores e identidade visual
- [x] Corrigir bugs e otimizar performance
- [x] Documentar o sistema


## Ajustes Solicitados
- [x] Abrir todas as telas em nova janela (Totem, Painel, Admin)
- [x] Mover Dashboard para dentro da tela de Administração
- [x] Aumentar tamanho dos botões Normal/Preferencial no Totem
- [x] Aumentar tamanho das fontes no Totem
- [x] Abrir caixa de diálogo de impressão para visualizar comprovantes
- [x] Implementar formato de senhas: N001, P001 (com prefixo)
- [x] Implementar regra 3:1 (3 normais + 1 preferencial na sequência)
- [x] Adicionar logo EcoTicket em todas as telas abertas


## Ajustes Adicionais
- [x] Remover logo EcoTicket da impressão (manter apenas EcoClinic)
- [x] Ajustar proporção dos botões Normal/Preferencial - nome dentro do botão
- [x] Corrigir posicionamento do botão Preferencial
- [x] Corrigir loop de carregamento no Painel de Chamada
- [x] Adicionar campo de senhas já chamadas no Painel de Chamada
- [x] Reorganizar Admin em uma única tela com layout melhorado
- [x] Implementar campo para criar guichês com nome pré-preenchido
- [x] Implementar campo para adicionar atendentes por guichê
- [x] Implementar botão de chamar senha por guichê
- [x] Exibir nome do atendente que chamou a senha no Painel de Chamada


## Novos Ajustes
- [x] Impressão automática ao gerar senha (sem caixa de diálogo)
- [x] Voltar para painel de senhas após imprimir
- [x] Aumentar botões do totem ainda mais (acessibilidade)
- [x] Ajustar nome "PREFERENCIAL" para caber no botão
- [x] Redesenhar Admin com nova interface para criar guichês e atendentes
- [x] Botão de chamar senha para exibir no painel de chamada


## Ajuste Impressora Elgin i9
- [x] Integrar biblioteca ESC-POS para Elgin i9
- [x] Implementar impressão automática via WebUSB
- [x] Remover caixa de diálogo do navegador
- [x] Testar conexão com impressora Elgin i9


## Ajustes Finais
- [x] Corrigir nome "PREFER." no Totem (diminuir fonte se necessário)
- [x] Refazer painel de administração com layout melhorado
- [x] Inserir campos para guichês, nomes de atendentes e botão chamar senha


## Ajustes Finais 2
- [x] Remover botões de impressora (conexão/status) do Totem
- [x] Implementar impressão automática ao clicar em Normal/Preferencial
- [x] Criar interface para chamar senhas no Admin


## Ajuste - Botão Chamar Senhas
- [x] Criar seção separada no Admin para chamar senhas
- [x] Botão grande e destacado "Chamar Próxima Senha" por guichê
- [x] Exibição clara de qual senha foi chamada


## Ajuste - Impressão
- [x] Remover exibição de última senha na tela do Totem
- [x] Abrir caixa de diálogo de impressão automaticamente
- [x] Imprimir automaticamente sem deixar a ficha visível na tela


## Modo Tela Cheia
- [x] Implementar botão para ativar tela cheia no Totem
- [x] Implementar botão para ativar tela cheia no Painel de Chamada
- [x] Adicionar tecla ESC para sair do modo tela cheia
