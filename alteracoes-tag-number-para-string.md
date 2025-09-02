# Alterações para Mudança da Tag de `number` para `string`

Este documento lista todas as alterações necessárias para modificar o tipo da propriedade `tag` de `number` para `string` no sistema de pontos de iluminação pública.

## 📋 Resumo da Alteração

**Problema:** A tag dos pontos de iluminação estava tipada como `number`, mas agora precisa ser do tipo `string`.

**Arquivos afetados:** 28 arquivos precisam ser alterados

---

## 🔧 Alterações Obrigatórias

### 1. Schema de Validação - **CRÍTICO**

**Arquivo:** `src/validations/public-lighting-point.ts`

- **Linha:** 37-41
- **Alteração atual:**

```typescript
tag: z
  .number({ message: 'Etiqueta é obrigatória' })
  .min(1, 'Etiqueta do ponto é obrigatório')
  .transform((val) => (val ? Number(val) : '')),
```

- **Nova alteração:**

```typescript
tag: z
  .string({ message: 'Etiqueta é obrigatória' })
  .min(1, 'Etiqueta do ponto é obrigatório'),
```

### 2. Interfaces TypeScript - **CRÍTICO**

#### 2.1 Interface Principal

**Arquivo:** `src/interfaces/public-lighting-point.ts`

- **Linha:** 15
- **Alteração atual:** `tag: string;` ✅ **JÁ ESTÁ CORRETO**

#### 2.2 Interface de Mapa

**Arquivo:** `src/interfaces/map.ts`

- **Linha:** 8
- **Alteração atual:** `tag: string | number;`
- **Nova alteração:** `tag: string;`

#### 2.3 Interface de Grupo

**Arquivo:** `src/interfaces/group.ts`

- **Linha:** 25 e 37
- **Alteração atual:** `tag: string;` ✅ **JÁ ESTÁ CORRETO**

#### 2.4 Interface de Parâmetros Pendentes

**Arquivo:** `src/interfaces/pending-parameters.ts`

- **Linha:** 16
- **Alteração atual:** `tag: string;` ✅ **JÁ ESTÁ CORRETO**

### 3. Componente de Formulário - **CRÍTICO**

**Arquivo:** `src/app/(admin)/public-lighting-points/components/form-fields/identification.tsx`

- **Linhas:** 85, 88-92
- **Alteração atual:**

```typescript
<Input
  id="tag"
  type="number"
  placeholder="Etiqueta do ponto"
  disabled={readOnly}
  onChange={(e) => {
    const value = e.target.value;
    onChange(parseOptionalInt(value));
  }}
  value={value === undefined || value === null ? '' : String(value)}
  {...restField}
/>
```

- **Nova alteração:**

```typescript
<Input
  id="tag"
  type="text"
  placeholder="Etiqueta do ponto"
  disabled={readOnly}
  onChange={(e) => {
    onChange(e.target.value);
  }}
  value={value || ''}
  {...restField}
/>
```

### 4. Formulário Principal - **IMPORTANTE**

**Arquivo:** `src/app/(admin)/public-lighting-points/components/lighting-point-form.tsx`

- **Linha:** 91 (valor padrão)
- **Alteração atual:** `tag: '',` ✅ **JÁ ESTÁ CORRETO**

---

## ⚠️ Alterações de Compatibilidade

### 5. Componente Mapa - Marker

**Arquivo:** `src/components/map/marker-map.tsx`

- **Linha:** 62
- **Alteração atual:** `popup: point.tag.toString(),`
- **Nova alteração:** `popup: point.tag,`

### 6. Mapa Temporário

**Arquivo:** `src/app/(admin)/operation-modes/temporary/components/TemporaryMap.tsx`

- **Linha:** 29
- **Alteração atual:** `popup: point.tag.toString(),`
- **Nova alteração:** `popup: point.tag,`

---

## 📍 Verificações de Renderização - **BAIXA PRIORIDADE**

Os arquivos abaixo já tratam a tag como string na renderização, mas devem ser verificados para garantir compatibilidade:

### 7. Páginas e Componentes de Listagem

- `src/app/(admin)/public-lighting-points/page.tsx` (linha 81)
- `src/app/(admin)/pending-parameters/page.tsx` (linha 131)
- `src/app/(admin)/gateways/page.tsx` (linha 83)
- `src/app/(admin)/occurrences/page.tsx` (linha 70)
- `src/app/(admin)/groups/components/group-form/index.tsx` (linha 129)
- `src/app/(admin)/modules/page.tsx` (linha 105)

### 8. Componentes de Modal e Formulário

- `src/app/(admin)/alerts/components/alert-form.tsx` (linha 30)
- `src/app/(admin)/public-lighting-points/components/linked-lighting-points/index.tsx` (linha 51)
- `src/app/(admin)/gateways/components/gateway-form.tsx` (linha 116)
- `src/app/(admin)/occurrences/components/occurrence-form.tsx` (linha 94)
- `src/app/(admin)/modules/components/module-form.tsx` (linha 113)
- `src/app/(admin)/operation-modes/temporary/components/TemporaryModuleForm.tsx` (linha 88)
- `src/app/(admin)/operation-modes/temporary/components/luminaires-table/index.tsx` (linha 32)

### 9. Componentes de Ação no Mapa

- `src/app/(admin)/map/components/modal-actions/index.tsx` (linha 207)
- `src/app/(admin)/map/components/modal-actions/components/selected-point-list/index.tsx` (linha 23)
- `src/app/(admin)/map/components/modal-actions/components/modal-command/index.tsx` (linha 65)

---

## 🎯 Ordem de Implementação Recomendada

1. **PRIMEIRO:** Altere o schema de validação (arquivo 1)
2. **SEGUNDO:** Altere a interface de mapa (arquivo 2.2)
3. **TERCEIRO:** Altere o componente de formulário (arquivo 3)
4. **QUARTO:** Remova `.toString()` dos componentes de mapa (arquivos 5 e 6)
5. **ÚLTIMO:** Teste todas as funcionalidades relacionadas à tag

---

## 🧪 Testes Necessários

Após implementar as alterações, teste:

1. ✅ Criação de novos pontos de iluminação
2. ✅ Edição de pontos existentes
3. ✅ Visualização de pontos no mapa
4. ✅ Filtros por tag nas listagens
5. ✅ Clonagem de pontos
6. ✅ Modais de comando e ação
7. ✅ Formulários de grupos e módulos

---

## ❗ Observações Importantes

- **A maioria das interfaces já está tipada como `string`**, indicando que a mudança pode ter sido planejada
- **O único local crítico** que ainda trata tag como `number` é o schema de validação e o input do formulário
- **Remover `.toString()`** nos mapas evitará problemas futuros
- **A interface `MapPoint`** ainda aceita `string | number`, precisa ser alterada para apenas `string`

---

## 💾 Backup

Antes de fazer as alterações, crie um backup dos arquivos principais:

- `src/validations/public-lighting-point.ts`
- `src/interfaces/map.ts`
- `src/app/(admin)/public-lighting-points/components/form-fields/identification.tsx`
