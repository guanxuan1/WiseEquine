export interface PedigreeHorse {
  name: string
  born: number
  engraving?: string
}

// NZTR stud book AUS01034456, cross-checked against New Zealand Bloodstock's 2019 stallion catalogue.
// Within each generation, adjacent entries are the sire and dam of the corresponding horse in the prior row.
export const pedigree: readonly (readonly PedigreeHorse[])[] = [
  [{ name: 'Mongolian Khan', born: 2011, engraving: '/media/pedigree-khan-etching.webp' }],
  [
    { name: 'Holy Roman Emperor', born: 2004, engraving: '/media/pedigree-sire-etching.webp' },
    { name: 'Centafit', born: 1992, engraving: '/media/pedigree-dam-etching.webp' },
  ],
  [
    { name: 'Danehill', born: 1986 }, { name: "L'On Vite", born: 1986 },
    { name: 'Centaine', born: 1980 }, { name: 'Galopede', born: 1983 },
  ],
  [
    { name: 'Danzig', born: 1977 }, { name: 'Razyana', born: 1981 },
    { name: 'Secretariat', born: 1970 }, { name: 'Fanfreluche', born: 1967 },
    { name: 'Century', born: 1969 }, { name: 'Rainbeam', born: 1973 },
    { name: 'Three Legs', born: 1972 }, { name: 'Regal Step', born: 1977 },
  ],
]
