import { pedigree } from '../../content/pedigree'

export const generationLabels = ['本马', '双亲', '祖辈', '曾祖辈']
const allHorses = pedigree.flat()
export const horseAt = (position: number) => allHorses[position - 1]
export const generationOf = (position: number) => Math.floor(Math.log2(position))
export const relation = (position: number) => position % 2 === 0 ? '父马' : '母马'

export const generations = pedigree.map((entries, layer) => {
  const previous = layer > 0 ? pedigree[layer - 1] : []
  const pairs = previous.map((younger, index) => {
    const descendant = previous.length + index
    return { younger, descendant, sire: descendant * 2, dam: descendant * 2 + 1 }
  })
  return { layer, pairCount: Math.max(1, entries.length / 2), pairs }
})

export const connectors = pedigree.slice(1).map((generation, layer) => {
  const base = layer * 100
  return generation.map((entry, index) => {
    const from = (Math.floor(index / 2) + .5) * 200 / generation.length
    const to = (index + .5) * 100 / generation.length
    return {
      name: entry.name,
      position: generation.length + index,
      rise: 50 / generation.length + 'cqh',
      path: `M${base + 87} ${from} H${base + 96} V${to} H${base + 105}`,
    }
  })
})
