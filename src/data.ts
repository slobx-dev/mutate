export type Gen={id:string,n:string,d:string,c:number,p:number,cur:string};
export const G1:Gen[]=[
 {id:'cilia',n:'Cilia',d:'Tiny hairs sweep food in',c:10,p:.5,cur:'nut'},
 {id:'vac',n:'Food vacuole',d:'Swallows particles whole',c:100,p:4,cur:'nut'},
 {id:'flag',n:'Flagellum',d:'Swim to richer water',c:1100,p:30,cur:'nut'},
 {id:'bact',n:'Symbiotic bacteria',d:'Tiny partners make food',c:12000,p:220,cur:'nut'},
 {id:'pore',n:'Membrane pores',d:'Absorb from everywhere',c:130000,p:1600,cur:'nut'}
];
export const G2:Gen[]=[
 {id:'clus',n:'Cell cluster',d:'Cells stick together and share food',c:50,p:2,cur:'bio'},
 {id:'tiss',n:'Tissue layer',d:'Flat sheets of working cells',c:600,p:20,cur:'bio'},
 {id:'film',n:'Biofilm',d:'A slimy city of cells',c:7500,p:180,cur:'bio'},
 {id:'spon',n:'Sponge body',d:'Pumps water through the colony',c:90000,p:1500,cur:'bio'},
 {id:'reef',n:'Coral reef',d:'A colony that builds its own home',c:1200000,p:14000,cur:'bio'}
];
export const G3:Gen[]=[
 {id:'mouth',n:'Mouth',d:'Bite food instead of soaking it up',c:100,p:3,cur:'eng'},
 {id:'stom',n:'Stomach',d:'Digest bigger meals',c:1500,p:30,cur:'eng'},
 {id:'fins',n:'Fins',d:'Chase prey. Fight predators harder',c:20000,p:260,cur:'eng'},
 {id:'eyes',n:'Eyes',d:'Find food. Spot predators sooner',c:250000,p:2200,cur:'eng'},
 {id:'nerv',n:'Nerves',d:'Fast signals through the whole body',c:3.5e6,p:20000,cur:'eng'}
];
export const G4:Gen[]=[
 {id:'herd',n:'Herd',d:'Safety in numbers',c:100,p:3,cur:'pop'},
 {id:'nest',n:'Nests',d:'Raise young in safe places',c:1500,p:30,cur:'pop'},
 {id:'migr',n:'Migration',d:'Follow food with the seasons',c:20000,p:260,cur:'pop'},
 {id:'pack',n:'Pack hunting',d:'Work together for bigger prey',c:250000,p:2200,cur:'pop'},
 {id:'eco',n:'Food web',d:'Your species shapes the whole land',c:3.5e6,p:20000,cur:'pop'}
];
export const G5:Gen[]=[
 {id:'story',n:'Storytellers',d:'Pass knowledge around the fire',c:100,p:3,cur:'kno'},
 {id:'paint',n:'Cave paintings',d:'Remember what worked',c:1500,p:30,cur:'kno'},
 {id:'elder',n:'Elders',d:'Old minds teach the young',c:20000,p:260,cur:'kno'},
 {id:'shaman',n:'Shamans',d:'Read the stars and the bones',c:250000,p:2200,cur:'kno'},
 {id:'circle',n:'Stone circle',d:'A place to count the seasons',c:3.5e6,p:20000,cur:'kno'}
];
export const G6:Gen[]=[
 {id:'farm',n:'Farms',d:'Fields feed the cities',c:100,p:3,cur:'gold'},
 {id:'market',n:'Markets',d:'Trade makes everyone richer',c:1500,p:30,cur:'gold'},
 {id:'road',n:'Roads',d:'Move goods across the empire',c:20000,p:260,cur:'gold'},
 {id:'temple',n:'Temples',d:'Faith brings gifts',c:250000,p:2200,cur:'gold'},
 {id:'capital',n:'Capital',d:'The heart of your empire',c:3.5e6,p:20000,cur:'gold'}
];
export const G7:Gen[]=[
 {id:'mill',n:'Steam mills',d:'Machines do the work',c:100,p:3,cur:'data'},
 {id:'rail',n:'Railways',d:'Goods fly across the land',c:1500,p:30,cur:'data'},
 {id:'wire',n:'Telegraph',d:'Messages faster than horses',c:20000,p:260,cur:'data'},
 {id:'chip',n:'Microchips',d:'Billions of tiny switches',c:250000,p:2200,cur:'data'},
 {id:'net',n:'The Internet',d:'Every mind connected',c:3.5e6,p:20000,cur:'data'}
];
export const G8:Gen[]=[
 {id:'sat',n:'Satellites',d:'Eyes above the planet',c:100,p:3,cur:'star'},
 {id:'moon',n:'Moon base',d:'The first home off-world',c:1500,p:30,cur:'star'},
 {id:'mine',n:'Asteroid mines',d:'Metal from the sky',c:20000,p:260,cur:'star'},
 {id:'colony',n:'Mars colony',d:'A second world',c:250000,p:2200,cur:'star'},
 {id:'ring',n:'Orbital ring',d:'A city around the planet',c:3.5e6,p:20000,cur:'star'}
];
export const G9:Gen[]=[
 {id:'probe',n:'Probes',d:'Self-copying explorers',c:100,p:3,cur:'inf'},
 {id:'gate',n:'Star gates',d:'Shortcuts through space',c:1500,p:30,cur:'inf'},
 {id:'fleet',n:'Fleets',d:'Ships to protect your worlds',c:20000,p:260,cur:'inf'},
 {id:'council',n:'Star council',d:'A voice in every system',c:250000,p:2200,cur:'inf'},
 {id:'core',n:'Galactic core',d:'Power from the black hole',c:3.5e6,p:20000,cur:'inf'}
];
export const G10:Gen[]=[
 {id:'thought',n:'Pure thought',d:'Mind without a body',c:100,p:3,cur:'ent'},
 {id:'time',n:'Time loops',d:'Use the same second twice',c:1500,p:30,cur:'ent'},
 {id:'dim',n:'Dimensions',d:'Fold space like paper',c:20000,p:260,cur:'ent'},
 {id:'void',n:'Void engines',d:'Power from nothing',c:250000,p:2200,cur:'ent'},
 {id:'omni',n:'Omniscience',d:'Know everything at once',c:3.5e6,p:20000,cur:'ent'}
];
export const ERAS=[G1,G2,G3,G4,G5,G6,G7,G8,G9,G10];
export const ALL:Gen[]=ERAS.flat();
export const R=[
 {n:'Common',w:60,c:'#b9d6d0'},{n:'Uncommon',w:25,c:'#6fe39a'},{n:'Rare',w:10,c:'#5fb8ff'},{n:'Epic',w:4,c:'#c88bff'},{n:'Mythic',w:1,c:'#ffd166'}
];
