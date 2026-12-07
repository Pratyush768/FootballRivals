export const worldCups = [
  { id:'br1970', country:'Brazil',    flag:'🇧🇷', year:1970 },
  { id:'it1982', country:'Italy',     flag:'🇮🇹', year:1982 },
  { id:'ar1986', country:'Argentina', flag:'🇦🇷', year:1986 },
  { id:'de2014', country:'Germany',   flag:'🇩🇪', year:2014 },
  { id:'fr2018', country:'France',    flag:'🇫🇷', year:2018 },
  { id:'ar2022', country:'Argentina', flag:'🇦🇷', year:2022 },
]

export const squads = {
  br1970: {
    team:'Brazil', flag:'🇧🇷', year:1970,
    players:[
      {id:'p1', name:'Félix',         number:1,  position:'GK',  rating:78, legend:false},
      {id:'p2', name:'Carlos Alberto',number:4,  position:'RB',  rating:88, legend:true },
      {id:'p3', name:'Brito',         number:3,  position:'CB',  rating:80, legend:false},
      {id:'p4', name:'Piazza',        number:5,  position:'CB',  rating:81, legend:false},
      {id:'p5', name:'Everaldo',      number:6,  position:'LB',  rating:82, legend:false},
      {id:'p6', name:'Clodoaldo',     number:8,  position:'CM',  rating:84, legend:false},
      {id:'p7', name:'Gerson',        number:8,  position:'CM',  rating:87, legend:true },
      {id:'p8', name:'Rivelino',      number:11, position:'LW',  rating:89, legend:true },
      {id:'p9', name:'Jairzinho',     number:7,  position:'RW',  rating:90, legend:true },
      {id:'p10',name:'Tostão',        number:9,  position:'ST',  rating:86, legend:false},
      {id:'p11',name:'Pelé',          number:10, position:'CAM', rating:99, legend:true },
    ],
  },
  ar1986: {
    team:'Argentina', flag:'🇦🇷', year:1986,
    players:[
      {id:'p12',name:'Pumpido',       number:1,  position:'GK',  rating:79, legend:false},
      {id:'p13',name:'Ruggeri',       number:4,  position:'CB',  rating:83, legend:false},
      {id:'p14',name:'Brown',         number:6,  position:'CB',  rating:82, legend:false},
      {id:'p15',name:'Giusti',        number:5,  position:'CDM', rating:81, legend:false},
      {id:'p16',name:'Batista',       number:8,  position:'CM',  rating:80, legend:false},
      {id:'p17',name:'Burruchaga',    number:7,  position:'CM',  rating:84, legend:false},
      {id:'p18',name:'Enrique',       number:3,  position:'LB',  rating:80, legend:false},
      {id:'p19',name:'Cuciuffo',      number:2,  position:'RB',  rating:79, legend:false},
      {id:'p20',name:'Valdano',       number:11, position:'ST',  rating:86, legend:false},
      {id:'p21',name:'Maradona',      number:10, position:'CAM', rating:99, legend:true },
      {id:'ar1986-pasculli',name:'Pedro Pasculli',number:9,position:'ST',rating:81,legend:false},
    ],
  },
  fr2018: {
    team:'France', flag:'🇫🇷', year:2018,
    players:[
      {id:'p22',name:'Lloris',        number:1,  position:'GK',  rating:86, legend:false},
      {id:'p23',name:'Varane',        number:4,  position:'CB',  rating:87, legend:false},
      {id:'p24',name:'Umtiti',        number:5,  position:'CB',  rating:84, legend:false},
      {id:'p25',name:'Pavard',        number:2,  position:'RB',  rating:82, legend:false},
      {id:'p26',name:'Hernandez',     number:3,  position:'LB',  rating:81, legend:false},
      {id:'p27',name:'Kanté',         number:13, position:'CDM', rating:89, legend:false},
      {id:'p28',name:'Pogba',         number:6,  position:'CM',  rating:87, legend:false},
      {id:'p29',name:'Griezmann',     number:7,  position:'CAM', rating:90, legend:false},
      {id:'p30',name:'Mbappé',        number:10, position:'RW',  rating:94, legend:true },
      {id:'p31',name:'Giroud',        number:9,  position:'ST',  rating:83, legend:false},
      {id:'fr2018-dembele',name:'Ousmane Dembélé',number:11,position:'LW',rating:84,legend:false},
    ],
  },
  ar2022: {
    team:'Argentina', flag:'🇦🇷', year:2022,
    players:[
      {id:'p40',name:'E. Martínez',   number:23, position:'GK',  rating:88, legend:false},
      {id:'p41',name:'Molina',        number:26, position:'RB',  rating:82, legend:false},
      {id:'p42',name:'Romero',        number:13, position:'CB',  rating:85, legend:false},
      {id:'p43',name:'Otamendi',      number:19, position:'CB',  rating:83, legend:false},
      {id:'p44',name:'Tagliafico',    number:3,  position:'LB',  rating:80, legend:false},
      {id:'p45',name:'De Paul',       number:7,  position:'CM',  rating:86, legend:false},
      {id:'p46',name:'Fernández',     number:24, position:'CM',  rating:84, legend:false},
      {id:'p47',name:'Mac Allister',  number:20, position:'CM',  rating:85, legend:false},
      {id:'p48',name:'Di María',      number:11, position:'LW',  rating:88, legend:false},
      {id:'p49',name:'Álvarez',       number:9,  position:'ST',  rating:85, legend:false},
      {id:'p50',name:'Messi',         number:10, position:'CAM', rating:99, legend:true },
    ],
  },
  de2014: {
    team:'Germany', flag:'🇩🇪', year:2014,
    players:[
      {id:'p60',name:'Neuer',         number:1,  position:'GK',  rating:92, legend:true },
      {id:'p61',name:'Lahm',          number:16, position:'RB',  rating:90, legend:true },
      {id:'p62',name:'Hummels',       number:5,  position:'CB',  rating:88, legend:false},
      {id:'p63',name:'Boateng',       number:17, position:'CB',  rating:87, legend:false},
      {id:'p64',name:'Höwedes',       number:4,  position:'LB',  rating:83, legend:false},
      {id:'p65',name:'Khedira',       number:6,  position:'CDM', rating:85, legend:false},
      {id:'p66',name:'Kroos',         number:8,  position:'CM',  rating:91, legend:true },
      {id:'p67',name:'Özil',          number:8,  position:'CAM', rating:89, legend:false},
      {id:'p68',name:'Müller',        number:13, position:'RW',  rating:88, legend:true },
      {id:'p69',name:'Klose',         number:11, position:'ST',  rating:88, legend:true },
      {id:'p70',name:'Götze',         number:19, position:'LW',  rating:85, legend:false},
    ],
  },
  it1982: {
    team:'Italy', flag:'🇮🇹', year:1982,
    players:[
      {id:'p80',name:'Zoff',          number:1,  position:'GK',  rating:88, legend:true },
      {id:'p81',name:'Gentile',       number:5,  position:'RB',  rating:82, legend:false},
      {id:'p82',name:'Scirea',        number:6,  position:'CB',  rating:87, legend:true },
      {id:'p83',name:'Collovati',     number:3,  position:'CB',  rating:82, legend:false},
      {id:'p84',name:'Cabrini',       number:2,  position:'LB',  rating:84, legend:false},
      {id:'p85',name:'Tardelli',      number:14, position:'CM',  rating:86, legend:true },
      {id:'p86',name:'Antognoni',     number:10, position:'CAM', rating:86, legend:false},
      {id:'p87',name:'Oriali',        number:8,  position:'CDM', rating:80, legend:false},
      {id:'p88',name:'Conti',         number:7,  position:'RW',  rating:84, legend:false},
      {id:'p89',name:'Graziani',      number:9,  position:'ST',  rating:82, legend:false},
      {id:'p90',name:'Paolo Rossi',   number:20, position:'ST',  rating:90, legend:true },
    ],
  },
}

export function getSquad(cupId) {
  return squads[cupId] ?? null
}

export function rollSquads(count = 3) {
  const keys     = Object.keys(squads)
  const shuffled = keys.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count).map(id => ({ id, ...squads[id] }))
}
