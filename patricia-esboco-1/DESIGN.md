# Patrícia Claudino Imóveis, esboço 1 (imobiliária de praia, com busca)

## Identidade
- Café `#241713`, cacau `#3b2620`, cobre `#a8643b` / `#e9c3a3`, areia `#efe4d4`, creme `#fbf7f1`, mar `#0c5663`.
- Marcellus (títulos) + Manrope (texto). Motivos: ondas que correm com a rolagem; cantos 30/8 px nas molduras.

## Seções
Abertura (vídeo + busca rápida) → 01 Busca com filtros → 02 Seleções → 03 Bairros (pista lateral)
→ 04 Como comprar → 05 Serviços → 06 Por que Itapoá → 07 Quem somos → 08 Procurar ou anunciar
→ 09 Instagram → rodapé com avaliações, contatos e mapa.

## Celular (até 639 px), desde 30/11
- Deslizam de lado com o dedo, com barra de posição: imóveis encontrados (2 linhas; 10 por linha, e "mostrar mais"
  acrescenta 20 e leva até eles), bairros, como comprar (a casinha anda na barra) e por que Itapoá.
- Telas maiores continuam como antes. Versão anterior marcada no Git: `patricia-antes-deslizar`.

## Busca
- `imoveis.js`: lista (um imóvel por linha). `im/<referência>.json`: descrição, fotos, comodidades e mapa.
- Filtros: finalidade, texto/código, tipo, bairro, preço, quartos, suítes, vagas, distância do mar, banheiros,
  área, terreno, estágio, mobília e características. Ordenação, favoritos no aparelho e "mostrar mais".
- Os dados são uma **cópia** do site atual em 29/11/2026. As fotos são carregadas do servidor atual
  (img.apresenta.me). Na entrega, os imóveis precisam vir de uma fonte atualizada (exportação da plataforma
  ou painel de cadastro) e as fotos de hospedagem definitiva.
- Distância do mar: campo do site; quando vazio, lida do título ou da descrição.

## Outros
- `dados.js`: WhatsApp e publicações do Instagram (incorporação oficial; não atualizam sozinhas).
- Vídeo sem som. Fotos marcadas "Imagem ilustrativa" são do Unsplash (chaves, contrato, conversa, planta).
