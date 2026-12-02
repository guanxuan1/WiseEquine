import { Link } from 'react-router-dom'
import { BreedingFrame } from '../../features/breeding/components/BreedingFrame'
import { HorseReel } from '../../features/breeding/components/HorseReel'
import { useBreeding } from '../../features/breeding/store'

const abilities = [
  { title: '一马一档', text: '用统一编号归集身份、成长、健康、血统与繁育记录。', to: '/breeding/horses', image: '/media/field-study.webp' },
  { title: '血统谱系', text: '按编号查看父系、母系和后代，缺资料与待核验分开显示。', to: '/breeding/pedigree', image: '/media/bloodline.webp' },
  { title: '基因与生理', text: '保留检测原文、体尺单位和健康记录，不自行解释遗传能力。', to: '/breeding/health-genetics', image: '/media/pasture-measure.webp' },
  { title: '繁育管理', text: '登记配种、检查、产驹，并为幼驹建立待核验的父母关系。', to: '/breeding/management', image: '/media/mare-foal.webp' },
  { title: '育种辅助分析', text: '对照双方已录入资料，列出已知、缺失和需要复核的事项。', to: '/breeding/analysis', image: '/media/stud-yard.webp' },
  { title: '跑姿分析', text: '分清常步、快步、跑步、顺马与袭步的拍数和蹄序。', to: '/breeding/gait', image: '/media/hoof-in-grass.webp' },
]

export default function BreedingHomePage() {
  const horses = useBreeding(state => state.bases && state.horses)

  return <BreedingFrame
    title="数字育种"
    description="围绕统一马匹编号查看档案、血统、检测、成长与繁育的演示模块。"
    crumbs={[{ label: '数字育种' }]}
    hero={<section className="breed-hero">
      <img src="/media/hero-field.webp" alt="示意图：草原上的马，不对应某一匹档案马" />
      <div>
        <p className="breed-kicker">数字育种</p>
        <h1>从编号认出一匹马</h1>
        <p>档案、血统、体尺和繁育记在同一条演示记录上。能对上的写出来，缺的留在原处。</p>
        <div className="breed-hero__actions">
          <Link className="breed-button" to="/breeding/horses">查看马匹档案</Link>
          <Link className="breed-button breed-button--ghost" to="/breeding/pedigree">探索血统谱系</Link>
        </div>
      </div>
    </section>}>
    <div className="breed-hall breed-home-hall">
      <header>
        <div>
          <h2>全部演示马</h2>
          <p>{horses.length} 匹都在这里。照片是示意图，不是这些编号的实拍。</p>
        </div>
        <Link to="/breeding/horses">查看全部档案</Link>
      </header>
      <HorseReel horses={horses} />
    </div>
    <section className="breed-index">
      <h2>接着可以做的事</h2>
      <ol>
        {abilities.map((item, index) => <li key={item.title}>
          <Link to={item.to}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <img src={item.image} alt="" />
          </Link>
        </li>)}
      </ol>
    </section>
    <section className="breed-close">
      <h2>让每一匹马的成长与传承都有迹可循</h2>
      <div>
        <Link className="breed-button" to="/breeding/horses">进入数字档案</Link>
        <Link className="breed-button breed-button--ghost" to="/contact">了解平台合作</Link>
      </div>
    </section>
  </BreedingFrame>
}
