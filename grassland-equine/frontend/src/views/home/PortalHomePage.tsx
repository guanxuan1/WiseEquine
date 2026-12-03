import { DataStudio } from '../../features/portal/components/data-studio/DataStudio'
import { EquineUses } from '../../features/portal/components/equine-uses/EquineUses'
import { FieldCinema } from '../../features/portal/components/field-cinema/FieldCinema'
import { IndustryLedger } from '../../features/portal/components/industry-ledger/IndustryLedger'
import { PastureJournal } from '../../features/portal/components/pasture-journal/PastureJournal'
import { PedigreeExplorer } from '../../features/portal/components/pedigree-explorer/PedigreeExplorer'
import { PortalFooter } from '../../features/portal/components/portal-footer/PortalFooter'
import { PortalHeader } from '../../features/portal/components/portal-header/PortalHeader'
import { RaceResults } from '../../features/portal/components/race-results/RaceResults'
import { SunflowerArchive } from '../../features/portal/components/sunflower-archive/SunflowerArchive'
import { OpeningReel } from '../../features/portal/components/opening-reel/OpeningReel'
import { usePortalHomeScroll } from '../../features/portal/hooks/usePortalHomeScroll'
import './home.css'
import './chapter-transitions.css'

export default function PortalHomePage() {
  // 首页的滚动由共用层接管，读起来与专题导览的太阳花马页一致。
  usePortalHomeScroll()
  return <>
    <a className="skip" href="#bloodline">跳至种源与血统</a>
    <PortalHeader overHero />
    <main className="portal-home">
      <OpeningReel />
      <PedigreeExplorer />
      <SunflowerArchive />
      <PastureJournal />
      <RaceResults />
      <FieldCinema />
      <EquineUses />
      <IndustryLedger />
      <DataStudio />
    </main>
    <PortalFooter />
  </>
}
