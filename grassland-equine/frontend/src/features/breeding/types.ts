export type Sex = 'stallion' | 'mare' | 'gelding'
export type HorseStatus = 'active' | 'pending_review' | 'archived' | 'transferred'
export type Verification = 'verified' | 'pending' | 'rejected' | 'missing'
export type ReviewStatus = 'draft' | 'pending' | 'approved' | 'returned'
export type BreedingStatus = 'planned' | 'registered' | 'monitoring' | 'completed' | 'cancelled'
export type PregnancyResult = 'positive' | 'negative' | 'uncertain' | 'pending'
export type FoalingStatus = 'normal' | 'assisted' | 'complication' | 'unknown'
export type MetricCode = 'height' | 'weight' | 'girth' | 'length'
export type Dossier = 'complete' | 'partial' | 'pending' | 'archived'

export interface BaseRecord {
  base_id: string
  name: string
  region: string
  location: string
  description: string
}

export interface Horse {
  id: string
  horse_id: string
  name: string
  sex: Sex
  birth_date: string | null
  breed_id: string
  coat_color: string | null
  photo: string
  base_id: string
  sire_horse_id: string | null
  dam_horse_id: string | null
  sire_verification: Verification
  dam_verification: Verification
  status: HorseStatus
  updated_at: string
  isDemo: true
}

export interface GeneticResult {
  item: string
  raw: string
  institution_note: string
}

export interface GeneticTest {
  test_id: string
  horse_id: string
  sample_date: string
  sample_type: string
  institution: string
  method: string
  report_id: string
  results: GeneticResult[]
  review_status: ReviewStatus
  visibility: 'staff' | 'restricted'
  attachment_name: string | null
  isDemo: true
}

export interface GrowthRecord {
  growth_id: string
  horse_id: string
  record_date: string
  metric_code: MetricCode
  value: number
  unit: string
  method: string
  device: string | null
  recorder: string
  isDemo: true
}

export interface HealthRecord {
  record_id: string
  horse_id: string
  record_date: string
  record_type: string
  item: string
  result: string
  treatment: string
  recorder: string
  review_status: ReviewStatus
  attachment_name: string | null
  isDemo: true
}

export interface BreedingRecord {
  breeding_id: string
  sire_id: string
  dam_id: string
  date: string
  method: string
  operator: string
  base_id: string
  status: BreedingStatus
  notes: string
  isDemo: true
}

export interface PregnancyCheck {
  check_id: string
  breeding_id: string
  check_date: string
  method: string
  result: PregnancyResult
  next_action: string
  reviewer: string
  review_status: ReviewStatus
  isDemo: true
}

export interface FoalingRecord {
  foaling_id: string
  breeding_id: string
  dam_id: string
  foaling_date: string
  foaling_status: FoalingStatus
  offspring_horse_id: string
  notes: string
  isDemo: true
}

export interface CompetitionRecord {
  record_id: string
  horse_id: string
  date: string
  event_name: string
  class_name: string
  result_summary: string
  rank: string
  status: 'excerpt' | 'pending'
  isDemo: true
}

export interface TradeSummary {
  transaction_id: string
  horse_id: string
  date: string
  trade_type: string
  price_summary: string | null
  region: string
  authorization_status: 'granted' | 'restricted'
  isDemo: true
}

export interface AuditEntry {
  id: string
  at: string
  horse_id: string
  summary: string
}

export interface BreedingSnapshot {
  horses: Horse[]
  bases: BaseRecord[]
  tests: GeneticTest[]
  growth: GrowthRecord[]
  health: HealthRecord[]
  breedings: BreedingRecord[]
  checks: PregnancyCheck[]
  foalings: FoalingRecord[]
  competitions: CompetitionRecord[]
  trades: TradeSummary[]
  audits: AuditEntry[]
}

export interface FieldError {
  field: string
  message: string
}

export type ActionResult = { ok: true, id: string, notice: string } | { ok: false, errors: FieldError[] }
