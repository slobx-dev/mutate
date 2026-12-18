import {t as tr} from './i18n';
export type Gen={id:string,n:string,d:string,c:number,p:number,cur:string};
export const G1:Gen[]=[
 {id:'cilia',n:tr('Cilia'),d:tr('Tiny hairs sweep food in'),c:10,p:.5,cur:'nut'},
 {id:'vac',n:tr('Food vacuole'),d:tr('Swallows particles whole'),c:100,p:4,cur:'nut'},
 {id:'flag',n:tr('Flagellum'),d:tr('Swim to richer water'),c:1100,p:30,cur:'nut'},
 {id:'bact',n:tr('Symbiotic bacteria'),d:tr('Tiny partners make food'),c:12000,p:220,cur:'nut'},
 {id:'pore',n:tr('Membrane pores'),d:tr('Absorb from everywhere'),c:130000,p:1600,cur:'nut'}
];
export const G2:Gen[]=[
 {id:'clus',n:tr('Cell cluster'),d:tr('Cells stick together and share food'),c:50,p:2,cur:'bio'},
 {id:'tiss',n:tr('Tissue layer'),d:tr('Flat sheets of working cells'),c:600,p:20,cur:'bio'},
 {id:'film',n:tr('Biofilm'),d:tr('A slimy city of cells'),c:7500,p:180,cur:'bio'},
 {id:'spon',n:tr('Sponge body'),d:tr('Pumps water through the colony'),c:90000,p:1500,cur:'bio'},
 {id:'reef',n:tr('Coral reef'),d:tr('A colony that builds its own home'),c:1200000,p:14000,cur:'bio'}
];
export const G3:Gen[]=[
 {id:'mouth',n:tr('Mouth'),d:tr('Bite food instead of soaking it up'),c:100,p:3,cur:'eng'},
 {id:'stom',n:tr('Stomach'),d:tr('Digest bigger meals'),c:1500,p:30,cur:'eng'},
 {id:'fins',n:tr('Fins'),d:tr('Chase prey. Fight predators harder'),c:20000,p:260,cur:'eng'},
 {id:'eyes',n:tr('Eyes'),d:tr('Find food. Spot predators sooner'),c:250000,p:2200,cur:'eng'},
 {id:'nerv',n:tr('Nerves'),d:tr('Fast signals through the whole body'),c:3.5e6,p:20000,cur:'eng'}
];
export const G4:Gen[]=[
 {id:'herd',n:tr('Herd'),d:tr('Safety in numbers'),c:100,p:3,cur:'pop'},
 {id:'nest',n:tr('Nests'),d:tr('Raise young in safe places'),c:1500,p:30,cur:'pop'},
 {id:'migr',n:tr('Migration'),d:tr('Follow food with the seasons'),c:20000,p:260,cur:'pop'},
 {id:'pack',n:tr('Pack hunting'),d:tr('Work together for bigger prey'),c:250000,p:2200,cur:'pop'},
 {id:'eco',n:tr('Food web'),d:tr('Your species shapes the whole land'),c:3.5e6,p:20000,cur:'pop'}
];
export const G5:Gen[]=[
 {id:'story',n:tr('Storytellers'),d:tr('Pass knowledge around the fire'),c:100,p:3,cur:'kno'},
 {id:'paint',n:tr('Cave paintings'),d:tr('Remember what worked'),c:1500,p:30,cur:'kno'},
 {id:'elder',n:tr('Elders'),d:tr('Old minds teach the young'),c:20000,p:260,cur:'kno'},
 {id:'shaman',n:tr('Shamans'),d:tr('Read the stars and the bones'),c:250000,p:2200,cur:'kno'},
 {id:'circle',n:tr('Stone circle'),d:tr('A place to count the seasons'),c:3.5e6,p:20000,cur:'kno'}
];
export const G6:Gen[]=[
 {id:'farm',n:tr('Farms'),d:tr('Fields feed the cities'),c:100,p:3,cur:'gold'},
 {id:'market',n:tr('Markets'),d:tr('Trade makes everyone richer'),c:1500,p:30,cur:'gold'},
 {id:'road',n:tr('Roads'),d:tr('Move goods across the empire'),c:20000,p:260,cur:'gold'},
 {id:'temple',n:tr('Temples'),d:tr('Faith brings gifts'),c:250000,p:2200,cur:'gold'},
 {id:'capital',n:tr('Capital'),d:tr('The heart of your empire'),c:3.5e6,p:20000,cur:'gold'}
];
export const G7:Gen[]=[
 {id:'mill',n:tr('Steam mills'),d:tr('Machines do the work'),c:100,p:3,cur:'data'},
 {id:'rail',n:tr('Railways'),d:tr('Goods fly across the land'),c:1500,p:30,cur:'data'},
 {id:'wire',n:tr('Telegraph'),d:tr('Messages faster than horses'),c:20000,p:260,cur:'data'},
 {id:'chip',n:tr('Microchips'),d:tr('Billions of tiny switches'),c:250000,p:2200,cur:'data'},
 {id:'net',n:tr('The Internet'),d:tr('Every mind connected'),c:3.5e6,p:20000,cur:'data'}
];
export const G8:Gen[]=[
 {id:'sat',n:tr('Satellites'),d:tr('Eyes above the planet'),c:100,p:3,cur:'star'},
 {id:'moon',n:tr('Moon base'),d:tr('The first home off-world'),c:1500,p:30,cur:'star'},
 {id:'mine',n:tr('Asteroid mines'),d:tr('Metal from the sky'),c:20000,p:260,cur:'star'},
 {id:'colony',n:tr('Mars colony'),d:tr('A second world'),c:250000,p:2200,cur:'star'},
 {id:'ring',n:tr('Orbital ring'),d:tr('A city around the planet'),c:3.5e6,p:20000,cur:'star'}
];
export const G9:Gen[]=[
 {id:'probe',n:tr('Probes'),d:tr('Self-copying explorers'),c:100,p:3,cur:'inf'},
 {id:'gate',n:tr('Star gates'),d:tr('Shortcuts through space'),c:1500,p:30,cur:'inf'},
 {id:'fleet',n:tr('Fleets'),d:tr('Ships to protect your worlds'),c:20000,p:260,cur:'inf'},
 {id:'council',n:tr('Star council'),d:tr('A voice in every system'),c:250000,p:2200,cur:'inf'},
 {id:'core',n:tr('Galactic core'),d:tr('Power from the black hole'),c:3.5e6,p:20000,cur:'inf'}
];
export const G10:Gen[]=[
 {id:'thought',n:tr('Pure thought'),d:tr('Mind without a body'),c:100,p:3,cur:'ent'},
 {id:'time',n:tr('Time loops'),d:tr('Use the same second twice'),c:1500,p:30,cur:'ent'},
 {id:'dim',n:tr('Dimensions'),d:tr('Fold space like paper'),c:20000,p:260,cur:'ent'},
 {id:'void',n:tr('Void engines'),d:tr('Power from nothing'),c:250000,p:2200,cur:'ent'},
 {id:'omni',n:tr('Omniscience'),d:tr('Know everything at once'),c:3.5e6,p:20000,cur:'ent'}
];
export const ERAS=[G1,G2,G3,G4,G5,G6,G7,G8,G9,G10];
export const ALL:Gen[]=ERAS.flat();
export const R=[
 {n:tr('Common'),w:60,c:'#b9d6d0'},{n:tr('Uncommon'),w:25,c:'#6fe39a'},{n:tr('Rare'),w:10,c:'#5fb8ff'},{n:tr('Epic'),w:4,c:'#c88bff'},{n:tr('Mythic'),w:1,c:'#ffd166'}
];
