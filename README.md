# Análise Comparativa de Algoritmos de Ordenação

Aplicação web desenvolvida para a disciplina **Estrutura de Dados I** do curso de **Sistemas de Informação** da **Faculdade Multivix Cachoeiro de Itapemirim**.

## 👥 Integrantes e Orientação
- **Amanda Marcarini Cezanhock**
- **Jordana Wantil Tomazeli**
- **Leonarda Candal de Carvalho**
- **Professor Orientador**: Luiz Guilherme Godoy Furtado Spolador

---

## 🎯 Proposta do Projeto
Apresentar de forma **minimalista, limpa e interativa** os resultados práticos obtidos na ordenação de vetores de inteiros com tamanhos de **100** a **1.000.000** de elementos, avaliando o comportamento temporal em milissegundos dos algoritmos:
1. **Selection Sort**
2. **Insertion Sort**
3. **Bubble Sort** (com otimização de parada antecipada)

Sob 3 cenários de inicialização:
- **Aleatório** (Cenário Médio)
- **Crescente** (Melhor Caso - já ordenado)
- **Decrescente** (Pior Caso - ordem inversa)

---

## 🚀 Como Visualizar
Basta abrir o arquivo `index.html` em qualquer navegador web moderno (Google Chrome, Edge, Firefox, Safari):
- Dê dois cliques em `index.html` ou clique com o botão direito e selecione **"Abrir com" -> seu navegador favorito**.

---

## 🛠️ Recursos Interativos do Site
- **Alternador de Cenários**: Alterne com 1 clique entre Vetor Aleatório, Crescente e Decrescente.
- **Gráfico Dinâmico**: Visualização com curvas de crescimento temporal e suporte a **Escala Logarítmica** (para visualização completa) e **Escala Linear** (para evidenciar o crescimento $O(N^2)$).
- **Tabela Comparativa Oficial**: Dados consolidados com indicação do algoritmo mais rápido e tempos humanizados (ms, segundos, minutos).
- **Inspetor / Comparador de Tamanho**: Selecione $N \in \{100, 1.000, 10.000, 100.000, 1.000.000\}$ para ver barras de tempo proporcionais e a razão matemática de velocidade entre os algoritmos.
- **Impressão / Relatório**: Estilos otimizados para impressão ou salvamento direto em PDF.
- **Ambiente de Testes**: Detalhamento do hardware (Intel Core i5-12450H, 8 GB RAM, GCC 6.3.0).
