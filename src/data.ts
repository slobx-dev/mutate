export type Gen={id:string,n:string,d:string,c:number,p:number,cur:'nut'|'bio'};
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
export const ALL:Gen[]=[...G1,...G2];
export const R=[
 {n:'Common',w:60,c:'#b9d6d0'},{n:'Uncommon',w:25,c:'#6fe39a'},{n:'Rare',w:10,c:'#5fb8ff'},{n:'Epic',w:4,c:'#c88bff'},{n:'Mythic',w:1,c:'#ffd166'}
];
