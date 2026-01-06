# 📖 Guia Completo do Usuário - 3D Texture Studio Pro

## 🚀 Início Rápido

### Instalação
```bash
npm install --legacy-peer-deps
npm run dev
```

Acesse: `http://localhost:5174`

---

## 🎨 Interface do Usuário

### Layout Principal

```
┌─────────────────────────────────────────────────────────┐
│  🎨 3D Texture Studio Pro    [New] [Import] [Export]   │
├────┬──────────────────────────────────────────┬─────────┤
│    │                                          │         │
│ T  │                                          │    M    │
│ O  │          VIEWPORT 3D                     │    A    │
│ O  │          (Canvas)                        │    T    │
│ L  │                                          │    E    │
│ B  │                                          │    R    │
│ A  │                                          │    I    │
│ R  │                                          │    A    │
│    │                                          │    L    │
│    │                                          │         │
├────┴──────────────────────────────────────────┴─────────┤
│  Ready | Model: Sphere.obj | Resolution: 2048x2048     │
└─────────────────────────────────────────────────────────┘
```

---

## 🛠️ Toolbar (Esquerda)

### Ferramentas Disponíveis

#### 🖱️ Select (Seleção)
- **Função**: Modo de seleção e navegação
- **Uso**: Clique para selecionar objetos
- **Atalho**: `V`

#### 🖌️ Paint (Pintura)
- **Função**: Pintar texturas diretamente no modelo 3D
- **Uso**: Clique e arraste no modelo
- **Atalho**: `B`
- **Configurações**:
  - Tamanho do pincel
  - Opacidade
  - Dureza
  - Fluxo

#### 🪣 Fill (Preenchimento)
- **Função**: Preencher áreas com cor/textura
- **Uso**: Clique na área desejada
- **Atalho**: `G`

#### 📐 Stencil (Estêncil)
- **Função**: Aplicar padrões usando máscaras
- **Uso**: Carregue uma imagem e projete
- **Atalho**: `S`

#### 📽️ Projection (Projeção)
- **Função**: Projetar texturas da câmera
- **Uso**: Posicione a câmera e projete
- **Atalho**: `P`

---

## 🎨 Painel de Materiais

### Base Color (Cor Base)
```
┌─────────────────────────┐
│ Base Color              │
│ [🎨] #808080            │
└─────────────────────────┘
```
- Clique no seletor de cor
- Escolha a cor desejada
- Ou digite o código HEX

### Roughness (Aspereza)
```
┌─────────────────────────┐
│ Roughness               │
│ [━━━━━●━━━━] 0.50      │
└─────────────────────────┘
```
- **0.0** = Superfície espelhada
- **0.5** = Superfície semi-brilhante
- **1.0** = Superfície fosca

### Metallic (Metalicidade)
```
┌─────────────────────────┐
│ Metallic                │
│ [━━━━━━━━━━] 0.00      │
└─────────────────────────┘
```
- **0.0** = Não-metal (dielétrico)
- **1.0** = Metal puro

---

## 🌟 IBL Settings (Iluminação Baseada em Imagem)

### Ativar IBL
```
┌─────────────────────────┐
│ [✓] Enable IBL          │
└─────────────────────────┘
```

### IBL Intensity (Intensidade)
```
┌─────────────────────────┐
│ IBL Intensity           │
│ [━━━━━●━━━━] 1.0       │
└─────────────────────────┘
```
- **0.0** = Sem iluminação ambiente
- **1.0** = Intensidade normal
- **3.0** = Muito brilhante

### Environment Rotation (Rotação)
```
┌─────────────────────────┐
│ Environment Rotation    │
│ [━━━━━━━━━━] 0°        │
└─────────────────────────┘
```
- Gire o mapa HDR 360°
- Ajuste a direção da luz

### Carregar HDR
```
┌─────────────────────────┐
│ [📁 Load HDR Environment]│
└─────────────────────────┘
```
- Suporta formatos: `.hdr`, `.exr`
- Recomendado: 2K ou 4K

---

## ✨ Post-Processing

### Bloom (Brilho)
```
┌─────────────────────────┐
│ [✓] Bloom               │
│ [━━━━━●━━━━] 0.5       │
└─────────────────────────┘
```
- Adiciona brilho a áreas luminosas
- Intensidade: 0.0 - 2.0

### Depth of Field (Profundidade de Campo)
```
┌─────────────────────────┐
│ [✓] Depth of Field      │
└─────────────────────────┘
```
- Desfoque cinematográfico
- Foco seletivo

### Chromatic Aberration (Aberração Cromática)
```
┌─────────────────────────┐
│ [✓] Chromatic Aberration│
└─────────────────────────┘
```
- Efeito de lente
- Separação de cores RGB

### Vignette (Vinheta)
```
┌─────────────────────────┐
│ [✓] Vignette            │
└─────────────────────────┘
```
- Escurece as bordas
- Foco no centro

### SSAO (Ambient Occlusion)
```
┌─────────────────────────┐
│ [✓] SSAO                │
└─────────────────────────┘
```
- Sombras de contato
- Mais realismo

---

## 🔥 Ray Tracing

### Ativar Ray Tracing
```
┌─────────────────────────┐
│ [✓ Ray Tracing ON]      │
│ Enable real-time ray    │
│ tracing for perfect     │
│ reflections             │
└─────────────────────────┘
```

**Quando usar:**
- Materiais metálicos
- Superfícies reflexivas
- Renders finais
- Screenshots profissionais

**Performance:**
- Pode reduzir FPS
- Recomendado para GPUs potentes

---

## 🖌️ Sistema de Pintura

### Configurações do Pincel

#### Brush Size (Tamanho)
```
┌─────────────────────────┐
│ Brush Size              │
│ [━━━━━●━━━━] 50px      │
└─────────────────────────┘
```
- Mínimo: 1px
- Máximo: 200px

#### Opacity (Opacidade)
```
┌─────────────────────────┐
│ Opacity                 │
│ [━━━━━━━━━●] 100%      │
└─────────────────────────┘
```
- 0% = Transparente
- 100% = Opaco

#### Hardness (Dureza)
```
┌─────────────────────────┐
│ Hardness                │
│ [━━━━━━━●━━] 80%       │
└─────────────────────────┘
```
- 0% = Pincel suave
- 100% = Pincel duro

#### Flow (Fluxo)
```
┌─────────────────────────┐
│ Flow                    │
│ [━━━━━━━━━●] 100%      │
└─────────────────────────┘
```
- Controla a taxa de aplicação

### Modos de Pintura

#### 🖌️ Paint (Pintar)
- Adiciona cor/textura
- Usa cor selecionada

#### 🧹 Erase (Apagar)
- Remove pintura
- Revela camada inferior

#### 💨 Smudge (Borrar)
- Mistura cores
- Efeito de arrasto

### Pintura Multi-Canal

```
┌─────────────────────────┐
│ Paint Channels          │
│ [✓] Albedo              │
│ [✓] Roughness           │
│ [✓] Metallic            │
│ [ ] Normal              │
└─────────────────────────┘
```

**Como usar:**
1. Selecione os canais desejados
2. Pinte normalmente
3. Todos os canais são atualizados simultaneamente

**Exemplo:**
- Albedo: Cor vermelha
- Roughness: Aumenta aspereza
- Metallic: Adiciona metalicidade

---

## 🎯 Smart Materials

### Rust & Wear (Ferrugem e Desgaste)
```
┌──────────┐
│ [🔩]     │
│ Rust &   │
│ Wear     │
└──────────┘
```
- Aplica ferrugem automaticamente
- Baseado em curvatura
- Efeito de oxidação

### Dirt & Grime (Sujeira)
```
┌──────────┐
│ [🧥]     │
│ Dirt &   │
│ Grime    │
└──────────┘
```
- Adiciona sujeira acumulada
- Baseado em AO
- Efeito de uso

### Scratches (Arranhões)
```
┌──────────┐
│ [💎]     │
│ Scratches│
└──────────┘
```
- Arranhões procedurais
- Baseado em bordas
- Efeito de desgaste

### Edge Wear (Desgaste de Bordas)
```
┌──────────┐
│ [🪵]     │
│ Edge Wear│
└──────────┘
```
- Desgaste em arestas
- Baseado em curvatura
- Efeito realista

---

## 🔗 Node Editor

### Criar Material com Nós

#### Passo 1: Adicionar Nós
```
[🖼️ Texture] [🎨 Color] [✖️ Multiply]
```

#### Passo 2: Conectar Nós
```
[Texture] ──→ [Multiply] ──→ [Output]
    ↑              ↑
[Color] ───────────┘
```

#### Passo 3: Ajustar Parâmetros
- Clique no nó
- Ajuste valores
- Preview em tempo real

### Nós Disponíveis

#### 🖼️ Texture Node
```
┌─────────────┐
│ Texture     │
├─────────────┤
│ Input       │
│ [Preview]   │
│ RGB    ●────│
│ Alpha  ●────│
└─────────────┘
```

#### 🎨 Color Node
```
┌─────────────┐
│ Color       │
├─────────────┤
│ [🎨]        │
│ Color  ●────│
└─────────────┘
```

#### ✖️ Multiply Node
```
┌─────────────┐
│ Multiply    │
├─────────────┤
│ ────● A     │
│ ────● B     │
│ Result ●────│
└─────────────┘
```

#### ➕ Add Node
```
┌─────────────┐
│ Add         │
├─────────────┤
│ ────● A     │
│ ────● B     │
│ Result ●────│
└─────────────┘
```

#### 🔀 Mix Node
```
┌─────────────┐
│ Mix         │
├─────────────┤
│ ────● A     │
│ ────● B     │
│ ────● Factor│
│ Result ●────│
└─────────────┘
```

---

## 🤖 AI Tools

### Text-to-Texture Generation

#### Como Usar:
1. Digite uma descrição
2. Clique "Generate Texture"
3. Aguarde processamento
4. Textura aplicada automaticamente

#### Exemplos de Prompts:
```
✅ "rusty metal with scratches and dirt"
✅ "blue dragon leather with golden scales"
✅ "polished marble with white veins"
✅ "weathered wood planks with knots"
✅ "alien skin with bioluminescent patterns"
```

#### Presets Rápidos:
- 🔩 **Rusty Metal**: Metal oxidado
- 🧥 **Worn Leather**: Couro desgastado
- 💎 **Marble**: Mármore polido
- 🪵 **Wood**: Madeira envelhecida

### AI Texture Upscaling

#### Como Usar:
1. Selecione resolução (2K ou 4K)
2. Clique "Upscale Texture"
3. Aguarde processamento
4. Textura em alta resolução

#### Opções:
```
( ) 2K (2048x2048)
(●) 4K (4096x4096)
```

**Tempo estimado:**
- 2K: ~5 segundos
- 4K: ~15 segundos

### Geração Procedural

#### 🌊 Perlin Noise
- Ruído suave e orgânico
- Ideal para: nuvens, terrenos

#### 🔲 Voronoi
- Padrão celular
- Ideal para: pedras, células

#### 🌀 Fractal
- Padrão fractal complexo
- Ideal para: texturas naturais

#### 🎲 Random
- Ruído aleatório
- Ideal para: grãos, noise

---

## ⌨️ Atalhos de Teclado

### Navegação
- **Mouse Esquerdo + Drag**: Orbitar câmera
- **Mouse Direito + Drag**: Pan
- **Scroll**: Zoom in/out
- **F**: Focar no objeto

### Ferramentas
- **V**: Select
- **B**: Paint
- **G**: Fill
- **S**: Stencil
- **P**: Projection

### Pintura
- **[**: Diminuir pincel
- **]**: Aumentar pincel
- **Shift + [**: Diminuir dureza
- **Shift + ]**: Aumentar dureza

### Geral
- **Ctrl + Z**: Undo (em breve)
- **Ctrl + Y**: Redo (em breve)
- **Ctrl + S**: Salvar (em breve)
- **Ctrl + E**: Export (em breve)

---

## 💡 Dicas e Truques

### Para Materiais Metálicos
1. Metallic = 1.0
2. Roughness = 0.1 - 0.3
3. Ative IBL
4. Ative Ray Tracing
5. Use Bloom

### Para Materiais Foscos
1. Metallic = 0.0
2. Roughness = 0.7 - 1.0
3. Use texturas de albedo
4. Adicione AO

### Para Renders Cinematográficos
1. Ative Depth of Field
2. Ative Vignette
3. Ajuste Bloom
4. Use Chromatic Aberration
5. Ative SSAO

### Para Performance
1. Desative Ray Tracing
2. Reduza resolução de texturas
3. Desative post-processing pesado
4. Use geometria simples

---

## 🐛 Solução de Problemas

### FPS Baixo
- Desative Ray Tracing
- Reduza post-processing
- Feche outras abas do navegador

### Textura não Aparece
- Verifique se o canal está ativo
- Recarregue a textura
- Verifique formato do arquivo

### Pintura não Funciona
- Selecione ferramenta Paint
- Verifique opacidade do pincel
- Verifique se há canais selecionados

---

## 📞 Suporte

Para mais ajuda:
- 📧 Email: support@3dtexturestudio.com
- 💬 Discord: discord.gg/3dtexturestudio
- 📖 Docs: docs.3dtexturestudio.com
- 🐛 Issues: github.com/3dtexturestudio/issues

---

**Aproveite o poder da texturização 3D profissional! 🎨✨**
