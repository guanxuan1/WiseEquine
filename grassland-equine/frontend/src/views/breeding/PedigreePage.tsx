import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { KinshipField } from '../../features/breeding/components/KinshipField'
import { extendPedigree } from '../../features/breeding/kinship-layout'
import { useBreeding } from '../../features/breeding/store'

export default function PedigreePage() {
  const listed = useBreeding(state => state.horses)
  const bases = useBreeding(state => state.bases)
  const horses = useMemo(() => extendPedigree(listed), [listed])
  const [params, setParams] = useSearchParams()
  const requested = params.get('horseId')
  const horseId = requested && horses.some(horse => horse.horse_id === requested) ? requested : null

  function choose(id: string) {
    const next = new URLSearchParams(params)
    if (id && horses.some(horse => horse.horse_id === id)) next.set('horseId', id)
    else next.delete('horseId')
    next.delete('generations')
    next.delete('line')
    next.delete('status')
    setParams(next, { replace: true })
  }

  return <BreedingFrame
    title="血统谱系"
    description="全部在册马放在一颗会缓慢旋转的深色球体上。圆点随远近变大变小，并轻轻起伏。"
    crumbs={[{ label: '数字育种', to: '/breeding' }, { label: '血统谱系' }]}
    canvas
    night
    sectionNav={false}
  >
    <KinshipField horses={horses} bases={bases} horseId={horseId} onHorseChange={choose} />
  </BreedingFrame>
}
