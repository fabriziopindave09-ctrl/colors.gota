/*! © 2026 Fabrizio Pindave (@rebelkidfbrii). Todos los derechos reservados. */
// Tintas Dynamic: los colores son APROXIMADOS (no oficiales). Editalos desde la página.
const CATALOGO_INICIAL = [
  {n:'Cian',cod:'',marca:'Genéricas',hex:'#00A0E3',usar:true},
  {n:'Magenta genérico',cod:'',marca:'Genéricas',hex:'#DC1478',usar:true},
  {n:'Amarillo',cod:'',marca:'Genéricas',hex:'#FFE60A',usar:true},
  {n:'Rojo',cod:'',marca:'Genéricas',hex:'#D72328',usar:true},
  {n:'Azul',cod:'',marca:'Genéricas',hex:'#1E3CA0',usar:true},
  {n:'Verde',cod:'',marca:'Genéricas',hex:'#008750',usar:true},
  {n:'Naranja',cod:'',marca:'Genéricas',hex:'#F57814',usar:true},
  {n:'Violeta',cod:'',marca:'Genéricas',hex:'#692D8C',usar:true},
  {n:'Marrón',cod:'',marca:'Genéricas',hex:'#784828',usar:true},
  {n:'Blanco',cod:'',marca:'Genéricas',hex:'#FAFAF8',usar:true},
  {n:'Negro',cod:'',marca:'Genéricas',hex:'#161618',usar:true},
  {n:'Black',cod:'',marca:'Dynamic',hex:'#141416',usar:true},
  {n:'White',cod:'',marca:'Dynamic',hex:'#F7F6F2',usar:true},
  {n:'Fire Red',cod:'RD1',marca:'Dynamic',hex:'#D5222A',usar:true},
  {n:'Orange',cod:'OD5',marca:'Dynamic',hex:'#F36C1F',usar:true},
  {n:'Canary Yellow',cod:'YD4',marca:'Dynamic',hex:'#FFE312',usar:true},
  {n:'Green',cod:'GD1',marca:'Dynamic',hex:'#00844A',usar:true},
  {n:'Blue',cod:'BD1',marca:'Dynamic',hex:'#1F47A6',usar:true},
  {n:'Violet',cod:'VD1',marca:'Dynamic',hex:'#5B2E86',usar:true},
  {n:'Magenta',cod:'',marca:'Dynamic',hex:'#C91F77',usar:true},
  {n:'Brown',cod:'BRN',marca:'Dynamic',hex:'#6E432A',usar:true},
  {n:'Turquoise',cod:'',marca:'Dynamic',hex:'#00A7B5',usar:true},
  {n:'Chinese Red',cod:'RD2',marca:'Dynamic',hex:'#C8201F',usar:false},
  {n:'Burgundy Red',cod:'RD4',marca:'Dynamic',hex:'#7C1C2E',usar:false},
  {n:'Wine Red',cod:'RD6',marca:'Dynamic',hex:'#6A1B38',usar:false},
  {n:'Golden Yellow',cod:'YD7',marca:'Dynamic',hex:'#FFB612',usar:false},
  {n:'Lemon Yellow',cod:'YD2',marca:'Dynamic',hex:'#FAEC3C',usar:false},
  {n:'Bright Orange',cod:'',marca:'Dynamic',hex:'#FF7A14',usar:false},
  {n:'Lime Green',cod:'',marca:'Dynamic',hex:'#8CC63F',usar:false},
  {n:'Leaf Green',cod:'',marca:'Dynamic',hex:'#4C9A3A',usar:false},
  {n:'Teal',cod:'',marca:'Dynamic',hex:'#007C7E',usar:false},
  {n:'Sky Blue',cod:'',marca:'Dynamic',hex:'#59B7E3',usar:false},
  {n:'Electric Blue',cod:'',marca:'Dynamic',hex:'#0067D6',usar:false},
  {n:'Lavender',cod:'',marca:'Dynamic',hex:'#B59AD4',usar:false},
  {n:'Hot Pink',cod:'',marca:'Dynamic',hex:'#EC3F95',usar:false},
  {n:'Light Brown',cod:'',marca:'Dynamic',hex:'#A87C55',usar:false},
];
let BASES = []; // se arma con las tintas marcadas
const MAX_GOTAS = 12;
const MAX_BASES = 4; // bases distintas por receta
const NOMBRES = {Blanco:'#FFFFFF',Negro:'#111111',Gris:'#808080',Rojo:'#D72328',Bordó:'#7A1F33',Rosa:'#F291B5',Piel:'#F2C9AC',Naranja:'#F57814',Marrón:'#784828',Beige:'#D9C7A0',Amarillo:'#FFE60A',Mostaza:'#C99A1E',Oliva:'#77752D',Lima:'#A4D038',Verde:'#278A4B',Turquesa:'#24B5B0',Celeste:'#8EC5E6',Azul:'#2450C0','Azul marino':'#17245C',Violeta:'#70309A',Lila:'#BFA2DB',Magenta:'#DC1478'};
