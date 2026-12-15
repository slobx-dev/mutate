export type Gen={id:string,n:string,d:string,c:number,p:number,cur:'nut'|'bio'|'eng'|'pop'|'kno'};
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
export const ERAS=[G1,G2,G3,G4,G5];
export const ALL:Gen[]=[...G1,...G2,...G3,...G4,...G5];
export const R=[
 {n:'Common',w:60,c:'#b9d6d0'},{n:'Uncommon',w:25,c:'#6fe39a'},{n:'Rare',w:10,c:'#5fb8ff'},{n:'Epic',w:4,c:'#c88bff'},{n:'Mythic',w:1,c:'#ffd166'}
];
