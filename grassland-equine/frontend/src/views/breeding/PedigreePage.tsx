import { useSearchParams } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { RadialPedigree } from '../../features/breeding/components/RadialPedigree'
import { withAncestors } from '../../features/breeding/catalog'
import { normalizeDepth } from '../../features/breeding/pedigree-layout'
import { useBreeding } from '../../features/breeding/store'

export default function PedigreePage() {
  const horses = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const [params, setParams] = useSearchParams()
  const requested = params.get('horseId') ?? 'SHM-0001'
  const depth = normalizeDepth(Number(params.get('generations')))
  const requestedHorses = withAncestors(horses, requested, depth)
  const horseId = requestedHorses.some(horse => horse.horse_id === requested) ? requested : 'SHM-0001'
  const shown = horseId === requested ? requestedHorses : withAncestors(horses, horseId, depth)

  function patch(values: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(values)) next.set(key, value)
    const nextId = next.get('horseId') ?? ''
    if (!horses.some(horse => horse.horse_id === nextId) && !nextId.startsWith('P')) next.set('horseId', horseId)
    next.delete('line')
    next.delete('status')
    setParams(next, { replace: true })
  }

  return <BreedingFrame title="血统谱系" description="按马匹查看同心圆谱系。圆心是当前马，向外每一环是上一代。" crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '血统谱系' }]}>
    <header className="breed-pagehead">
      <div>
        <h1>血统谱系</h1>
        <p>每匹马从自己的档案向外展开。左半是父系，右半是母系。缺少父母的位置补上待核验的演示祖先。虚线表示待核验或未通过。后代记在该马的繁育卡片。</p>
      </div>
    </header>
    <RadialPedigree
      horses={shown}
      bases={bases}
      horseId={horseId}
      depth={depth}
      onHorseChange={id => patch({ horseId: id })}
      onDepthChange={value => patch({ generations: String(value) })}
    />
  </BreedingFrame>
}
